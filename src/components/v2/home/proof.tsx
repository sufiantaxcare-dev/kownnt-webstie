// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Proof(): React.JSX.Element {
  return (
    <section className="proof" aria-label="Why you can trust kownt.ai">
        <ul>
          <li data-rv=""><svg className="ico"><use href="#i-briefcase" /></svg><p><b>Made by accountants</b><span>Built inside a UK firm</span></p></li>
          <li data-rv="" style={{ "--d": ".08s" } as React.CSSProperties}><svg className="ico"><use href="#i-file" /></svg><p><b>Making Tax Digital</b><span>Digital VAT records</span></p></li>
          <li data-rv="" style={{ "--d": ".16s" } as React.CSSProperties}><svg className="ico"><use href="#i-lock" /></svg><p><b>Bank-level encryption</b><span>Read-only bank access</span></p></li>
          <li data-rv="" style={{ "--d": ".24s" } as React.CSSProperties}><svg className="ico"><use href="#i-phone" /></svg><p><b>Web, iPhone and Android</b><span>Your books everywhere</span></p></li>
        </ul>
      </section>
  );
}
