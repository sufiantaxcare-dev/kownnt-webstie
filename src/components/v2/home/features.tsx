// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Features(): React.JSX.Element {
  return (
    <section className="sec" id="features" aria-label="Features">
        <div className="wrap rows">
          <div className="frow">
            <div className="fart" data-wipe=""><svg aria-hidden="true" className="shape m-receipt s-receipt" viewBox="0 0 120 164"><path className="paper" d="M10 6 H110 V146 L100 154 L90 146 L80 154 L70 146 L60 154 L50 146 L40 154 L30 146 L20 154 L10 146 Z" /><path d="M28 26 H92" /><path d="M24 50 H66 M82 50 H96 M24 66 H58 M82 66 H96 M24 82 H70 M82 82 H96" /><path className="dash" d="M24 100 H96" /><path className="bold" d="M24 118 H54 M74 118 H96" /></svg>
              <div className="snap" id="snap" data-step="1" data-auto="on">
                <div className="iphone cam-phone"><div className="scr"><div className="sb"><span>9:41</span><span className="bat"><i></i></span></div><div className="stack cam">
                  <img src="/img/phone-scan-600.webp" alt="kownt.ai phone app scanning a paper receipt, with the receipt lined up inside the frame" width="600" height="1266" loading="lazy" />
                  <i className="scanline" aria-hidden="true"></i>
                </div></div></div>
                <div className="snap-read" aria-label="What kownt.ai read from the receipt">
                  <div className="sr-h"><span className="ci blue"><svg className="ico"><use href="#i-spark" /></svg></span>Read by kownt.ai</div>
                  <dl>
                    <div><dt>Supplier</dt><dd>Harbour View Cafe Ltd</dd></div>
                    <div><dt>Date</dt><dd>24 Oct 2026</dd></div>
                    <div><dt>Total</dt><dd className="num">£23.00</dd></div>
                    <div><dt>VAT 20%</dt><dd className="num">£3.83</dd></div>
                    <div><dt>Category</dt><dd>Subsistence</dd></div>
                  </dl>
                </div>
                <div className="snap-bank">
                  <span className="ci"><svg className="ico"><use href="#i-bank" /></svg></span>
                  <span className="sb-t"><b>Harbour View Cafe Ltd</b><small>24 Oct 2026 · Cash</small></span>
                  <span className="amt num">−£23.00</span>
                  <span className="matched"><svg className="ico"><use href="#i-check" /></svg>Matched</span>
                </div>
                <div className="snap-steps" role="group" aria-label="Receipt demo steps">
                  <button type="button" data-step="1" aria-pressed="true"><i>1</i>Snap</button>
                  <button type="button" data-step="2" aria-pressed="false"><i>2</i>Read</button>
                  <button type="button" data-step="3" aria-pressed="false"><i>3</i>Match</button>
                  <button type="button" className="snap-replay" aria-label="Play the receipt demo again"><svg className="ico"><use href="#i-arrow" /></svg></button>
                </div>
              </div>
            </div>
            <div className="fcopy">
              <span className="eyebrow" data-rv="">Receipts</span>
              <h2 className="h1 split" data-split="">Snap a receipt. <span className="mute">It finds its own bank line.</span></h2>
              <p className="lead" data-rv="">Take a photo with the app or forward the email. kownt.ai reads the supplier, date and VAT, then matches it to the payment.</p>
              <ul data-rv="">
                <li><svg className="ico"><use href="#i-check" /></svg>Reads the supplier, amount and VAT for you</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Warns you before a duplicate gets in</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Keeps the image with the entry, ready if HMRC asks</li>
              </ul>
            </div>
          </div>

          <div className="frow flip">
            <div className="fart" style={{ aspectRatio: "auto", minHeight: "520px", padding: "40px 0" } as React.CSSProperties} data-rv=""><svg aria-hidden="true" className="shape m-chart s-chart" viewBox="0 0 220 150"><path className="axis" d="M14 8 V136 H212" /><rect x="30" y="92" width="22" height="44" rx="5" /><rect x="66" y="74" width="22" height="62" rx="5" /><rect x="102" y="84" width="22" height="52" rx="5" /><rect x="138" y="52" width="22" height="84" rx="5" /><rect x="174" y="30" width="22" height="106" rx="5" /><path className="trend" d="M41 80 L77 62 L113 70 L149 40 L185 18" /><circle cx="185" cy="18" r="5" className="pt" /></svg>
              <div className="ask" id="ask">
                <div className="ask-top"><span className="ci"><svg className="ico"><use href="#i-spark" /></svg></span>Ask kownt.ai<small>Sample books</small></div>
                <div className="ask-body" id="askBody" aria-live="polite"><div className="ask-hello" id="askEmpty"><span className="ci"><svg className="ico"><use href="#i-spark" /></svg></span><p>Hi Jordan. Ask me anything about Riverside Joinery’s books: your VAT, your spending or your profit.</p></div></div>
                <div className="ask-sugg" id="askSugg"></div>
                <form className="ask-form" id="askForm"><label className="sr" htmlFor="askIn">Ask a question about the sample books</label><input id="askIn" autoComplete="off" placeholder="Ask about your books…" /><button type="submit" aria-label="Ask"><svg className="ico"><use href="#i-send" /></svg></button></form>
              </div>
            </div>
            <div className="fcopy">
              <span className="eyebrow" data-rv="">Ask your books</span>
              <h2 className="h1 split" data-split="">Ask a question. <span className="mute">Get a straight answer.</span></h2>
              <p className="lead" data-rv="">No reports to dig through. Ask in plain English and kownt.ai answers from your own books, with the figures behind it.</p>
              <ul data-rv="">
                <li><svg className="ico"><use href="#i-check" /></svg>“How much VAT do I owe?”</li>
                <li><svg className="ico"><use href="#i-check" /></svg>“What did I spend on materials?”</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Shows its working, so you can check it</li>
              </ul>
            </div>
          </div>

          <div className="frow">
            <div className="fart photo" data-wipe=""><svg className="shape m-tick s-tick" aria-hidden="true" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" className="dash" /><circle cx="60" cy="60" r="42" /><path d="M40 61 L54 75 L82 46" className="bold" /></svg>
              <img className="bg" src="/img/accountant.webp" alt="An accountant and a business owner going through the books together" width="1200" height="900" loading="lazy" />
              <div className="share" id="share" data-role="owner" data-st="0">
                <div className="sh-top">
                  <div className="sh-tabs" role="group" aria-label="See this entry as"><button type="button" data-role="owner" aria-pressed="true">You</button><button type="button" data-role="acct" aria-pressed="false">Your accountant</button></div>
                  <small className="who" aria-live="polite">Signed in as Jordan, the owner</small>
                  <div className="pres" data-s="3"><span className="av">A<i></i></span><span className="pt">Your accountant is here</span></div>
                  <button type="button" className="sh-replay" id="shReplay" aria-label="Play the conversation again"><svg className="ico"><use href="#i-history" /></svg></button>
                </div>
                <div className="sh-line"><span className="ci red">S</span><span className="sb-t"><b>Supplier Bill Run <span className="res" data-s="9"><svg className="ico"><use href="#i-check" /></svg>Resolved</span></b><small>12 Oct 2026 · Current account</small></span><span className="sh-r"><span className="amt num">−£120.00</span><span className="cat">Needs a category</span></span></div>
                <div className="msgs" aria-live="polite">
                  <span className="dots typing t-o" data-s="1" data-e="1" aria-label="Jordan is typing"><i></i><i></i><i></i></span>
                  <div className="msg o" data-s="2"><b>Jordan</b>Is this materials or sundry?</div>
                  <small className="seen" data-s="3">Seen</small>
                  <span className="dots typing t-a" data-s="4" data-e="4" aria-label="Your accountant is typing"><i></i><i></i><i></i></span>
                  <div className="msg a" data-s="5"><b>Your accountant</b>Sundry expenses. I’ve changed it for you.</div>
                  <div className="msg o me" data-s="9"><b>Jordan</b>Thanks, all sorted</div>
                  <div className="quick" data-s="8" data-e="8"><button type="button" id="shThanks">Thanks, all sorted</button><span>Reply as Jordan</span></div>
                </div>
                <div className="audit" data-s="7"><svg className="ico"><use href="#i-history" /></svg><span>Changed to <b>Sundry Expenses</b> by your accountant · <time>10:42</time></span></div>
                <div className="audit audit2" data-s="9"><svg className="ico"><use href="#i-check" /></svg><span>Marked as resolved by Jordan · <time>10:44</time></span></div>
              </div>
            </div>
            <div className="fcopy">
              <span className="eyebrow" data-rv="">Your accountant</span>
              <h2 className="h1 split" data-split="">Work with your accountant. <span className="mute">In the same books.</span></h2>
              <p className="lead" data-rv="">Invite your accountant at no cost. They see what you see, answer questions where they come up, and year end gets far easier.</p>
              <ul data-rv="" id="acctList">
                <li><svg className="ico"><use href="#i-check" /></svg>Free access for your accountant</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Questions and answers kept with the entry</li>
                <li><svg className="ico"><use href="#i-check" /></svg>Every change recorded, with who and when</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
  );
}
