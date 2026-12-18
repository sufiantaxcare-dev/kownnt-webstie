import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { MtdChecker } from '@/components/v2/content/mtd-checker';
import { MtdToolPage } from '@/components/v2/templates/mtd-tool-page';

const PATH = '/tools/mtd-checker';

export const metadata: Metadata = pageMetadata({
  title: 'Making Tax Digital checker: when do I need to join?',
  description:
    'Free Making Tax Digital for Income Tax checker for sole traders and landlords. Enter your income and see whether you join in April 2026, 2027 or 2028.',
  path: PATH,
  draft: true,
});

export default function MtdCheckerPage(): React.JSX.Element {
  return (
    <MtdToolPage
      draftChecks={[
        'An accountant checks the limits, years and exemptions against GOV.UK and tests the checker with real cases.',
        'Then put their name in "Checked by".',
      ]}
      trail={[{ name: 'Making Tax Digital checker', path: PATH }]}
      eyebrow="Free tool"
      title="When does Making Tax Digital start for you?"
      lede={
        <p>
          From April 2027, sole traders and landlords with income over £30,000 must keep digital records and send HMRC
          updates every three months. Enter your income to see your date.
        </p>
      }
      tool={<MtdChecker />}
      motif={['vatboxes', 'calendar']}
      basis={{
        taxYear: 'Making Tax Digital for Income Tax limits for April 2026, 2027 and 2028',
        rules: 'HMRC writes to people who need to join. Here is how the checker works it out and what it leaves out.',
        steps: [
          'Adds up your self-employment and UK property income, before expenses.',
          'Compares the total with the limits HMRC has set: £50,000, £30,000 and £20,000.',
        ],
        excludes: ['Exemptions', 'Partnerships', 'Foreign income'],
        sources: [{ label: 'GOV.UK: Find out if and when you need to use Making Tax Digital for Income Tax', url: 'https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax' }],
        reviewed: null,
      }}
      how={{
        title: 'What the checker looks at.',
        items: [
          { title: 'Add up your qualifying income', body: 'Turnover from self-employment plus rent from UK property, before any expenses. Wages and dividends don’t count.' },
          { title: 'Look at the right year', body: 'Each year’s tax return decides the next stage: 2024 to 2025 for April 2026, 2025 to 2026 for April 2027.' },
          { title: 'Compare with the limit', body: 'Over £50,000, £30,000 or £20,000 in the right year, and Making Tax Digital starts that April.' },
        ],
      }}
      next={[
        {
          icon: 'i-file',
          title: 'Keep digital records',
          body: 'kownt.ai keeps the digital records Making Tax Digital asks for. Sending updates to HMRC from kownt.ai is not available yet.',
          link: { label: 'Bookkeeping for sole traders', hrefs: ['/sole-traders', '/product'] },
        },
        {
          icon: 'i-search',
          title: 'Read the full rules',
          body: 'HMRC writes to people who need to join. GOV.UK has the full rules.',
          link: { label: 'Open GOV.UK', hrefs: ['https://www.gov.uk/guidance/find-out-if-and-when-you-need-to-use-making-tax-digital-for-income-tax'] },
        },
        {
          icon: 'i-history',
          title: 'Know your Self Assessment date',
          body: 'Self Assessment for 2025 to 2026 is due on 31 January 2027, whatever your Making Tax Digital date.',
          link: { label: 'What to do before 31 January', hrefs: ['/blog/self-assessment-deadline'] },
        },
      ]}
      related={['/blog/self-assessment-deadline', '/blog/making-tax-digital-income-tax', '/sole-traders', '/landlords']}
      faq={[
        {
          q: 'What counts as qualifying income?',
          a: 'Your total turnover from self-employment plus your total rent from UK property, before expenses. Income from a job, pensions, savings interest and dividends does not count.',
        },
        {
          q: 'I own a property jointly. What figure do I use?',
          a: 'Use your own share of the rent, not the total for the property.',
        },
        {
          q: 'Is anyone exempt?',
          a: 'Some people are, for example if age, disability or where you live means you cannot use a computer or the internet. You can apply to HMRC for an exemption.',
        },
        {
          q: 'Does kownt.ai send Making Tax Digital updates for Income Tax?',
          a: 'Not yet. kownt.ai keeps the digital records Making Tax Digital asks for. We will update this page when sending updates to HMRC is available.',
        },
      ]}
    />
  );
}
