/* kownt.ai home page prototype v2: pure logic, no DOM. Works in the browser (window.KowntLogic) and in Node (tests). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KowntLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* Which store to point at. iPadOS reports itself as a Mac, so a Mac with touch counts as iOS. */
  function storeFor(ua, maxTouchPoints) {
    ua = String(ua || '');
    if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    if (/Macintosh/i.test(ua) && (maxTouchPoints || 0) > 1) return 'ios';
    return 'desktop';
  }

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* Scroll progress 0..1 to a step index 0..count-1. */
  function stepAt(progress, count) {
    if (!(progress >= 0)) progress = 0; // also catches NaN
    return clamp(Math.floor(progress * count), 0, count - 1);
  }

  /* Progress through a pinned (sticky) section: top is the section's distance from the top of the screen. */
  function pinProgress(top, height, viewport) {
    var run = height - viewport;
    if (run <= 0) return 0;
    return clamp(-top / run, 0, 1);
  }

  var STAGGERS = { jan: 0, feb: 1, mar: 2 };

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  /* Next VAT deadline for a quarter stagger. A return is due 1 month and 7 days after the quarter ends. */
  function nextVatDue(today, stagger) {
    var first = STAGGERS[stagger] == null ? 2 : STAGGERS[stagger];
    var t = startOfDay(today).getTime();
    var y0 = today.getFullYear() - 1;
    for (var y = y0; y <= y0 + 2; y++) {
      for (var m = first; m < 12; m += 3) {
        var due = new Date(y, m + 2, 7);
        if (due.getTime() >= t) return { periodEnd: new Date(y, m + 1, 0), due: due };
      }
    }
    return null;
  }

  /* Where today sits on a bar from the quarter's first day to its VAT due date (p), and where the quarter ends on it (endAt), both 0..1. */
  function quarterProgress(today, periodEnd, due) {
    var start = new Date(periodEnd.getFullYear(), periodEnd.getMonth() - 2, 1);
    var total = startOfDay(due) - start;
    return { start: start, p: clamp((startOfDay(today) - start) / total, 0, 1), endAt: clamp((startOfDay(periodEnd) - start) / total, 0, 1) };
  }

  function daysUntil(from, to) {
    var a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    var b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
    return Math.max(0, Math.round((b - a) / 86400000));
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function formatDate(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }

  /* £1,840.00 style, worked out in pence so float noise never shows. Negative uses a true minus sign. */
  function formatMoney(n) {
    var p = Math.round(Math.abs(n) * 100);
    var pounds = String(Math.floor(p / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 && p > 0 ? '−' : '') + '£' + pounds + '.' + pad(p % 100);
  }

  /* Canned answers for the "Ask your books" box. Figures come from the Riverside Joinery demo books. */
  var ANSWERS = [
    { topic: 'vat', test: /\bvat\b|hmrc/i,
      text: 'You owe about ' + formatMoney(4241.46) + ' in VAT. That covers 1 July 2026 onwards, when you registered for VAT.',
      rows: [['VAT charged to customers', formatMoney(5795.24)], ['VAT you can reclaim', formatMoney(-1553.78)], ['You owe', formatMoney(4241.46)]] },
    { topic: 'spend', test: /spen[dt]|cost|material|expense|supplier/i,
      text: 'You have spent ' + formatMoney(4579.73) + ' on materials since 1 April. Your total cost of sales is ' + formatMoney(5337.2) + '.',
      rows: [['Materials purchased', formatMoney(4579.73)], ['Subcontractor costs', formatMoney(650.34)], ['Plant and tool hire', formatMoney(251.46)]] },
    { topic: 'profit', test: /profit|earn|made|income|revenue|doing/i,
      text: 'Your profit so far this year (1 April to 7 December 2026) is ' + formatMoney(23830.83) + ' before tax.',
      rows: [['Revenue', formatMoney(34273.74)], ['Cost of sales', formatMoney(-5337.2)], ['Profit before tax', formatMoney(23830.83)]] }
  ];

  function askAnswer(q) {
    q = String(q || '').trim();
    for (var i = 0; q && i < ANSWERS.length; i++) {
      if (ANSWERS[i].test.test(q)) return { topic: ANSWERS[i].topic, text: ANSWERS[i].text, rows: ANSWERS[i].rows };
    }
    return { topic: 'unknown', text: 'In the real app you can ask anything about your books. In this demo, try one of the questions below.', rows: [] };
  }


  /* VAT included in a total that already has VAT in it, worked out in pence. */
  function vatInGross(gross, rate) { return Math.round(Math.round(gross * 100) * rate / (100 + rate)) / 100; }

  /* A VAT return from boxes 1, 2, 4, 6 and 7. Box 3 = 1 + 2, Box 5 = the gap between 3 and 4. */
  var BOXES = [
    [1, 'VAT due on sales', 'The VAT you charged your customers this quarter.'],
    [2, 'VAT due on EU acquisitions', 'VAT on goods bought from the EU. Most UK businesses have nothing here.'],
    [3, 'Total VAT due', 'Box 1 plus Box 2.'],
    [4, 'VAT reclaimed on purchases', 'The VAT you paid on business costs, which you get back.'],
    [5, 'Net VAT', 'The gap between Box 3 and Box 4. This is what you pay HMRC, or get back.'],
    [6, 'Total sales, excluding VAT', 'Your sales for the quarter before VAT.'],
    [7, 'Total purchases, excluding VAT', 'Your costs for the quarter before VAT.']
  ];
  function vatReturn(b) {
    var p = function (n) { return Math.round((n || 0) * 100); };
    var b3 = p(b.b1) + p(b.b2), b5 = b3 - p(b.b4);
    var v = { b1: p(b.b1) / 100, b2: p(b.b2) / 100, b3: b3 / 100, b4: p(b.b4) / 100, b5: Math.abs(b5) / 100, b6: p(b.b6) / 100, b7: p(b.b7) / 100 };
    v.pay = b5 >= 0;
    v.rows = BOXES.map(function (x) { return { box: x[0], label: x[1], help: x[2], value: v['b' + x[0]] }; });
    return v;
  }

  /* Monthly price for n businesses (at least one), worked out in pence. VAT at 20%. */
  function planTotal(n, each) {
    n = Math.max(1, Math.floor(n) || 1);
    var net = Math.round(each * 100) * n;
    return { net: net / 100, gross: Math.round(net * 1.2) / 100 };
  }
  /* A firm paying for its clients pays 14.25 instead of 19 each. */
  function firmSaving(n) { return (Math.round(19 * 100) - Math.round(14.25 * 100)) * Math.max(1, Math.floor(n) || 1) / 100; }

  /* Where a store badge goes. Until the apps are live, everything points at the /app page. */
  function storeLink(cfg, platform) {
    if (cfg.status === 'live' && (platform === 'ios' || platform === 'android') && cfg[platform]) return cfg[platform];
    return cfg.page;
  }

  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); }

  /* Hero "try it" review queue. States are never changed in place. */
  function createReview(lines, done, total) {
    return { done: done, total: total, lines: lines.map(function (l) {
      return { id: l.id, who: l.who, date: l.date, account: l.account, amount: l.amount, options: l.options.slice(), pick: 0, approved: false };
    }) };
  }
  function findLine(s, id) { for (var i = 0; i < s.lines.length; i++) if (s.lines[i].id === id) return i; return -1; }
  function withLine(s, i, change) {
    var lines = s.lines.slice(); var l = {}; for (var k in s.lines[i]) l[k] = s.lines[i][k];
    lines[i] = change(l);
    return { done: s.done, total: s.total, lines: lines };
  }
  function approveLine(s, id) {
    var i = findLine(s, id);
    if (i < 0 || s.lines[i].approved) return s;
    var n = withLine(s, i, function (l) { l.approved = true; return l; });
    n.done = s.done + 1;
    return n;
  }
  function pickCategory(s, id, index) {
    var i = findLine(s, id);
    if (i < 0 || s.lines[i].approved || !Number.isInteger(index) || index < 0 || index >= s.lines[i].options.length) return s;
    return withLine(s, i, function (l) { l.pick = index; return l; });
  }
  function reviewCategory(s, id) { var i = findLine(s, id); return i < 0 ? null : s.lines[i].options[s.lines[i].pick]; }
  function reviewProgress(s) {
    var remaining = 0; s.lines.forEach(function (l) { if (!l.approved) remaining++; });
    return { done: s.done, total: s.total, pct: Math.floor((s.done / s.total) * 100), remaining: remaining };
  }

  /* Headline word: steps through the list once and stays on the last word. */
  function wordAt(tick, words) { return clamp(Math.floor(tick) || 0, 0, words.length - 1); }

  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }

  return { storeFor: storeFor, stepAt: stepAt, pinProgress: pinProgress, nextVatDue: nextVatDue, daysUntil: daysUntil, quarterProgress: quarterProgress,
    isoDate: isoDate, formatDate: formatDate, formatMoney: formatMoney, askAnswer: askAnswer, storeLink: storeLink,
    validEmail: validEmail, easeOutCubic: easeOutCubic, clamp: clamp,
    createReview: createReview, approveLine: approveLine, pickCategory: pickCategory, reviewCategory: reviewCategory,
    reviewProgress: reviewProgress, wordAt: wordAt, vatInGross: vatInGross, vatReturn: vatReturn, planTotal: planTotal, firmSaving: firmSaving };
});
