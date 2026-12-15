// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Tour(): React.JSX.Element {
  return (
    <section className="tour has-deco" id="product" aria-labelledby="h-tour" style={{ scrollMarginTop: "0" } as React.CSSProperties}>
        <div className="deco stick" aria-hidden="true"><div className="m-ledger"><span className="rows"></span><span className="cols"></span></div></div>
        <div className="wrap tour-head">
          <div className="sec-head center">
            <span className="eyebrow" data-rv="">The product</span>
            <h2 className="h1 split" id="h-tour" data-split="">One place for the whole job. <span className="mute">From bank line to VAT return.</span></h2>
          </div>
        </div>
        <div className="tour-pin" id="tourPin">
          <div className="tour-sticky">
            <div className="wrap">
              <ol className="tabs3" id="tourTabs">
                <li data-on="true" data-i="0" tabIndex={0} role="button"><span className="track"><i></i></span><h3>Bank lines sort themselves</h3><p>Every line gets a category. You check and approve.</p></li>
                <li data-i="1" tabIndex={0} role="button"><span className="track"><i></i></span><h3>VAT worked out each quarter</h3><p>Every box of the return, from your own books.</p></li>
                <li data-i="2" tabIndex={0} role="button"><span className="track"><i></i></span><h3>Reports you can read</h3><p>Profit and loss, live, in plain words.</p></li>
              </ol>
            </div>
            <div className="wrap">
              <div className="laptop" id="laptop">
                <div className="lid"><div className="lscr" id="lscr"><div className="cam" id="tourCam">
                  <img src="/img/web-transactions-2080.webp" alt="kownt.ai Transactions page: 690 of 714 lines in the books, with AI categories" width="2080" height="1135" data-on="true" />
                  <img className="panel" src="/img/web-vat-1074.webp" alt="kownt.ai VAT return for July to September 2026, boxes 1 to 7" width="1074" height="919" loading="lazy" />
                  <img className="panel" src="/img/web-reports-1100.webp" alt="kownt.ai profit and loss report: revenue £34,273.74, gross profit £28,936.54" width="1100" height="726" loading="lazy" />
                  <div className="tov" data-k="0" data-on="true" data-a="0">
                    <span className="hl" style={{ left: "19.4%", top: "63.4%", width: "78.4%", height: "11.2%" } as React.CSSProperties}></span>
                    <div className="tc t0">
                      <div className="tc-h"><span className="ci"><svg className="ico"><use href="#i-spark" /></svg></span>AI suggestion</div>
                      <p><b>Harbour View Cafe Ltd</b> goes to <b>Subsistence</b>. It matches a pattern seen before.</p>
                      <div className="tc-a"><button type="button" id="tApprove">Approve</button><span className="num">−£23.00 · Standard 20%</span></div>
                    </div>
                    <div className="tbar"><span className="tok"><svg className="ico"><use href="#i-check" /></svg></span><span id="tCount"><b className="num">690</b> of 714 lines in the books</span><span className="bar"><i id="tBar" style={{ "--v": "96.6%" } as React.CSSProperties}></i></span><span className="tleft num" id="tLeft">24 to check</span></div>
                  </div>
                  <div className="tov" data-k="1" data-a="0">
                    <span className="sweep" style={{ left: "18.5%", width: "63%" } as React.CSSProperties}></span>
                    <span className="vt" style={{ top: "29.6%", "--t": "0.000" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span><span className="vt" style={{ top: "39.3%", "--t": "0.165" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span><span className="vt" style={{ top: "49.2%", "--t": "0.333" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span><span className="vt" style={{ top: "59.0%", "--t": "0.499" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span><span className="vt" style={{ top: "68.7%", "--t": "0.664" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span><span className="vt" style={{ top: "78.6%", "--t": "0.832" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span><span className="vt" style={{ top: "88.5%", "--t": "1.000" } as React.CSSProperties}><svg className="ico"><use href="#i-check" /></svg></span>
                    <span className="hl" style={{ left: "18.3%", top: "65.4%", width: "63.4%", height: "9.8%" } as React.CSSProperties}></span>
                    <div className="tc t1">
                      <div className="tc-h"><span className="ci"><svg className="ico"><use href="#i-file" /></svg></span>Box 5</div>
                      <p>You pay HMRC <b className="num">£39.19</b> for July to September.</p><p>Due by <b>7 November 2026</b></p>
                    </div>
                  </div>
                  <div className="tov" data-k="2" data-a="0">
                    <span className="hl" style={{ left: "16.4%", top: "71%", width: "67.2%", height: "7.6%" } as React.CSSProperties}></span>
                    <div className="tc t2">
                      <div className="tc-h"><span className="ci"><svg className="ico"><use href="#i-spark" /></svg></span>In plain words</div>
                      <p>Since 1 April you made <b className="num">£28,936.54</b> gross profit on <b className="num">£34,273.74</b> of revenue. That is <b>84p</b> kept from every £1.</p>
                    </div>
                  </div>
                </div></div></div>
                <div className="lbase"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="wrap tour-end">
          <div className="tour-mobile">
            <figure><div className="shot" data-wipe=""><img src="/img/web-transactions-2080.webp" alt="kownt.ai Transactions page" width="2080" height="1135" loading="lazy" /></div><figcaption><h3>Bank lines sort themselves</h3><p>Every line gets a category. You check and approve.</p></figcaption></figure>
            <figure><div className="shot" data-wipe=""><img src="/img/web-vat-1074.webp" alt="kownt.ai VAT return" width="1074" height="919" loading="lazy" /></div><figcaption><h3>VAT worked out each quarter</h3><p>Every box of the return, from your own books.</p></figcaption></figure>
            <figure><div className="shot" data-wipe=""><img src="/img/web-reports-1100.webp" alt="kownt.ai profit and loss report" width="1100" height="726" loading="lazy" /></div><figcaption><h3>Reports you can read</h3><p>Profit and loss, live, in plain words.</p></figcaption></figure>
          </div>
        </div>
      </section>
  );
}
