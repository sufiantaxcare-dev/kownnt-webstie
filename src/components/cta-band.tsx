import { prices, site } from '@/content/site';

/** "Ready to make accounting easier?" - the closing band on the live marketing pages. */
export function CtaBand(): React.JSX.Element {
  return (
    <section className="k-section k-cta-section" aria-labelledby="cta-title">
      <div className="k-container">
        <div className="k-cta" data-reveal>
          <h2 id="cta-title">Ready to make accounting easier?</h2>
          <p>Let kownt.ai take the repetitive work off your hands, so you can focus on growing your business.</p>
          <div className="k-actions k-actions-center">
            <a className="k-btn k-btn-white k-btn-lg" href={site.getStartedUrl}>
              Get started
            </a>
            <a className="k-btn k-btn-ghost k-btn-lg" href={site.demoUrl}>
              Book a demo
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The closing panel on the new template pages (docs/UI_UX_IMPROVEMENT_PLAN.md, A4):
 * words, buttons and what happens next on the left, a business owner on the right.
 */
export function CtaPanel({
  title = 'Spend less time on your books.',
  text = 'Connect your bank, snap your receipts and let kownt.ai do the sorting. You stay in charge of every number.',
}: {
  title?: string;
  text?: string;
}): React.JSX.Element {
  const facts = [`${site.pricing.trialDays}-day free trial`, `${prices.perBusiness} + VAT a month`, 'Cancel any time'];
  return (
    <section className="k-section k-ctap-section" aria-labelledby="cta-title">
      <div className="k-container">
        <div className="k-ctap" data-reveal>
          <div className="k-ctap-copy">
            <p className="k-eyebrow">Try kownt.ai</p>
            <h2 id="cta-title">{title}</h2>
            <p className="k-ctap-text">{text}</p>
            <div className="k-actions">
              <a className="k-btn k-btn-white k-btn-lg" href={site.getStartedUrl}>
                Start your free trial <span aria-hidden>→</span>
              </a>
              <a className="k-btn k-btn-ghost k-btn-lg" href={site.demoUrl}>
                Book a demo
              </a>
            </div>
            <ul className="k-ctap-facts">
              {facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="k-ctap-photo">
            <img
              src="/images/pages/cta-owner.webp"
              alt="A business owner at his laptop with a coffee in a café"
              width={960}
              height={1000}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
