import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { proof } from '@/content/proof-facts';
import { ComparePage } from '@/components/v2/templates/compare-page';

const PATH = '/compare/xero';

export const metadata: Metadata = pageMetadata({
  title: 'kownt.ai vs Xero: an honest comparison',
  description:
    'kownt.ai and Xero compared for UK small businesses: price, bank feeds, receipts, VAT, Making Tax Digital and AI, with the areas where Xero is stronger.',
  path: PATH,
  draft: true,
});

const TO_CONFIRM = 'To confirm';

export default function VsXeroPage(): React.JSX.Element {
  return (
    <ComparePage
      draftChecks={[
        'Every Xero fact and price checked on xero.com/uk on the day, and the "last checked" date set to that day. Xero’s UK prices rose on 1 September 2026, and cached pages disagree.',
        'Fill in each "To confirm" cell (Xero AI assistant, kownt.ai payroll).',
        'Confirm the switching steps match what kownt.ai can import today (contacts, opening balances).',
        'Choose-if wording checked by an accountant: the "Choose kownt.ai if… / Choose Xero if…" cards reuse this page’s own summary and "where Xero is stronger" points.',
        'The owner approves the page before it is published.',
      ]}
      hero={{
        trail: [{ name: 'kownt.ai vs Xero', path: PATH }],
        eyebrow: 'Compare',
        title: 'kownt.ai vs Xero.',
        highlight: 'An honest look.',
        lede: (
          <p>
            Xero is a big, well-established accounting platform. kownt.ai is newer, simpler and built around an AI that
            does the routine bookkeeping for you. Here is how they compare, including where Xero is the better choice.
          </p>
        ),
        motif: ['columns'],
      }}
      proof={proof(['price', 'trial', 'approve', 'firm']).map((f) => ({ icon: f.icon, title: f.label, note: f.value }))}
      them="Xero"
      lastChecked="2026-12-08"
      summary={{
        us: {
          bestFor: 'sole traders, landlords and small companies who want the books done for them.',
          points: [
            `One plan with everything, ${prices.perBusiness} + VAT a month`,
            'AI sorts every bank line for you to approve',
            'Ask questions about your business in plain English',
            'Built by a UK accounting firm',
          ],
        },
        them: {
          bestFor: 'growing businesses that need a big app marketplace, payroll or several currencies.',
          points: ['Several plans, priced by what you need', 'Over a thousand connected apps', 'Long track record and many accountants know it'],
        },
      }}
      table={[
        {
          group: 'Price',
          rows: [
            { feature: 'Monthly price', us: `${prices.perBusiness}, everything included`, them: 'From about £16 (Ignite) to £65 (Ultimate). To confirm' },
            { feature: 'Free trial', us: `${site.pricing.trialDays} days`, them: '30 days' },
          ],
        },
        {
          group: 'Everyday bookkeeping',
          rows: [
            { feature: 'Open Banking bank feeds', us: true, them: true },
            { feature: 'AI suggests a category for every line', us: true, them: 'Suggestions from past choices' },
            { feature: 'Receipt scanning', us: true, them: true },
            { feature: 'Ask questions in plain English', us: true, them: TO_CONFIRM },
            { feature: 'Phone app (iPhone and Android)', us: true, them: true },
          ],
        },
        {
          group: 'Sales and tax',
          rows: [
            { feature: 'Invoices and quotes', us: true, them: true },
            { feature: 'VAT returns', us: 'Prepare. Filing to HMRC coming soon', them: 'Prepare and file' },
            { feature: 'Making Tax Digital for Income Tax', us: 'Not yet', them: true },
            { feature: 'Payroll', us: TO_CONFIRM, them: 'On some plans' },
            { feature: 'Several currencies', us: false, them: 'Higher plans' },
          ],
        },
        {
          group: 'Working with an accountant',
          rows: [
            { feature: 'Invite your accountant', us: true, them: true },
            { feature: 'Practice tools for accountants', us: `Free, with ${site.pricing.partnerDiscountPercent}% off client plans`, them: 'Xero partner programme' },
          ],
        },
      ]}
      theyWin={[
        { title: 'Connected apps', body: 'Xero connects with over a thousand other apps. If you rely on a specialist tool, Xero is more likely to link to it.' },
        { title: 'Making Tax Digital for Income Tax', body: 'Xero can already send quarterly updates to HMRC. kownt.ai keeps the digital records but cannot send them yet.' },
        { title: 'Bigger businesses', body: 'Payroll for larger teams, projects and several currencies make Xero a better fit as you grow past a small team.' },
      ]}
      switchSteps={[
        { title: 'Export from Xero', body: 'Download your chart of accounts, contacts and a trial balance at your switch date.' },
        { title: 'Import into kownt.ai', body: 'Bring in your opening balances and contacts, then connect your bank.' },
        { title: 'Run both for a month', body: 'Keep Xero until your first month in kownt.ai matches, then cancel.' },
      ]}
      sources={[
        { label: 'Xero UK: pricing plans', url: 'https://www.xero.com/uk/pricing-plans/' },
        { label: 'Xero UK: Making Tax Digital', url: 'https://www.xero.com/uk/accounting-software/making-tax-digital/' },
        { label: 'kownt.ai: pricing', url: `${site.url}/pricing` },
      ]}
      faq={[
        {
          q: 'Is kownt.ai cheaper than Xero?',
          a: `kownt.ai has one plan at ${prices.perBusiness} + VAT a month with every feature. Xero has several plans; the cheapest has limits, and the plans with everything cost more. Check both pricing pages for today’s prices.`,
        },
        {
          q: 'Can I move my books from Xero to kownt.ai?',
          a: 'Yes. Export your accounts, contacts and a trial balance from Xero, then import them into kownt.ai. Our switching guide walks you through it.',
        },
        {
          q: 'Will my accountant be able to use kownt.ai?',
          a: 'Yes. Invite them from the Team page. Accountants also get a free practice account to see all their clients.',
        },
        {
          q: 'Should I stay on Xero?',
          a: 'If you depend on apps that connect to Xero, need payroll for a larger team or several currencies, or must send Making Tax Digital for Income Tax updates today, Xero may suit you better.',
        },
      ]}
    />
  );
}
