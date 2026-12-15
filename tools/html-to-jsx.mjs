// Converts the prototype's hand-written HTML into JSX, for moving the design into React.
// Covers what the prototype uses: attributes, inline styles (custom properties too), SVG, void tags, comments.
// Used once by tools/port-v2.mjs; kept so a later prototype change can be ported the same way.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RENAME = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', autocomplete: 'autoComplete', novalidate: 'noValidate',
  playsinline: 'playsInline', readonly: 'readOnly', maxlength: 'maxLength', minlength: 'minLength', inputmode: 'inputMode',
  crossorigin: 'crossOrigin', srcset: 'srcSet', colspan: 'colSpan', rowspan: 'rowSpan', enterkeyhint: 'enterKeyHint',
  spellcheck: 'spellCheck', contenteditable: 'contentEditable', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace',
  fetchpriority: 'fetchPriority', datetime: 'dateTime', allowfullscreen: 'allowFullScreen', frameborder: 'frameBorder',
  autoplay: 'autoPlay', viewbox: 'viewBox', referrerpolicy: 'referrerPolicy', accesskey: 'accessKey',
};
const BOOL = new Set(['hidden', 'muted', 'loop', 'playsInline', 'noValidate', 'disabled', 'checked', 'readOnly', 'required', 'controls', 'autoPlay', 'multiple', 'open', 'allowFullScreen', 'defer', 'async']);

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const q = (v) => JSON.stringify(v);

function styleObject(css) {
  const parts = [];
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const k = decl.slice(0, i).trim(), v = decl.slice(i + 1).trim();
    if (!k) continue;
    parts.push(`${k.startsWith('--') ? q(k) : camel(k)}: ${q(v)}`);
  }
  return `{{ ${parts.join(', ')} } as React.CSSProperties}`;
}

function convertAttrs(tag, raw, opts) {
  const out = [];
  const re = /([^\s=/>]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(raw))) {
    let name = m[1];
    const has = m[2] !== undefined;
    let val = m[3] ?? m[4] ?? m[5] ?? '';
    const lower = name.toLowerCase();
    if (lower === 'style' && has) { out.push(`style=${styleObject(val)}`); continue; }
    if (RENAME[lower]) name = RENAME[lower];
    else if (!lower.startsWith('data-') && !lower.startsWith('aria-') && name.includes('-')) name = camel(name);
    if (tag === 'input' && name === 'value') name = 'defaultValue';
    if (tag === 'input' && name === 'checked') name = 'defaultChecked';
    if (opts.rewrite) val = opts.rewrite(name, val, tag);
    if (!has) {
      if (BOOL.has(name) || name === 'defaultChecked') out.push(name);
      else out.push(`${name}=""`);
      continue;
    }
    // Entities in attribute values: JSX strings are literal, so decode the few the prototype uses.
    val = val.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    out.push(name === 'tabIndex' && /^-?\d+$/.test(val) ? `${name}={${val}}` : /["\\\n]/.test(val) ? `${name}={${q(val)}}` : `${name}="${val}"`);
  }
  return out.length ? ' ' + out.join(' ') : '';
}

function convertText(t) {
  return t.replace(/[{}]/g, (c) => `{'${c}'}`).replace(/>/g, '&gt;');
}

/** HTML string → JSX string. opts.rewrite(name, value, tag) can change attribute values (e.g. image paths). */
export function htmlToJsx(html, opts = {}) {
  let out = '';
  const re = /<!--([\s\S]*?)-->|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
  let last = 0, m;
  while ((m = re.exec(html))) {
    out += convertText(html.slice(last, m.index));
    last = re.lastIndex;
    if (m[1] !== undefined) { out += `{/* ${m[1].trim().replace(/\*\//g, '* /')} */}`; continue; }
    const [, , close, tag, attrs, self] = m;
    if (close) { if (!VOID.has(tag.toLowerCase())) out += `</${tag}>`; continue; }
    const a = convertAttrs(tag.toLowerCase(), attrs, opts);
    out += VOID.has(tag.toLowerCase()) || self ? `<${tag}${a} />` : `<${tag}${a}>`;
  }
  return out + convertText(html.slice(last));
}
