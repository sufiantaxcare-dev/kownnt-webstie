import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = pageMetadata({
  title: 'Pricing',
  description: `kownt.ai is ${prices.perBusiness} + VAT a month for each business, with every feature included and a ${site.pricing.trialDays}-day free trial - no card needed.`,
  path: '/pricing',
});

const { pricing } = site;

const INCLUDED = [
  'Bank feeds and reconciling',
  'Invoices, quotes and payment reminders',
  'Receipts read by AI',
  'VAT returns filed with HMRC (Making Tax Digital)',
  'Payroll',
  'Reports and a management pack',
  'Your AI accountant, in plain English',
  'Your accountant alongside you, free',
];

const FAQ = [
  {
    q: 'Is VAT included?',
    a: `No - VAT at ${pricing.vatPercent}% is added, so one business pays ${prices.withVat} a month in all. Your invoices show the VAT, and a VAT-registered business can usually claim it back.`,
  },
  {
    q: 'Do I need a card for the free trial?',
    a: `No. Start your ${pricing.trialDays}-day trial with just your email. We remind you a week before it ends, and the day before. Subscribe any time during the trial and you keep the days you have left.`,
  },
  {
    q: 'What happens if my trial ends and I don’t subscribe?',
    a: 'Nothing is deleted. You can still sign in and see all your records - you just can’t make changes until you subscribe.',
  },
  {
    q: 'I have more than one business.',
    a: `Each business is ${prices.perBusiness} + VAT a month, all on one bill. Add or remove a business at any time and your bill follows, to the day.`,
  },
  {
    q: 'My accountant uses kownt.ai.',
    a: `Then they may pay for you. Accountants choose, for each client, whether they pay (at their partner price) or the client does. If your accountant stops paying, you get ${pricing.handoverDays} days and an email before anything changes.`,
  },
  {
    q: 'Can I cancel?',
    a: 'Yes, any time, from Billing. You keep everything until the end of the month you’ve paid for.',
  },
];

export default function PricingPage() {
  return (
    <>
      <JsonLd data={breadcrumbs('Pricing', '/pricing')} />
      <section className="k-section k-page-hero" aria-labelledby="pricing-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container k-section-head k-section-head-center">
          <h1 id="pricing-title">One simple price. Every feature.</h1>
          <p>No tiers to compare and nothing held back. Try it free for {pricing.trialDays} days - no card needed.</p>
        </div>

        <div className="k-container k-price-grid">
          <article className="k-price-card k-price-card-main">
            <h2>For your business</h2>
            <p className="k-price">
              <span className="k-price-amount">{prices.perBusiness}</span>
              <span className="k-price-per">+ VAT a month, per business</span>
            </p>
            <p className="k-price-note">
              {prices.withVat} a month with VAT. Start with a {pricing.trialDays}-day free trial, or buy straight away.
            </p>
            <a className="k-btn k-btn-primary k-btn-lg k-price-cta" href={site.getStartedUrl}>
              Start your free trial
            </a>
            <p className="k-price-small">No card needed · Cancel any time</p>
          </article>

          <article className="k-price-card">
            <h2>For accountants</h2>
            <p className="k-price">
              <span className="k-price-amount">Free</span>
              <span className="k-price-per">for your firm</span>
            </p>
            <p className="k-price-note">
              Pay for a client yourself at {prices.perClient} + VAT a month ({pricing.partnerDiscountPercent}% off), or let the client pay. You choose, client by client.
            </p>
            <a className="k-btn k-btn-ghost k-btn-lg k-price-cta" href="/accountants">
              How it works for accountants
            </a>
            <p className="k-price-small">One bill for every client you pay for</p>
          </article>
        </div>
      </section>

      <section className="k-section k-section-sunken" aria-labelledby="included-title">
        <div className="k-container">
          <div className="k-section-head k-section-head-center">
            <h2 id="included-title">Everything included</h2>
            <p>The same kownt.ai for everyone - no add-ons, no feature tiers.</p>
          </div>
          <ul className="k-included">
            {INCLUDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="k-section" aria-labelledby="pricing-faq-title">
        <div className="k-container k-price-faq">
          <h2 id="pricing-faq-title">Questions about price</h2>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
          <p className="k-price-small">
            Something else? Email <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
