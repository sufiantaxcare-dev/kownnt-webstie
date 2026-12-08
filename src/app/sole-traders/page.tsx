import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { SCREENS } from '@/components/app-screens';
import { AudiencePage } from '@/components/templates/audience-page';

const PATH = '/sole-traders';

export const metadata: Metadata = pageMetadata({
  title: 'Accounting software for sole traders',
  description: `Bookkeeping for UK sole traders: bank lines sorted by AI, receipts scanned, invoices sent and your figures ready for Self Assessment. ${prices.perBusiness} + VAT a month.`,
  path: PATH,
  draft: true,
});

export default function SoleTradersPage(): React.JSX.Element {
  return (
    <AudiencePage
      draftChecks={[
        'An accountant checks the Making Tax Digital dates and limits in "Dates to know".',
        'Confirm every feature claim matches the app today (no Making Tax Digital for Income Tax filing).',
      ]}
      hero={{
        trail: [{ name: 'Sole traders', path: PATH }],
        eyebrow: 'For sole traders',
        title: 'Do the work you’re good at.',
        highlight: 'We’ll keep the books.',
        lede: (
          <p>
            kownt.ai sorts your bank lines, reads your receipts and keeps your income and expenses ready for Self
            Assessment, so January isn’t a scramble.
          </p>
        ),
        shot: { web: SCREENS.webTransactions, phone: SCREENS.phoneHome },
        note: (
          <>
            {site.pricing.trialDays}-day free trial, then {prices.perBusiness} + VAT a month. Cancel any time.
          </>
        ),
      }}
      photo={{ src: '/images/pages/sole-trader.webp', alt: 'A self-employed joiner checking his books on a laptop in his workshop', caption: 'Built for people who would rather be working than doing paperwork.' }}
      fixes={[
        {
          problem: 'A shoebox of receipts and a weekend lost every January',
          answer: 'Snap receipts as you go. kownt.ai reads them and matches each one to the bank payment.',
        },
        {
          problem: 'Not knowing what you’ll owe until it’s too late',
          answer: 'See your profit so far this year whenever you like, and ask kownt.ai what to put aside.',
        },
        {
          problem: 'Missing expenses you could have claimed',
          answer: 'Every bank line gets a suggested category, and anything unclear is flagged for you to check.',
        },
        {
          problem: 'Chasing customers who haven’t paid',
          answer: 'Send invoices from your phone and see at a glance who owes you and for how long.',
        },
      ]}
      features={{
        title: 'Everything a one-person business needs.',
        lede: 'No accounting knowledge needed. You approve, kownt.ai does the rest.',
        items: [
          { title: 'AI bookkeeping', body: 'Connect your bank with Open Banking. New lines arrive and are sorted for you to approve in a tap.', href: '/features/ai-bookkeeping', icon: 'bank' },
          { title: 'Receipt scanning', body: 'Take a photo. The supplier, date, amount and VAT are read for you and filed with the payment.', href: '/features/receipts', icon: 'receipt' },
          { title: 'Invoicing', body: 'Professional invoices in a minute, with your logo, and a clear list of who has paid.', href: '/features/invoicing', icon: 'invoice' },
          { title: 'Ask your AI accountant', body: '“How much profit have I made since April?” Plain answers from your own books.', href: '/features/ai-accountant', icon: 'chat' },
          { title: 'Reports', body: 'Profit and loss and a tidy summary of income and expenses for your tax return.', href: '/features/reports', icon: 'chart' },
          { title: 'On your phone', body: 'The same books on iPhone, Android and the web, always in step.', href: '/app', icon: 'phone' },
        ],
      }}
      facts={{
        title: 'Dates to know',
        items: [
          { figure: '31 Jan 2027', label: 'Self Assessment for 2025 to 2026 due' },
          { figure: '£30,000', label: 'Making Tax Digital for Income Tax from April 2027 if your income is over this' },
          { figure: '£20,000', label: 'The limit from April 2028' },
        ],
        note: (
          <>
            Not sure if Making Tax Digital applies to you? <a href="/tools/mtd-checker">Check your start date</a>. kownt.ai
            keeps the digital records it asks for; sending quarterly updates to HMRC from kownt.ai is not available yet.
          </>
        ),
      }}
      guides={['/blog/self-assessment-deadline', '/tools/mtd-checker', '/blog/sole-trader-expenses', '/resources']}
      faq={[
        {
          q: 'Do I need an accountant to use kownt.ai?',
          a: 'No. kownt.ai is built for people with no accounting knowledge. If you have an accountant, you can invite them to see your books.',
        },
        {
          q: 'Can kownt.ai do my Self Assessment?',
          a: 'kownt.ai keeps your income and expenses sorted and gives you the figures your return needs. You or your accountant then send the return to HMRC.',
        },
        {
          q: 'Is kownt.ai ready for Making Tax Digital for Income Tax?',
          a: 'kownt.ai keeps digital records of your income and expenses. Sending quarterly updates to HMRC directly from kownt.ai is not available yet. We will say so here when it is.',
        },
        {
          q: 'Which banks can I connect?',
          a: 'Most UK banks, through Open Banking. You can also import a statement file from any bank.',
        },
        {
          q: 'What does it cost?',
          a: `${prices.perBusiness} + VAT a month for each business, after a ${site.pricing.trialDays}-day free trial. No contract: cancel any time.`,
        },
        {
          q: 'Is my data safe?',
          a: 'Your data is encrypted, two-step sign-in protects your account, and we never sell your data. Our privacy policy has the details.',
        },
      ]}
    />
  );
}
