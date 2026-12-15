// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function AppBand(): React.JSX.Element {
  return (
    <section className="app has-deco" id="app" aria-labelledby="h-app" style={{ scrollMarginTop: "0" } as React.CSSProperties}>
        <div className="deco stick" aria-hidden="true"><div className="m-figures"><span className="fig-col c0"><span>−£64.98<br />+£1,480.00<br />−£23.00<br />−£58.40<br />−£120.00<br />£4,241.46<br />£263.21<br />£39.19<br />£34,273.74<br />£14,955.14<br />£3,466.22<br />£760.00<br />−£4,579.73<br />£28,936.54<br />£13,397.60<br />£20,547.97<br />−£650.34<br />£184.85<br />−£41.67<br />−£251.46<br />−£64.98<br />+£1,480.00<br />−£23.00<br />−£58.40<br />−£120.00<br />£4,241.46<br />£263.21<br />£39.19<br />£34,273.74<br />£14,955.14<br />£3,466.22<br />£760.00<br />−£4,579.73<br />£28,936.54<br />£13,397.60<br />£20,547.97<br />−£650.34<br />£184.85<br />−£41.67<br />−£251.46</span></span><span className="fig-col c7"><span>£39.19<br />£34,273.74<br />£14,955.14<br />£3,466.22<br />£760.00<br />−£4,579.73<br />£28,936.54<br />£13,397.60<br />£20,547.97<br />−£650.34<br />£184.85<br />−£41.67<br />−£251.46<br />−£64.98<br />+£1,480.00<br />−£23.00<br />−£58.40<br />−£120.00<br />£4,241.46<br />£263.21<br />£39.19<br />£34,273.74<br />£14,955.14<br />£3,466.22<br />£760.00<br />−£4,579.73<br />£28,936.54<br />£13,397.60<br />£20,547.97<br />−£650.34<br />£184.85<br />−£41.67<br />−£251.46<br />−£64.98<br />+£1,480.00<br />−£23.00<br />−£58.40<br />−£120.00<br />£4,241.46<br />£263.21</span></span><span className="fig-col c13"><span>£28,936.54<br />£13,397.60<br />£20,547.97<br />−£650.34<br />£184.85<br />−£41.67<br />−£251.46<br />−£64.98<br />+£1,480.00<br />−£23.00<br />−£58.40<br />−£120.00<br />£4,241.46<br />£263.21<br />£39.19<br />£34,273.74<br />£14,955.14<br />£3,466.22<br />£760.00<br />−£4,579.73<br />£28,936.54<br />£13,397.60<br />£20,547.97<br />−£650.34<br />£184.85<br />−£41.67<br />−£251.46<br />−£64.98<br />+£1,480.00<br />−£23.00<br />−£58.40<br />−£120.00<br />£4,241.46<br />£263.21<br />£39.19<br />£34,273.74<br />£14,955.14<br />£3,466.22<br />£760.00<br />−£4,579.73</span></span></div><i className="glow g1"></i><i className="glow g2"></i></div>
        <div className="app-pin" id="appPin">
          <div className="wrap app-sticky">
            <div className="app-copy">
              <span className="eyebrow">iPhone and Android</span>
              <h2 className="h1" id="h-app">Your books in your pocket.</h2>
              <p className="lead">Everything you do on the web, on your phone. Check, approve and move on between jobs.</p>
              <ol className="steps4" id="appSteps">
                <li data-i="0" data-on="true"><h3>See your money at a glance</h3><p>Cash in the bank and what needs doing, the moment you open it.</p></li>
                <li data-i="1"><h3>Approve bank lines with a tap</h3><p>Each line comes with a suggested category. Tap to approve.</p></li>
                <li data-i="2"><h3>Know your VAT before it is due</h3><p>Every quarter worked out, with the date it is due.</p></li>
                <li data-i="3"><h3>Reports wherever you are</h3><p>Profit and loss, straight from your books.</p></li>
              </ol>
            </div>
            <div className="app-stage">
              <div className="ring" aria-hidden="true"><svg className="pring" viewBox="0 0 200 200"><circle className="parc" cx="100" cy="100" r="99" pathLength="100" transform="rotate(-90 100 100)" /><circle className="pdot" cx="100" cy="1" r="3.2" data-k="0" /><circle className="pdot" cx="199" cy="100" r="3.2" data-k="1" /><circle className="pdot" cx="100" cy="199" r="3.2" data-k="2" /><circle className="pdot" cx="1" cy="100" r="3.2" data-k="3" /></svg></div>
              <div className="iphone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack" id="appStack">
                <img className="live-shot" src="/img/phone-home-mobile.jpg" alt="App home: £311,429.68 cash in the bank and the to-do list" width="498" height="1080" data-on="true" loading="lazy" />
                <img className="tab" src="/img/phone-transactions-600.webp" alt="App transactions: 24 bank lines for review" width="600" height="1301" loading="lazy" />
                <img className="soft" src="/img/phone-vat-600.webp" alt="App VAT: returns by quarter with amounts due" width="600" height="1301" loading="lazy" />
                <img className="soft" src="/img/phone-reports-600.webp" alt="App reports: profit and loss" width="600" height="1301" loading="lazy" />
              </div></div></div>
              <div className="chip c-right" data-k="0" data-on="true"><span className="ci ok"><svg className="ico"><use href="#i-bank" /></svg></span><span><b className="num">£311,429.68</b><small>Cash in the bank</small></span></div>
              <div className="chip c-left" data-k="1"><span className="ci ok"><svg className="ico"><use href="#i-check" /></svg></span><span><b>Approved</b><small className="num">Supplier Bill Run · −£120.00</small></span></div>
              <div className="chip c-right" data-k="2"><span className="ci blue"><svg className="ico"><use href="#i-file" /></svg></span><span><b>Jul to Sep: approved</b><small className="num">£39.19 to pay HMRC</small></span></div>
              <div className="chip c-left" data-k="3"><span className="ci blue"><svg className="ico"><use href="#i-spark" /></svg></span><span><b className="num">£34,273.74</b><small>Revenue since 1 April</small></span></div>
            </div>
          </div>
        </div>
        <div className="wrap">
          <div className="app-head-m">
            <span className="eyebrow">iPhone and Android</span>
            <h2 className="h1">Your books in your pocket.</h2>
            <p className="lead">Everything you do on the web, on your phone. Check, approve and move on between jobs.</p>
          </div>
          <div className="app-swipe" aria-label="App screens, swipe to see more">
            <figure><div className="iphone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack"><img className="live-shot" src="/img/phone-home-mobile.jpg" alt="App home screen" width="498" height="1080" loading="lazy" /></div></div></div><figcaption><h3>See your money at a glance</h3><p>Cash in the bank and what needs doing.</p></figcaption></figure>
            <figure><div className="iphone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack"><img className="tab" src="/img/phone-transactions-600.webp" alt="App transactions screen" width="600" height="1301" loading="lazy" /></div></div></div><figcaption><h3>Approve with a tap</h3><p>Each line comes with a suggested category.</p></figcaption></figure>
            <figure><div className="iphone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack"><img className="soft" src="/img/phone-vat-600.webp" alt="App VAT screen" width="600" height="1301" loading="lazy" /></div></div></div><figcaption><h3>Know your VAT</h3><p>Every quarter, with the date it is due.</p></figcaption></figure>
            <figure><div className="iphone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack"><img className="soft" src="/img/phone-reports-600.webp" alt="App reports screen" width="600" height="1301" loading="lazy" /></div></div></div><figcaption><h3>Reports anywhere</h3><p>Profit and loss from your books.</p></figcaption></figure>
          </div>
          <div className="install">
            <div>
              <h3>Get the kownt.ai app <span className="soon-tag soon-only">Coming soon</span></h3>
              <p className="soon-only">The apps are with Apple and Google for review. Leave your email and we will tell you the day they go live.</p>
              <p className="live-only">Free with your kownt.ai plan. Sign in with the same account you use on the web.</p>
              <div className="badges" data-badges="">
                <a className="badge as" href="#" data-store-link="ios" aria-label="Download on the App Store"><img src="/img/badge-app-store.svg" alt="Download on the App Store" width="120" height="40" /></a>
                <a className="badge gp" href="#" data-store-link="android" aria-label="Get it on Google Play"><img src="/img/badge-google-play.png" alt="Get it on Google Play" width="646" height="250" /></a>
              </div>
              <form className="notify soon-only" id="notify" noValidate><label className="sr" htmlFor="notifyIn">Your email address</label><input id="notifyIn" type="email" placeholder="you@yourbusiness.co.uk" autoComplete="email" /><button className="btn btn-light" type="submit">Tell me</button></form>
              <p className="notify-msg soon-only" id="notifyMsg" role="status"></p>
            </div>
            <div className="qr" id="qr"><div className="code" id="qrCode" aria-hidden="true"></div><div><b>Scan with your phone</b><small className="soon-only">Opens the app page. It will take you to the right store.</small><small className="live-only">Opens the right store for your phone.</small></div></div>
          </div>
        </div>
      </section>
  );
}
