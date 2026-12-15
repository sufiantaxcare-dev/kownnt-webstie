// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.
import { site } from '@/content/site';

export function Pricing(): React.JSX.Element {
  return (
    <section className="sec has-deco" id="pricing" aria-labelledby="h-price">
        <div className="deco" aria-hidden="true"><i className="glow g-price"></i><svg className="m-coin p-coin1" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" /><circle cx="40" cy="40" r="29" className="dash" /><text x="40" y="52" textAnchor="middle">£</text></svg><svg className="m-coin p-coin2" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" /><circle cx="40" cy="40" r="29" className="dash" /><text x="40" y="52" textAnchor="middle">£</text></svg></div>
        <div className="wrap">
          <div className="sec-head center">
            <span className="eyebrow" data-rv="">Pricing</span>
            <h2 className="h1 split" id="h-price" data-split="">One simple price. <span className="mute">Every feature.</span></h2>
          </div>
          <div className="plans">
            <div className="plan main" data-rv="">
              <div className="phead"><h3>kownt.ai for business</h3><span className="pbadge"><svg className="ico"><use href="#i-spark" /></svg>Everything included</span></div>
              <div className="prow">
                <div className="price"><b className="num" id="bizPrice">£19</b><span id="bizUnit">+ VAT a month, per business</span></div>
                <div className="stepper" role="group" aria-labelledby="bizLbl">
                  <span className="st-l" id="bizLbl">Businesses</span>
                  <button type="button" id="bizMinus" aria-label="One fewer business" disabled>−</button>
                  <output id="bizN" aria-live="polite">1</output>
                  <button type="button" id="bizPlus" aria-label="One more business">+</button>
                </div>
              </div>
              <p className="small num" id="bizGross">£22.80 a month including VAT</p>
              <ul>
                <li><svg className="ico"><use href="#i-check" /></svg>Bank feeds and AI bookkeeping</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Invoices, quotes and reminders</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Receipts read by AI</li>
                <li><svg className="ico"><use href="#i-check" /></svg>VAT worked out and checked</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Reports and management pack</li>
                <li><svg className="ico"><use href="#i-check" /></svg>iPhone and Android apps</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Your accountant, free</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Ask your books anything</li>
              </ul>
              <div className="pcta"><a className="btn btn-primary" href={site.getStartedUrl}>Start 30-day free trial <svg className="ico"><use href="#i-arrow" /></svg></a>
              <ol className="trial" aria-label="How the free trial works">
                <li><i></i><b>Today</b><span>Start free, no card needed</span></li>
                <li><i></i><b>Day 30</b><span>£19 + VAT a month if you stay. Cancel any time.</span></li>
              </ol></div>
            </div>
            <div className="plan firm" data-rv="" style={{ "--d": ".1s" } as React.CSSProperties}>
              <h3>For accountants and bookkeepers</h3>
              <div className="price"><b>Free</b><span>firm account</span></div>
              <p className="small">When the firm pays, each client is £14.25 + VAT a month, a 25% partner discount.</p>
              <div className="fcalc">
                <div className="fc-top"><label htmlFor="firmN">If your firm pays for</label><b id="firmNLabel">10 clients</b></div>
                <input type="range" id="firmN" min="1" max="50" defaultValue="10" aria-valuetext="10 clients" />
                <div className="fc-out"><span id="firmOut" className="num">£142.50 + VAT a month</span><span className="fc-save">You save <b id="firmSave" className="num">£47.50</b> a month</span></div>
              </div>
              <ul>
                <li><svg className="ico"><use href="#i-check" /></svg>Every client in one view</li>
                <li><svg className="ico"><use href="#i-check" /></svg>You or the client can pay</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Questions and approvals in one place</li>
              </ul>
              <a className="btn btn-ghost" href="#start">Talk to us</a>
            </div>
          </div>
        </div>
      </section>
  );
}
