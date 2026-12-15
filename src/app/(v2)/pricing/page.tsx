import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { CheckList, CloseBand, PageHero, Section, SectionHead, delay } from '@/components/v2/page/parts';
import { PlanCards } from '@/components/v2/blocks/plan-cards';
import { FaqExplorer, type FaqExplorerItem } from '@/components/v2/blocks/faq-explorer';
import { FirmCalc, PriceCalc } from '@/components/v2/pricing/tools';
import { trialSteps } from '@/lib/price-calc';

export const metadata: Metadata = pageMetadata({
  title: 'Pricing',
  description: `kownt.ai is ${prices.perBusiness} + VAT a month for each business, with every feature included and a ${site.pricing.trialDays}-day free trial - no card needed.`,
  path: '/pricing',
});

const { pricing } = site;
/** Only the numbers the price tools need go to the browser. */
const calc = { perBusinessPence: pricing.perBusinessPence, vatPercent: pricing.vatPercent, partnerDiscountPercent: pricing.partnerDiscountPercent, trialDays: pricing.trialDays };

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

const FAQ: FaqExplorerItem[] = [
  {
    q: 'Is VAT included?',
    a: `No - VAT at ${pricing.vatPercent}% is added, so one business pays ${prices.withVat} a month in all. Your invoices show the VAT, and a VAT-registered business can usually claim it back.`,
    topic: 'price',
  },
  {
    q: 'Do I need a card for the free trial?',
    a: `No. Start your ${pricing.trialDays}-day trial with just your email. We remind you a week before it ends, and the day before. Subscribe any time during the trial and you keep the days you have left.`,
    topic: 'trial',
  },
  {
    q: 'What happens if my trial ends and I don’t subscribe?',
    a: 'Nothing is deleted. You can still sign in and see all your records - you just can’t make changes until you subscribe.',
    topic: 'trial',
  },
  {
    q: 'I have more than one business.',
    a: `Each business is ${prices.perBusiness} + VAT a month, all on one bill. Add or remove a business at any time and your bill follows, to the day.`,
    topic: 'price',
    link: { href: '#calc-title', label: 'Work out your price' },
  },
  {
    q: 'My accountant uses kownt.ai.',
    a: `Then they may pay for you. Accountants choose, for each client, whether they pay (at their partner price) or the client does. If your accountant stops paying, you get ${pricing.handoverDays} days and an email before anything changes.`,
    topic: 'accountants',
    link: { href: '/accountants', label: 'How it works for accountants' },
  },
  {
    q: 'Can I cancel?',
    a: 'Yes, any time, from Billing. You keep everything until the end of the month you’ve paid for.',
    topic: 'price',
  },
];

export default function PricingPage() {
  return (
    <>
      <JsonLd data={breadcrumbs('Pricing', '/pricing')} />
      <PageHero
        trail={[{ name: 'Pricing', path: '/pricing' }]}
        eyebrow="Pricing"
        title="One simple price."
        highlight="Every feature."
        lede={<p>No tiers to compare and nothing held back. Try it free for {pricing.trialDays} days - no card needed.</p>}
        actions={null}
        motif={['receipt', 'coins']}
      />

      <PlanCards id="plans" title={null} />

      <Section labelledBy="calc-title" tone="mist" motif={['coins']}>
        <SectionHead id="calc-title" eyebrow="Work out your price" title="What you would pay." lede="Move the numbers. The prices are the real ones, before you sign up." center />
        <div className="pp-tools" data-rv="">
          <PriceCalc pricing={calc} />
          <FirmCalc pricing={calc} />
        </div>
      </Section>

      <Section labelledBy="included-title">
        <SectionHead id="included-title" eyebrow="No add-ons" title="Everything included" lede="The same kownt.ai for everyone - no add-ons, no feature tiers." center />
        <div className="pg-panel pp-included" data-rv="">
          <CheckList items={INCLUDED} cols={2} />
        </div>
      </Section>

      <Section labelledBy="trial-title" tone="mist" motif={['calendar']}>
        <SectionHead id="trial-title" eyebrow={`${pricing.trialDays}-day free trial`} title="How the free trial works." lede="No card to start, two reminders before it ends, and nothing deleted if you don’t stay." center />
        <p className="pp-trial-big" data-rv="">
          <b className="num" data-count={String(pricing.trialDays)}>
            {pricing.trialDays}
          </b>
          <span>days free, to try every feature</span>
        </p>
        <ol className="pp-trial" data-rv="">
          {trialSteps(pricing.trialDays).map((t, i) => (
            <li key={t.day} style={delay(i)}>
              <span className="pp-day num" data-day={t.day}>
                Day {t.day}
              </span>
              <h3>{t.title}</h3>
              <p>{t.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <FaqExplorer
        id="pricing-faq"
        items={FAQ}
        title="Questions about price"
        eyebrow="FAQ"
        topics={[
          { id: 'price', label: 'Price and billing' },
          { id: 'trial', label: 'Free trial' },
          { id: 'accountants', label: 'Accountants' },
        ]}
      />

      <CloseBand />
    </>
  );
}
