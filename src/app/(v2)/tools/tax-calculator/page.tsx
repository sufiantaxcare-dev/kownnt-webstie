import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { articleMeta, visibleArticles } from '@/content/blog';
import { TAX_YEARS } from '@/lib/tax-estimate';
import { TaxCalculator } from '@/components/v2/content/tax-calculator';
import { MtdToolPage } from '@/components/v2/templates/mtd-tool-page';

/*
 * Sole trader tax calculator (docs/NEW_PAGES_DESIGN.md, section 2). Uses the MTD checker's page template: the tool
 * in the hero, then next steps, how it works, "an estimate, not advice", related, FAQ, close.
 * A draft until a qualified accountant has checked the rates in lib/tax-estimate.ts (every year's checkedBy).
 */

const PATH = '/tools/tax-calculator';

export const metadata: Metadata = pageMetadata({
  title: 'Sole trader tax calculator: Income Tax and National Insurance',
  description:
    'Free sole trader tax calculator for this tax year and the five before it (2021 to 2022 onwards), including Scotland. Enter your turnover and expenses to see your Income Tax, National Insurance and when to pay.',
  path: PATH,
  draft: true,
});

/** The guide is linked only once it can be shown (drafts are never linked from live pages). */
function guide(slug: string): string | null {
  const a = articleMeta(slug);
  return a && visibleArticles().includes(a) ? `/blog/${slug}` : null;
}

/** Every year's sources, each page once. */
const SOURCES = TAX_YEARS.flatMap((y) => y.sources).filter((s, i, all) => all.findIndex((x) => x.url === s.url) === i);
const checked = TAX_YEARS.every((y) => y.checkedBy !== null);

export default function TaxCalculatorPage(): React.JSX.Element {
  return (
    <MtdToolPage
      draftChecks={[
        'A qualified accountant checks every rate in src/lib/tax-estimate.ts against GOV.UK and gov.scot, and the worked examples in tests/site/tax-estimate.test.mjs, then fills in checkedBy for each year.',
        'Then put their name in "Checked by" and make the page live.',
      ]}
      trail={[{ name: 'Sole trader tax calculator', path: PATH }]}
      eyebrow="Free tool"
      title="How much tax will I pay as a sole trader?"
      lede={
        <p>
          Enter your turnover and expenses to see your Income Tax and National Insurance, what to set aside each month, and when it’s due. Works for Scotland too.
        </p>
      }
      tool={<TaxCalculator guideHref={guide('payments-on-account')} />}
      motif={['coins', 'calendar']}
      basis={{
        taxYear: `Income Tax and self-employed National Insurance rates for ${TAX_YEARS[0]!.label} to ${TAX_YEARS[TAX_YEARS.length - 1]!.label}, for England, Wales and Northern Ireland, and for Scotland`,
        rules: 'Here is how the figure is worked out, what it leaves out and where the rates come from.',
        steps: [
          'Profit: your turnover less allowable expenses, or less the £1,000 trading allowance.',
          'Your tax-free personal allowance comes off. It goes down by £1 for every £2 of income over £100,000.',
          'Income Tax is worked out band by band on what is left.',
          'National Insurance on the same profit: Class 4, plus Class 2 for years before 2024 to 2025, when it was still a charge.',
          'Figures are rounded to the nearest pound.',
        ],
        excludes: ['Student loan repayments', 'High Income Child Benefit Charge', 'Pension payments', 'Losses from earlier years', 'Savings and dividends', 'Marriage Allowance', 'Voluntary Class 2 National Insurance'],
        sources: SOURCES,
        reviewed: checked ? TAX_YEARS.map((y) => `${y.label}: ${y.checkedBy!.name}, ${y.checkedBy!.date}`).join('; ') : null,
      }}
      how={{
        title: 'How your estimate is worked out.',
        items: [
          { title: 'Work out your profit', body: 'Your turnover less your allowable expenses, or less the £1,000 trading allowance if that’s more.' },
          { title: 'Take off your allowance', body: 'The first £12,570 is tax-free for most people. Income Tax is charged band by band on the rest.' },
          { title: 'Add National Insurance', body: 'Class 4 National Insurance is 6% of profit between £12,570 and £50,270, and 2% above that.' },
        ],
      }}
      next={[
        {
          icon: 'i-history',
          title: 'File by 31 January',
          body: 'Your 2025 to 2026 return and payment are due by midnight on 31 January 2027.',
          link: { label: 'What to do before 31 January', hrefs: ['/blog/self-assessment-deadline'] },
        },
        {
          icon: 'i-bank',
          title: 'Put the money aside',
          body: 'Moving the monthly figure into a separate account each month means January holds no surprises.',
          link: { label: 'Payments on account explained', hrefs: ['/blog/payments-on-account'] },
        },
        {
          icon: 'i-file',
          title: 'Keep your books up to date',
          body: 'kownt.ai sorts your bank lines and receipts, so your profit is ready when you need it. Filing your return is still up to you or your accountant.',
          link: { label: 'Bookkeeping for sole traders', hrefs: ['/sole-traders', '/product'] },
        },
      ]}
      related={['/blog/payments-on-account', '/blog/self-assessment-deadline', '/tools/mtd-checker', '/sole-traders']}
      faq={[
        {
          q: 'What are allowable expenses?',
          a: 'Costs you have only to run the business, such as stock, materials, travel for work, phone and software. Things you use privately as well need splitting. GOV.UK lists what counts.',
        },
        {
          q: 'What is the trading allowance?',
          a: 'You can take £1,000 off your turnover instead of claiming your actual expenses. It suits people with very low costs. You can’t use both.',
        },
        {
          q: 'Why do I pay more in my first January?',
          a: 'If your bill is over £1,000, HMRC usually also asks for the first payment on account for the next year on the same day. That can make the first January about one and a half times your bill.',
        },
        {
          q: 'Do I still pay Class 2 National Insurance?',
          a: 'Not as a charge. Since April 2024 Class 2 is voluntary. You can choose to pay it to protect your State Pension record if your profit is low. For 2024 to 2025 onwards this calculator leaves it out. For earlier years it adds the Class 2 that was due then.',
        },
        {
          q: 'Is this the figure I put on my tax return?',
          a: 'No. It’s an estimate to help you plan. Your actual bill is worked out on your tax return, and other income, reliefs or student loans can change it.',
        },
      ]}
    />
  );
}
