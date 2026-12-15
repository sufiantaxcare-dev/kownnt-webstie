// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Who(): React.JSX.Element {
  return (
    <section className="sec" id="who" aria-labelledby="h-who" style={{ paddingTop: "0" } as React.CSSProperties}>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow" data-rv="">Who it’s for</span>
            <h2 className="h1 split" id="h-who" data-split="">Made for small UK businesses. <span className="mute">And the people who help them.</span></h2>
          </div>
          <div className="who-stage has-deco">
            <div className="deco" aria-hidden="true"><svg className="m-net n1" viewBox="0 0 580 330"><path className="lk" d="M300 150 L120 70" /><path className="lk" d="M300 150 L470 60" /><path className="lk" d="M300 150 L520 220" /><path className="lk" d="M300 150 L380 280" /><path className="lk" d="M300 150 L160 250" /><path className="lk" d="M300 150 L60 170" /><path className="lk2" d="M120 70 L60 170 L160 250 M470 60 L520 220 L380 280" /><circle className="hub" cx="300" cy="150" r="16" /><circle className="hub-ring" cx="300" cy="150" r="28" /><circle className="nd" style={{ "--k": "1" } as React.CSSProperties} cx="120" cy="70" r="8" /><circle className="nd" style={{ "--k": "2" } as React.CSSProperties} cx="470" cy="60" r="8" /><circle className="nd" style={{ "--k": "3" } as React.CSSProperties} cx="520" cy="220" r="8" /><circle className="nd" style={{ "--k": "4" } as React.CSSProperties} cx="380" cy="280" r="8" /><circle className="nd" style={{ "--k": "5" } as React.CSSProperties} cx="160" cy="250" r="8" /><circle className="nd" style={{ "--k": "6" } as React.CSSProperties} cx="60" cy="170" r="8" /></svg><svg className="m-net n2" viewBox="0 0 580 330"><path className="lk" d="M300 150 L120 70" /><path className="lk" d="M300 150 L470 60" /><path className="lk" d="M300 150 L520 220" /><path className="lk" d="M300 150 L380 280" /><path className="lk" d="M300 150 L160 250" /><path className="lk" d="M300 150 L60 170" /><path className="lk2" d="M120 70 L60 170 L160 250 M470 60 L520 220 L380 280" /><circle className="hub" cx="300" cy="150" r="16" /><circle className="hub-ring" cx="300" cy="150" r="28" /><circle className="nd" style={{ "--k": "1" } as React.CSSProperties} cx="120" cy="70" r="8" /><circle className="nd" style={{ "--k": "2" } as React.CSSProperties} cx="470" cy="60" r="8" /><circle className="nd" style={{ "--k": "3" } as React.CSSProperties} cx="520" cy="220" r="8" /><circle className="nd" style={{ "--k": "4" } as React.CSSProperties} cx="380" cy="280" r="8" /><circle className="nd" style={{ "--k": "5" } as React.CSSProperties} cx="160" cy="250" r="8" /><circle className="nd" style={{ "--k": "6" } as React.CSSProperties} cx="60" cy="170" r="8" /></svg></div>
            <div className="who-top">
              <span className="who-q" id="whoQ">Show me</span>
              <div className="who-pick" id="whoPick" role="group" aria-labelledby="whoQ">
                <button type="button" data-who="all" aria-pressed="true">Everyone</button>
                <button type="button" data-who="ltd" aria-pressed="false">Limited company</button>
                <button type="button" data-who="sole" aria-pressed="false">Sole trader</button>
                <button type="button" data-who="firm" aria-pressed="false">Accounting firm</button>
              </div>
            </div>
            <div className="who-grid" data-pick="all">
              <a className="who-card" data-who="ltd" href="#who" data-rv="">
                <div className="ph" data-wipe=""><img src="/img/team.webp" alt="A small team around a table" width="1200" height="900" loading="lazy" />
                  <span className="wchip"><span className="ci ok"><svg className="ico"><use href="#i-file" /></svg></span><span><b>VAT return ready</b><small>£39.19 to pay · Jul–Sep 2026</small></span></span>
                </div>
                <div className="wbody">
                  <h3>Limited companies</h3>
                  <p>Bank, VAT, invoices and reports for your company, with your accountant alongside.</p>
                  <span className="wprice num">£19 + VAT a month</span>
                  <ul className="wticks"><li><svg className="ico"><use href="#i-check" /></svg>Bank feeds and AI bookkeeping</li><li><svg className="ico"><use href="#i-check" /></svg>VAT worked out and checked</li><li><svg className="ico"><use href="#i-check" /></svg>Your accountant, free</li></ul>
                  <span className="link">Learn more <svg className="ico"><use href="#i-arrow" /></svg></span>
                </div>
              </a>
              <a className="who-card" data-who="sole" href="#who" data-rv="" style={{ "--d": "0.1s" } as React.CSSProperties}>
                <div className="ph" data-wipe="" style={{ "--d": "0.1s" } as React.CSSProperties}><img src="/img/cafe.webp" alt="A café owner working on a laptop at the counter" width="1200" height="900" loading="lazy" />
                  <span className="wchip"><span className="ci blue"><svg className="ico"><use href="#i-receipt" /></svg></span><span><b>Receipt matched</b><small>Harbour View Cafe · £23.00</small></span></span>
                </div>
                <div className="wbody">
                  <h3>Sole traders</h3>
                  <p>Keep on top of income and expenses without a spreadsheet, ready for your tax return.</p>
                  <span className="wprice num">£19 + VAT a month</span>
                  <ul className="wticks"><li><svg className="ico"><use href="#i-check" /></svg>Receipts read by AI</li><li><svg className="ico"><use href="#i-check" /></svg>Income and expenses, sorted</li><li><svg className="ico"><use href="#i-check" /></svg>iPhone and Android apps</li></ul>
                  <span className="link">Learn more <svg className="ico"><use href="#i-arrow" /></svg></span>
                </div>
              </a>
              <a className="who-card" data-who="firm" href="#who" data-rv="" style={{ "--d": "0.2s" } as React.CSSProperties}>
                <div className="ph" data-wipe="" style={{ "--d": "0.2s" } as React.CSSProperties}><img src="/img/accountant.webp" alt="An accountant meeting a client" width="1200" height="900" loading="lazy" style={{ objectPosition: "70% 50%" } as React.CSSProperties} />
                  <span className="wchip"><span className="ci blue"><svg className="ico"><use href="#i-briefcase" /></svg></span><span><b>Every client in one view</b><small>Questions and approvals in one place</small></span></span>
                </div>
                <div className="wbody">
                  <h3>Accountants and bookkeepers</h3>
                  <p>A free firm account. Every client in one place, with a partner discount.</p>
                  <span className="wprice num">Free firm account · 25% partner discount</span>
                  <ul className="wticks"><li><svg className="ico"><use href="#i-check" /></svg>Every client in one view</li><li><svg className="ico"><use href="#i-check" /></svg>You or the client can pay</li><li><svg className="ico"><use href="#i-check" /></svg>Questions and approvals in one place</li></ul>
                  <span className="link">Learn more <svg className="ico"><use href="#i-arrow" /></svg></span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>
  );
}
