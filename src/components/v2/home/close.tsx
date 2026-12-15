// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.
import { site } from '@/content/site';

export function Close(): React.JSX.Element {
  return (
    <section className="sec close has-deco" id="start" aria-labelledby="h-close">
        <div className="deco" aria-hidden="true"><svg className="ribbon rib-close" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ribB" x1="0" x2="1"><stop offset="0" stopColor="#0569d6" /><stop offset=".55" stopColor="#5aa9ff" /><stop offset="1" stopColor="#22c3a6" /></linearGradient></defs><g className="rib-drift"><path className="rib-wide" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribB)" /><path className="rib-line" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribB)" /><path className="rib-flow" d="M-120 480 C 220 340, 440 620, 780 440 S 1280 220, 1580 300" stroke="url(#ribB)" /><path className="rib-thin" d="M-120 360 C 180 220, 400 500, 740 320 S 1240 100, 1580 180" stroke="url(#ribB)" /></g></svg><svg className="m-chart c-chart" viewBox="0 0 220 150"><path className="axis" d="M14 8 V136 H212" /><rect x="30" y="92" width="22" height="44" rx="5" /><rect x="66" y="74" width="22" height="62" rx="5" /><rect x="102" y="84" width="22" height="52" rx="5" /><rect x="138" y="52" width="22" height="84" rx="5" /><rect x="174" y="30" width="22" height="106" rx="5" /><path className="trend" d="M41 80 L77 62 L113 70 L149 40 L185 18" /><circle cx="185" cy="18" r="5" className="pt" /></svg></div>
        <div className="wrap">
          <div className="close-copy">
            <h2 className="h1 split" id="h-close" data-split="">Spend less time on the books. <span style={{ color: "var(--on-navy2)" } as React.CSSProperties}>Start today.</span></h2>
            <p className="lead" data-rv="">Connect your bank, and kownt.ai sorts the first lines in minutes. Free for 30 days.</p>
            <div className="cta-row" data-rv=""><a className="btn btn-light" href={site.getStartedUrl}>Start free trial <svg className="ico"><use href="#i-arrow" /></svg></a></div>
            <ul className="ticks" data-rv=""><li><svg className="ico"><use href="#i-check" /></svg>No card needed</li><li><svg className="ico"><use href="#i-check" /></svg>Cancel any time</li><li><svg className="ico"><use href="#i-check" /></svg>UK support from accountants</li></ul>
            <div data-rv="">
              <p style={{ fontSize: "14px", color: "var(--on-navy2)" } as React.CSSProperties}>Also on your phone <span className="soon-tag soon-only">Coming soon</span></p>
              <div className="badges" data-badges="">
                <a className="badge as" href="#" data-store-link="ios" aria-label="Download on the App Store"><img src="/img/badge-app-store.svg" alt="Download on the App Store" width="120" height="40" /></a>
                <a className="badge gp" href="#" data-store-link="android" aria-label="Get it on Google Play"><img src="/img/badge-google-play.png" alt="Get it on Google Play" width="646" height="250" /></a>
              </div>
            </div>
          </div>
          <div className="close-art">
            <div className="ph" data-wipe=""><img src="/img/owner.webp" alt="A business owner at a café table with his laptop" width="960" height="1000" loading="lazy" /></div>
            <div className="iphone par" data-par="-0.05"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack"><img className="live-shot" src="/img/phone-home-mobile.jpg" alt="App home screen: cash in the bank and what needs doing" width="498" height="1080" loading="lazy" /></div></div></div>
          </div>
        </div>
      </section>
  );
}
