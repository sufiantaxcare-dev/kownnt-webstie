// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Mtd(): React.JSX.Element {
  return (
    <section className="sec mtd has-deco" id="mtd" aria-labelledby="h-mtd">
        <div className="deco" aria-hidden="true"><svg className="m-calendar" viewBox="0 0 230 210"><rect x="6" y="14" width="218" height="190" rx="18" /><path d="M6 52 H224" /><path className="bold" d="M56 4 V24 M174 4 V24" /><rect x="20" y="64" width="19" height="17" rx="4" /><rect x="49" y="64" width="19" height="17" rx="4" /><rect x="78" y="64" width="19" height="17" rx="4" /><rect x="107" y="64" width="19" height="17" rx="4" /><rect x="136" y="64" width="19" height="17" rx="4" /><rect x="165" y="64" width="19" height="17" rx="4" /><rect x="194" y="64" width="19" height="17" rx="4" /><rect x="20" y="91" width="19" height="17" rx="4" /><rect x="49" y="91" width="19" height="17" rx="4" /><rect x="78" y="91" width="19" height="17" rx="4" /><rect x="107" y="91" width="19" height="17" rx="4" className="due" /><rect x="136" y="91" width="19" height="17" rx="4" /><rect x="165" y="91" width="19" height="17" rx="4" /><rect x="194" y="91" width="19" height="17" rx="4" /><rect x="20" y="118" width="19" height="17" rx="4" /><rect x="49" y="118" width="19" height="17" rx="4" /><rect x="78" y="118" width="19" height="17" rx="4" /><rect x="107" y="118" width="19" height="17" rx="4" /><rect x="136" y="118" width="19" height="17" rx="4" /><rect x="165" y="118" width="19" height="17" rx="4" /><rect x="194" y="118" width="19" height="17" rx="4" /><rect x="20" y="145" width="19" height="17" rx="4" /><rect x="49" y="145" width="19" height="17" rx="4" /><rect x="78" y="145" width="19" height="17" rx="4" /><rect x="107" y="145" width="19" height="17" rx="4" /><rect x="136" y="145" width="19" height="17" rx="4" /><rect x="165" y="145" width="19" height="17" rx="4" /><rect x="194" y="145" width="19" height="17" rx="4" /><rect x="20" y="172" width="19" height="17" rx="4" /><rect x="49" y="172" width="19" height="17" rx="4" /><rect x="78" y="172" width="19" height="17" rx="4" /><rect x="107" y="172" width="19" height="17" rx="4" /><rect x="136" y="172" width="19" height="17" rx="4" /><rect x="165" y="172" width="19" height="17" rx="4" /><rect x="194" y="172" width="19" height="17" rx="4" /></svg></div>
        <div className="wrap">
          <div className="mtd-copy">
            <span className="eyebrow" data-rv="">Making Tax Digital</span>
            <h2 className="h1 split" id="h-mtd" data-split="">Ready for Making Tax Digital. <span className="mute">Without the stress.</span></h2>
            <p className="lead" data-rv="">HMRC wants VAT records kept in software. kownt.ai keeps your records digital and works out every box of your return, ready for you to check.</p>
            <div className="due" data-rv="">
              <div className="due-top"><div><small>Your next VAT return</small><b id="dueDate">7 February 2027</b><small id="duePeriod">Quarter ending 31 December 2026</small></div><span className="due-days num" id="dueDays">58 days</span></div>
              <div className="dtl" aria-hidden="true"><div className="dtl-bar"><i id="dtlFill"></i><span className="dtl-end" id="dtlEnd"></span><span className="dtl-now" id="dtlNow"></span></div><div className="dtl-lab"><span id="dtlStart">1 Oct</span><span id="dtlQ">Ends 31 Dec</span><span id="dtlDue">Due 7 Feb</span></div></div>
              <span className="seg-label" id="segLabel">Your VAT quarters end in</span>
              <div className="seg" role="group" aria-labelledby="segLabel" id="seg">
                <button type="button" data-s="jan" aria-pressed="false">Jan, Apr, Jul, Oct</button>
                <button type="button" data-s="feb" aria-pressed="false">Feb, May, Aug, Nov</button>
                <button type="button" data-s="mar" aria-pressed="true">Mar, Jun, Sep, Dec</button>
              </div>
            </div>
            <a className="link blue" href="#mtd" data-rv="">Check if Making Tax Digital applies to you <svg className="ico"><use href="#i-arrow" /></svg></a>
          </div>
          <div className="mtd-art">
            <ol className="vat-track" data-rv="">
              <li className="done"><i><svg className="ico"><use href="#i-check" /></svg><em>1</em></i>Records kept digitally</li>
              <li className="done"><i><svg className="ico"><use href="#i-check" /></svg><em>2</em></i>Return worked out</li>
              <li className="now"><i><svg className="ico"><use href="#i-check" /></svg><em>3</em></i>You check and submit</li>
            </ol>
            <div className="vat" id="vat" data-rv="" data-sub="ready">
              <div className="vat-h"><div><b>1 Jul 2026 – 30 Sep 2026</b><small><span>63 transactions</span> · Standard (accrual) scheme</small></div><span className="vat-pill num">£39.19 to pay HMRC</span></div>
              <div className="vat-rows" id="vatRows"></div>
              <div className="vat-f">
                <div className="vf-act"><label className="vf-agree"><input type="checkbox" id="vatAgree" /> I’ve checked this return</label><button type="button" className="vf-btn" id="vatSubmit" disabled><span className="t">Submit to HMRC</span><span className="spin" aria-hidden="true"></span></button><span className="vf-demo">Demo: nothing is sent</span></div>
                <div className="vf-sent" role="status"><span className="vf-ok"><svg className="ico"><use href="#i-check" /></svg></span><span><b>Sent to HMRC.</b> Pay <b className="num">£39.19</b> by 7 November 2026.</span><button type="button" className="vf-again" id="vatAgain">Start again</button></div>
                <span className="vf-due">Due by <b>7 November 2026</b></span>
              </div>
            </div>
            <div className="chip" id="vatChip" data-rv="" style={{ "--d": ".5s" } as React.CSSProperties}><span className="ci ok"><svg className="ico"><use href="#i-check" /></svg></span><span><b>63 transactions checked</b><small>Every box worked out</small></span></div>
          </div>
        </div>
      </section>
  );
}
