// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Security(): React.JSX.Element {
  return (
    <section className="sec sec-mist has-deco" id="security" aria-labelledby="h-sec">
        <div className="deco" aria-hidden="true"><svg className="m-lock" viewBox="0 0 200 240"><path className="shackle" d="M52 104 V70 A48 48 0 0 1 148 70 V104" /><rect x="24" y="104" width="152" height="124" rx="26" /><circle cx="100" cy="154" r="14" /><path d="M100 168 V194" className="bold" /><rect x="40" y="120" width="120" height="92" rx="16" className="dash" /></svg></div>
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow" data-rv="">Security</span>
            <h2 className="h1 split" id="h-sec" data-split="">Your books are safe. <span className="mute">Here is how.</span></h2>
          </div>
          <div className="facts">
            <div className="fact" data-rv=""><svg className="ico"><use href="#i-lock" /></svg><h3>Encrypted</h3><p>Your data is encrypted while it travels and while it is stored.</p>
              <div className="fx fx-enc" id="fxEnc" data-state="plain"><div className="fx-row"><span className="fx-lab">What you see</span><svg className="ico si fx-lk"><use href="#i-lock" /></svg></div><code className="fx-val">Supplier Bill Run −£120.00</code><button type="button" className="fx-btn">Show what is stored</button></div></div>
            <div className="fact" data-rv="" style={{ "--d": ".08s" } as React.CSSProperties}><svg className="ico"><use href="#i-bank" /></svg><h3>Read-only bank access</h3><p>Bank feeds use Open Banking. kownt.ai can read lines but never move money.</p>
              <div className="fx fx-bank" id="fxBank" data-tried="false"><ul><li className="ok"><span className="fx-i"><svg className="ico si"><use href="#i-check" /></svg></span>See transactions</li><li className="ok"><span className="fx-i"><svg className="ico si"><use href="#i-check" /></svg></span>See balances</li><li className="no"><span className="fx-i"><svg className="ico si" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17" /></svg></span>Move money<button type="button" className="fx-try">Try it</button></li></ul><p className="fx-msg" role="status">Blocked. kownt.ai only has read-only access.</p></div></div>
            <div className="fact" data-rv="" style={{ "--d": ".16s" } as React.CSSProperties}><svg className="ico"><use href="#i-key" /></svg><h3>Two-step sign in</h3><p>Add a code from your phone so only you can get in.</p>
              <div className="fx fx-otp" id="fxOtp" data-state="out"><div className="otp" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><div className="fx-row"><span className="fx-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle className="tr" cx="18" cy="18" r="15" /><circle className="rg" cx="18" cy="18" r="15" pathLength="100" /></svg></span><span><b className="fx-left num">30s</b> until the code changes</span></div><button type="button" className="fx-btn">Send me a code</button><p className="fx-ok" role="status">Signed in</p></div></div>
            <div className="fact" data-rv="" style={{ "--d": ".24s" } as React.CSSProperties}><svg className="ico"><use href="#i-history" /></svg><h3>Every change recorded</h3><p>A full audit trail shows who changed what and when, and flags any edit.</p>
              <div className="fx fx-audit" id="fxAudit" data-edit="false"><ul><li><time>10:44</time><span>Marked resolved · Jordan</span></li><li><time>10:42</time><span>Category changed · accountant</span></li><li><time>09:15</time><span>Bank line added · bank feed</span></li></ul><button type="button" className="fx-btn">Edit an old entry</button></div></div>
          </div>
        </div>
      </section>
  );
}
