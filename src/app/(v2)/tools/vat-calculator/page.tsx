import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { VAT_RATES } from '@/lib/vat';
import { VatCalculator } from '@/components/v2/content/vat-calculator';
import { MtdToolPage } from '@/components/v2/templates/mtd-tool-page';

/*
 * VAT calculator (docs/MARKETING_PAGES_PLAN.md, free tools). Uses the MTD checker's page template: the tool in the
 * hero, then next steps, how it works, "an estimate, not advice", related, FAQ, close.
 * A draft until a qualified accountant has checked src/lib/vat.ts and the wording below.
 */

const PATH = '/tools/vat-calculator';

export const metadata: Metadata = pageMetadata({
  title: 'VAT calculator: add or take off VAT at 20%, 5% or 0%',
  description: 'Free UK VAT calculator. Add VAT to a price, or take it off a price that already includes it, at 20%, 5% or 0%. Answers to the penny as you type.',
  path: PATH,
  draft: true,
});

export default function VatCalculatorPage(): React.JSX.Element {
  return (
    <MtdToolPage
      draftChecks={[
        'A qualified accountant checks src/lib/vat.ts, the worked examples in tests/site/vat.test.mjs and the wording on this page.',
        'Then put their name in "Checked by" and make the page live.',
      ]}
      trail={[{ name: 'VAT calculator', path: PATH }]}
      eyebrow="Free tool"
      title="VAT calculator"
      lede={<p>Add VAT to a price, or take it off a price that already includes it. Pick 20%, 5% or 0% and the answer shows to the penny as you type.</p>}
      tool={<VatCalculator />}
      motif={['receipt', 'vatboxes']}
      basis={{
        taxYear: 'UK VAT rates in force now: 20% standard, 5% reduced and 0% zero rate',
        rules: 'Here is how the figures are worked out, what the calculator leaves out and where the rates come from.',
        steps: [
          'Adding VAT: the VAT is the rate times the price without VAT.',
          'Taking VAT off: the VAT is the price including VAT times the rate, divided by 100 plus the rate (a sixth at 20%, a twenty-first at 5%).',
          'The VAT is rounded to the nearest penny, and the price without VAT is the total less the VAT, so the figures always add up.',
        ],
        excludes: ['Which rate applies to what you sell', 'Flat Rate Scheme', 'Exempt supplies', 'Domestic reverse charge'],
        sources: [{ label: 'GOV.UK: VAT rates', url: VAT_RATES[0].source }],
        reviewed: null,
      }}
      how={{
        title: 'How the VAT is worked out.',
        items: [
          { title: 'Adding VAT', body: 'Multiply the price without VAT by the rate. At 20%, £100 has £20 VAT, making £120.' },
          { title: 'Taking VAT off', body: 'Divide the price including VAT by 1.2 at 20%, or 1.05 at 5%. £120 is £100 plus £20 VAT.' },
          { title: 'Round to the penny', body: 'The VAT is rounded to the nearest penny, and the rest is the price without VAT.' },
        ],
      }}
      next={[
        {
          icon: 'i-history',
          title: 'Know your VAT deadlines',
          body: 'Your VAT return and payment are usually due one calendar month and seven days after the end of each quarter.',
          link: { label: 'Check your VAT deadline', hrefs: ['/resources'] },
        },
        {
          icon: 'i-file',
          title: 'Keep VAT records as you go',
          body: 'kownt.ai reads your receipts and invoices and splits out the VAT, so your figures are ready when your return is due.',
          link: { label: 'See how it works', hrefs: ['/features/ai-bookkeeping', '/product'] },
        },
        {
          icon: 'i-bank',
          title: 'Making Tax Digital',
          body: 'VAT-registered businesses keep digital records and send returns through software that works with HMRC.',
          link: { label: 'Check if Making Tax Digital applies to you', hrefs: ['/tools/mtd-checker'] },
        },
      ]}
      related={['/tools/tax-calculator', '/tools/mtd-checker', '/resources', '/features/ai-bookkeeping']}
      faq={[
        {
          q: 'How do I take 20% VAT off a price?',
          a: 'Divide the price by 1.2. £120 divided by 1.2 is £100, so the VAT is £20. Taking 20% off £120 gives £96, which is wrong, because the VAT was added to £100, not £120.',
        },
        {
          q: 'What does each VAT rate cover?',
          a: 'The standard rate of 20% covers most goods and services. The reduced rate of 5% covers things like home energy and children’s car seats. The zero rate covers most food and children’s clothes. GOV.UK lists what each rate covers.',
        },
        {
          q: 'What is the difference between zero-rated and exempt?',
          a: 'Zero-rated goods are still taxable, at 0%, and you record the sales on your VAT return. Exempt goods and services, such as most insurance and postage stamps, are outside VAT altogether.',
        },
        {
          q: 'When do I have to register for VAT?',
          a: 'When your VAT taxable turnover for the last 12 months goes over £90,000, or you expect it to in the next 30 days. You can also register voluntarily below that.',
        },
        {
          q: 'Should I round VAT up or down?',
          a: 'This calculator rounds to the nearest penny. HMRC allows a few ways to round VAT on invoices, so check with your accountant if your software does it differently.',
        },
      ]}
    />
  );
}
