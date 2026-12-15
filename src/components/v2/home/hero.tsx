// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.
import { site } from '@/content/site';

export function Hero(): React.JSX.Element {
  return (
    <section className="hero has-deco" id="hero" data-v="stage" aria-labelledby="h-hero">
        <div className="deco" aria-hidden="true"><span className="guides"></span><svg className="ribbon" viewBox="0 0 1440 600" preserveAspectRatio="none"><defs><linearGradient id="ribA" x1="0" x2="1"><stop offset="0" stopColor="#0569d6" /><stop offset=".55" stopColor="#5aa9ff" /><stop offset="1" stopColor="#22c3a6" /></linearGradient></defs><g className="rib-drift"><path className="rib-wide" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribA)" /><path className="rib-line" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribA)" /><path className="rib-flow" d="M-120 480 C 220 340, 440 620, 780 440 S 1280 220, 1580 300" stroke="url(#ribA)" /><path className="rib-thin" d="M-120 360 C 180 220, 400 500, 740 320 S 1240 100, 1580 180" stroke="url(#ribA)" /></g></svg><svg className="m-receipt h-receipt" viewBox="0 0 120 164"><path className="paper" d="M10 6 H110 V146 L100 154 L90 146 L80 154 L70 146 L60 154 L50 146 L40 154 L30 146 L20 154 L10 146 Z" /><path d="M28 26 H92" /><path d="M24 50 H66 M82 50 H96 M24 66 H58 M82 66 H96 M24 82 H70 M82 82 H96" /><path className="dash" d="M24 100 H96" /><path className="bold" d="M24 118 H54 M74 118 H96" /></svg><svg className="m-coin h-coin" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" /><circle cx="40" cy="40" r="29" className="dash" /><text x="40" y="52" textAnchor="middle">£</text></svg></div>
        <div className="wrap">
          <div className="hero-copy">
            <span className="proofline" data-rv=""><span className="dot"><svg className="ico"><use href="#i-shield" /></svg></span>Built by Tax Care, a UK accounting firm</span>
            <h1 className="h-display split" id="h-hero" data-split="" data-label="Your books, done. While you run the business.">Your books, done.<br /> <span className="mute">While you run<br /> the <span className="rot" data-nosplit="" aria-hidden="true"><span>workshop</span><span>salon</span><span>café</span><span>studio</span><span className="on">business</span></span>.</span></h1>
            <p className="lead" data-rv="" style={{ "--d": ".25s" } as React.CSSProperties}>kownt.ai sorts your bank lines, reads your receipts and keeps your VAT ready. Nothing goes into your books until you approve it.</p>
            <div className="cta-row" data-rv="" style={{ "--d": ".35s" } as React.CSSProperties}>
              <a className="btn btn-primary" href={site.getStartedUrl}>Start free trial <svg className="ico"><use href="#i-arrow" /></svg></a>
              <a className="btn btn-ghost" href="#app"><svg className="ico"><use href="#i-phone" /></svg>Get the app</a>
            </div>
            <ul className="ticks" data-rv="" style={{ "--d": ".45s" } as React.CSSProperties}>
              <li><svg className="ico"><use href="#i-check" /></svg>30-day free trial</li>
              <li><svg className="ico"><use href="#i-check" /></svg>No card needed</li>
              <li><svg className="ico"><use href="#i-check" /></svg>£19 + VAT a month</li>
            </ul>
          </div>
          <div className="hero-art" id="heroArt">
            <div className="hero-ring" aria-hidden="true"></div>
            <div className="hero-laptop" data-rv="" style={{ "--d": ".3s" } as React.CSSProperties}><div className="lid"><div className="lscr"><img src="/img/web-transactions-2080.webp" alt="kownt.ai web app: Transactions page with 690 of 714 lines in the books" width="2080" height="1135" data-on="true" /></div></div><div className="lbase"></div></div>
            <div className="hero-photo" data-wipe="" style={{ "--d": ".1s" } as React.CSSProperties}><img src="/img/hero-joiner.webp" alt="A joiner in his workshop checking his books on a laptop" width="1200" height="900" fetchPriority="high" /></div>
            <div className="hero-phone par" data-par="-0.05"><div data-rv="" style={{ "--d": ".55s" } as React.CSSProperties}>
              <div className="iphone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack hero-shots" id="heroShots">
                <img className="live-shot" src="/img/phone-home-mobile.jpg" alt="kownt.ai app home on iPhone: £311,429.68 cash in the bank and the to-do list" width="498" height="1080" data-on="true" fetchPriority="high" />
                <img className="tab" src="/img/phone-transactions-600.webp" alt="kownt.ai app transactions: 24 bank lines for review" width="600" height="1301" loading="lazy" />
                <img className="soft" src="/img/phone-vat-600.webp" alt="kownt.ai app VAT: returns by quarter with amounts due" width="600" height="1301" loading="lazy" />
                <img className="soft" src="/img/phone-reports-600.webp" alt="kownt.ai app reports: profit and loss" width="600" height="1301" loading="lazy" />
              </div></div></div>
            </div></div>
    <div className="float chip-a par" data-par="0.05"><div className="chip" data-rv="" style={{ "--d": ".85s" } as React.CSSProperties}>
              <span className="ci ok"><svg className="ico"><use href="#i-check" /></svg></span>
              <span id="chipLast"><b>Supplier Bill Run</b><small className="num">−£120.00 · added to Sundry Expenses</small></span>
            </div></div>
            <div className="float chip-b par" data-par="0.03"><div className="chip" data-rv="" style={{ "--d": "1s" } as React.CSSProperties}>
              <div className="row"><b>In the books</b><b className="num" id="chipPct">96%</b></div>
              <div className="bar"><i id="heroBar"></i></div>
              <small className="num" id="chipCount">690 of 714 bank lines · 24 to check</small>
            </div></div>
            <div className="float chip-m"><div className="chip" data-rv="" style={{ "--d": "1s" } as React.CSSProperties}>
              <span className="ci ok"><svg className="ico"><use href="#i-check" /></svg></span>
              <span><b className="num">96% in the books</b><small className="num">690 of 714 bank lines</small></span>
            </div></div>
          </div>
        </div>
      </section>
  );
}
