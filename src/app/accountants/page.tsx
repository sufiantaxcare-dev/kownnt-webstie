import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { Icon, type IconName } from '@/components/icons';
import { linkable } from '@/content/pages';

export const metadata: Metadata = pageMetadata({
  title: 'For accountants and bookkeepers',
  description: `A free kownt.ai account for your practice. Pay for a client at ${prices.perClient} + VAT a month (${site.pricing.partnerDiscountPercent}% off), or let them pay - you choose, client by client.`,
  path: '/accountants',
});

const { pricing } = site;

const STEPS = [
  { title: 'Create your firm’s account', body: 'Free, in two minutes. Choose “I’m an accountant or bookkeeper” when you sign up.' },
  { title: 'Bring your clients', body: 'Add a client’s business yourself, send them your join link, or ask a client who already uses kownt.ai to connect.' },
  { title: 'Choose who pays', body: 'For each client: “We pay” puts them on your one monthly bill at your partner price; “Client pays” and they subscribe themselves.' },
];

/** The four smaller cards in "Built for practices". The discount and "made by an accounting firm" have their own big cards. */
const POINTS: Array<{ title: string; body: string; icon: IconName }> = [
  { icon: 'invoice', title: 'One bill for your firm', body: 'Every client you pay for on one monthly invoice, with the VAT shown. Add or remove a client and the bill follows, to the day.' },
  { icon: 'swap', title: 'Change your mind any time', body: `Move a client’s bill to them, or take it back. If you stop paying, the client gets ${pricing.handoverDays} days and an email - nothing is ever deleted.` },
  { icon: 'link', title: 'Your join link', body: 'One link for your website or email. A new client signs up through it and their business joins your firm straight away.' },
  { icon: 'users', title: 'Every client in one place', body: 'Books, deadlines and approvals for all your clients, and your clients can ask kownt.ai the everyday questions.' },
];

export default function AccountantsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs('For accountants', '/accountants')} />
      <section className="k-section k-page-hero" aria-labelledby="accountants-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container k-section-head k-section-head-center">
          <h1 id="accountants-title">kownt.ai for accountants and bookkeepers</h1>
          <p>
            A free account for your practice. You choose, client by client, whether you pay - at {prices.perClient} + VAT a month - or the client does.
          </p>
          <div className="k-page-actions">
            <a className="k-btn k-btn-primary k-btn-lg" href={site.practiceSignUpUrl}>
              Create your firm’s free account
            </a>
            <a className="k-btn k-btn-ghost k-btn-lg" href={`mailto:${site.email}?subject=kownt.ai%20for%20my%20practice`}>
              Talk to us
            </a>
          </div>
        </div>
      </section>

      <section className="k-section k-section-sunken" aria-labelledby="accountants-how-title">
        <div className="k-container">
          <div className="k-section-head k-section-head-center">
            <h2 id="accountants-how-title">How it works</h2>
          </div>
          <ol className="k-page-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="k-page-step-n" aria-hidden>
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="k-section" aria-labelledby="accountants-why-title">
        <div className="k-container">
          <div className="k-section-head k-section-head-center" data-reveal>
            <p className="k-eyebrow">Why practices choose kownt.ai</p>
            <h2 id="accountants-why-title">Built for practices</h2>
            <p>Less chasing, one bill, and every client’s books in one place.</p>
          </div>
          <ul className="k-pb">
            <li className="k-pb-hero" data-reveal>
              <p className="k-pb-tag">{pricing.partnerDiscountPercent}% partner discount</p>
              <p className="k-pb-price">
                <span className="k-pb-was">
                  <span className="k-sr">Instead of </span>
                  {prices.perBusiness}
                </span>
                <strong>{prices.perClient}</strong>
              </p>
              <p className="k-pb-unit">+ VAT a month for each client you pay for</p>
              <p className="k-pb-text">Clients who pay for themselves cost you nothing. You choose, client by client.</p>
              <a className="k-btn k-btn-white" href={site.practiceSignUpUrl}>
                Create your firm’s free account <span aria-hidden>→</span>
              </a>
            </li>
            {POINTS.map((p, i) => (
              <li key={p.title} className="k-pb-card" data-reveal style={{ '--d': i + 1 } as React.CSSProperties}>
                <span className="k-feature-icon">
                  <Icon name={p.icon} />
                </span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
            <li className="k-pb-wide" data-reveal>
              <img src="/images/pages/about-accountant.webp" alt="An accountant going through a client’s figures with her at a table" width={1200} height={900} loading="lazy" decoding="async" />
              <div>
                <p className="k-pb-tag">Made by an accounting firm</p>
                <h3>Built by {site.owner.tradingName}.</h3>
                <p>Our own accountants shaped how kownt.ai keeps the books, so it keeps them the way you expect them to be kept.</p>
                {linkable(['/about']).length > 0 ? (
                  <a className="k-more" href="/about">
                    About us <span aria-hidden>→</span>
                  </a>
                ) : null}
              </div>
            </li>
          </ul>
          <p className="k-price-small k-page-center">
            See all prices on the <a href="/pricing">pricing page</a>.
          </p>
        </div>
      </section>
    </>
  );
}
