// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.

export function Faq(): React.JSX.Element {
  return (
    <section className="sec faq" id="faq" aria-labelledby="h-faq" style={{ paddingTop: "0" } as React.CSSProperties}>
        <div className="wrap">
          <div className="sec-head" style={{ alignSelf: "start" } as React.CSSProperties}>
            <span className="eyebrow" data-rv="">FAQ</span>
            <h2 className="h1 split" id="h-faq" data-split="">Questions, answered.</h2>
            <div className="ftools" data-rv="">
              <div className="fsearch"><svg className="ico" aria-hidden="true"><use href="#i-search" /></svg><input type="search" id="faqQ" placeholder="Search questions" aria-label="Search questions" autoComplete="off" /><button type="button" id="faqClear" aria-label="Clear search" hidden>×</button></div>
              <div className="ftopics" id="faqTopics" role="group" aria-label="Show questions about"><button type="button" data-t="all" aria-pressed="true">All</button><button type="button" data-t="books" aria-pressed="false">Your books</button><button type="button" data-t="security" aria-pressed="false">Security</button><button type="button" data-t="app" aria-pressed="false">App and accountant</button><button type="button" data-t="billing" aria-pressed="false">Billing</button></div>
              <span className="fcount" id="faqCount" aria-live="polite"></span>
              <div className="fask"><span className="ci"><svg className="ico"><use href="#i-spark" /></svg></span><b>Still have a question?</b><p>Our team of accountants is happy to help.</p><a className="btn btn-ghost" href="#start">Talk to our team</a></div>
            </div>
          </div>
          <div><div id="faqList"></div><div className="fnone" id="faqNone" hidden><b>No questions match that.</b>Try another word, or talk to our team of accountants.</div></div>
        </div>
      </section>
  );
}
