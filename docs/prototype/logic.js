/* Pure logic for the prototype's interactions. No DOM. Works in the browser (window.KowntLogic) and in Node (require). */
(function (root) {
  'use strict';
  var clamp = function (n, lo, hi) { return Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo)); };

  /* Time-saved estimate. The saved share is an assumption the visitor can see and change. */
  function estimateSavings(o) {
    var hours = clamp(o.hoursPerWeek, 0, 40);
    var share = clamp(o.savedShare, 0, 1);
    var weeks = clamp(o.weeksPerYear, 0, 52);
    var perYear = Math.round(hours * weeks);
    var saved = Math.round(perYear * share);
    return { hoursPerYear: perYear, hoursSaved: saved, daysSaved: Math.round((saved / 8) * 10) / 10 };
  }

  /* Approval queue: immutable. */
  function createQueue(lines, o) {
    return {
      base: o.base, total: o.total,
      lines: lines.map(function (l) { return { id: l.id, who: l.who, amount: l.amount, options: l.options.slice(), pick: 0, approved: false }; }),
    };
  }
  function mapLine(q, id, fn) {
    return { base: q.base, total: q.total, lines: q.lines.map(function (l) { return l.id === id ? fn(Object.assign({}, l)) : l; }) };
  }
  function approve(q, id) { return mapLine(q, id, function (l) { l.approved = true; return l; }); }
  function undo(q, id) { return mapLine(q, id, function (l) { l.approved = false; return l; }); }
  function change(q, id) { return mapLine(q, id, function (l) { l.pick = (l.pick + 1) % l.options.length; return l; }); }
  function choose(q, id, index) {
    return mapLine(q, id, function (l) { if (Number.isInteger(index) && index >= 0 && index < l.options.length) l.pick = index; return l; });
  }
  function category(q, id) {
    var l = q.lines.filter(function (x) { return x.id === id; })[0];
    return l ? l.options[l.pick] : undefined;
  }
  function queueProgress(q) {
    var done = q.lines.filter(function (l) { return l.approved; }).length;
    var sorted = q.base + done;
    return { sorted: sorted, total: q.total, pct: Math.round((sorted / q.total) * 100), remaining: q.lines.length - done };
  }

  /* Receipt to bank line. Money is compared in pence so float noise cannot break a match. */
  function pence(n) { return Math.round(Math.abs(n) * 100); }
  function matchReceipt(receipt, line) { return pence(receipt.amount) === pence(line.amount); }
  function findMatch(receipt, lines) {
    for (var i = 0; i < lines.length; i++) if (matchReceipt(receipt, lines[i])) return lines[i].id;
    return null;
  }

  /* Audit chain. FNV-1a is enough for a demonstration; the real product uses its own tamper-evident log. */
  function fnv(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('00000000' + h.toString(16)).slice(-8);
  }
  function buildChain(texts) {
    var prev = '00000000', out = [];
    texts.forEach(function (t) { var h = fnv(prev + '|' + t); out.push({ text: t, hash: h }); prev = h; });
    return out;
  }
  function verifyChain(chain) {
    var prev = '00000000';
    for (var i = 0; i < chain.length; i++) {
      if (fnv(prev + '|' + chain[i].text) !== chain[i].hash) return i;
      prev = chain[i].hash;
    }
    return -1;
  }
  function tamper(chain, index, text) {
    return chain.map(function (e, i) { return i === index ? { text: text, hash: e.hash } : { text: e.text, hash: e.hash }; });
  }

  /* Counters. */
  function easeOutCubic(t) { var x = clamp(t, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function countAt(target, t) { return Math.round(target * easeOutCubic(t)); }
  function formatMoney(n) {
    var s = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? '-£' : '£') + s;
  }

  var api = { estimateSavings: estimateSavings, createQueue: createQueue, approve: approve, undo: undo, change: change, choose: choose, category: category,
    queueProgress: queueProgress, matchReceipt: matchReceipt, findMatch: findMatch, buildChain: buildChain, verifyChain: verifyChain,
    tamper: tamper, easeOutCubic: easeOutCubic, countAt: countAt, formatMoney: formatMoney };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.KowntLogic = api;
})(typeof self !== 'undefined' ? self : this);
