import { SCREENS } from '@/components/app-screens';
import { FirstJanuary, PoaCheck, PoaWorkout } from '@/components/v2/content/payments-on-account';
import type { Article } from './types';

/* "Payments on account explained" (docs/NEW_PAGES_DESIGN.md, section 3). A draft until an accountant checks it. */

const gov = (path: string, text: string): React.JSX.Element => (
  <a href={`https://www.gov.uk${path}`} rel="noopener" target="_blank">
    {text}
  </a>
);
const INTEREST = '/government/publications/rates-and-allowances-hmrc-interest-rates-for-late-and-early-payments/rates-and-allowances-hmrc-interest-rates';

export const article: Article = {
  slug: 'payments-on-account',
  author: { name: 'kownt.ai editorial team', role: 'Written with Tax Care Accountants' },
  reviewer: null,
  draftChecks: [
    'A qualified accountant at Tax Care Accountants checks every rule, date and example against GOV.UK, then their name and the date go in the byline.',
    'Check the two edges of the rule: a bill of exactly £1,000, and "80% or more" versus "more than 80%" taken at source. The calculator follows the same wording (src/lib/tax-estimate.ts).',
    'Check what payments on account include and leave out (Class 2 NI, student loan, Capital Gains Tax), and the wording on reducing them and on penalties.',
    'Name the writer in the byline.',
  ],
  inShort: [
    'Payments on account are two advance payments towards next year’s tax bill, each half of this year’s bill.',
    'They’re due on 31 January and 31 July.',
    'You don’t make them if your last bill was £1,000 or less, or if 80% or more of your tax was taken through PAYE.',
    'In your first year, 31 January can bring about one and a half times your bill. Plan for it.',
  ],
  keyDates: {
    title: 'Payments on account for 2026 to 2027',
    items: [
      { date: '2027-01-31', label: 'First payment on account for 2026 to 2027, with anything still owed for 2025 to 2026' },
      { date: '2027-07-31', label: 'Second payment on account for 2026 to 2027' },
      { date: '2028-01-31', label: 'Balancing payment for 2026 to 2027, and the first payment on account for 2027 to 2028' },
    ],
  },
  sections: [
    {
      id: 'what-they-are',
      title: 'What payments on account are',
      body: (
        <>
          <p>
            If you pay tax through Self Assessment, HMRC usually asks you to pay towards next year’s bill in advance, in two instalments. These are payments on account. Each one is half of your last bill, and
            they cover Income Tax and, if you’re self-employed, Class 4 National Insurance.
          </p>
          <p>
            When you file your next return, HMRC works out what you really owe. If the two payments on account weren’t enough, you pay the rest by the next 31 January: the balancing payment. If they were too
            much, you get the difference back or it’s taken off what you owe. {gov('/understand-self-assessment-bill/payments-on-account', 'GOV.UK explains payments on account')}.
          </p>
        </>
      ),
    },
    {
      id: 'who-pays',
      title: 'Who has to make them',
      body: (
        <>
          <p>You make payments on account unless one of these is true:</p>
          <ul>
            <li>your last Self Assessment bill was £1,000 or less, or</li>
            <li>80% or more of all the tax you owed for the year was already taken at source, for example through your tax code at work.</li>
          </ul>
          <p>
            So someone with a job who earns a little on the side usually doesn’t make them, while most sole traders and landlords do once their bill is over £1,000. They don’t include Class 2 National
            Insurance, student loan repayments or Capital Gains Tax: those are paid with the balancing payment.
          </p>
          <PoaCheck />
        </>
      ),
    },
    {
      id: 'how-much',
      title: 'How much you pay',
      body: (
        <>
          <p>
            Each payment on account is half of your last bill. If your 2025 to 2026 bill is £5,000, you pay £2,500 on 31 January 2027 and £2,500 on 31 July 2027 towards 2026 to 2027. Your statement in your HMRC
            online account shows the figures.
          </p>
          <PoaWorkout />
        </>
      ),
    },
    {
      id: 'first-year',
      title: 'Your first year: why January is a big bill',
      body: (
        <>
          <p>
            In your first year in Self Assessment you haven’t made any payments on account yet. So on 31 January you pay the whole bill for the year that has ended, and the first payment on account towards the
            year you’re in now. That can be about one and a half times the bill, on one day.
          </p>
          <FirstJanuary />
          <p>
            After the first year it evens out: each January you pay the balance for last year (often small) plus the first payment on account for this year, and each July the second payment. Putting money
            aside every month from the start is the simplest way to be ready.
          </p>
        </>
      ),
    },
    {
      id: 'too-much-or-too-little',
      title: 'If your income goes up or down',
      body: (
        <>
          <p>
            <strong>If you expect a smaller bill</strong>, for example because your profit has fallen or you’ve stopped trading, you can ask HMRC to reduce your payments on account, in your HMRC online account or
            on form SA303. Only reduce them to what you really expect to owe: if they turn out too low, HMRC charges interest on the difference from the dates they were due.
          </p>
          <p>
            <strong>If you expect a bigger bill</strong>, nothing changes until you file: the extra is part of next January’s balancing payment, and your next payments on account go up too. It can help to put the
            extra aside as you earn it.
          </p>
        </>
      ),
    },
    {
      id: 'cant-pay',
      title: 'If you can’t pay on time',
      body: (
        <>
          <p>
            HMRC charges interest on any payment made late, from the day after it was due. The rate changes with the Bank of England base rate, so check{' '}
            {gov(INTEREST, 'HMRC’s current interest rates')}. Penalties can also apply to tax still unpaid after the balancing payment date.
          </p>
          <p>
            If you can’t pay in full, contact HMRC before the deadline. You may be able to set up a payment plan online. {gov('/difficulties-paying-hmrc', 'If you cannot pay your tax bill on time (GOV.UK)')}.
            You can also pay in advance, weekly or monthly, with a budget payment plan: {gov('/pay-self-assessment-tax-bill/pay-weekly-monthly', 'pay weekly or monthly (GOV.UK)')}.
          </p>
        </>
      ),
    },
  ],
  example: {
    after: 'too-much-or-too-little',
    title: 'Worked example',
    body: (
      <>
        <p>
          Sam’s 2025 to 2026 bill is £6,000, so HMRC asks for two payments on account of £3,000 towards 2026 to 2027. Sam’s profit has dropped this year, and they expect a bill of about £4,000.
        </p>
        <dl className="ct-sum">
          <div>
            <dt>Payments on account asked for (half of £6,000, twice)</dt>
            <dd>£3,000 + £3,000</dd>
          </div>
          <div>
            <dt>Reduced to (half of the expected £4,000, twice)</dt>
            <dd>£2,000 + £2,000</dd>
          </div>
          <div className="ct-sum-total">
            <dt>Paid less over the year</dt>
            <dd>£2,000</dd>
          </div>
        </dl>
        <p>If Sam’s real bill turns out to be £5,000, they pay the missing £1,000 by 31 January 2028, with interest on the shortfall from the dates the payments were due.</p>
      </>
    ),
  },
  appCard: {
    after: 'first-year',
    title: 'See your profit before January',
    body: 'kownt.ai keeps your income and expenses sorted as you go, so you can see your profit during the year and put the right amount aside. Filing your return is still up to you or your accountant.',
    shot: SCREENS.webReports,
  },
  tools: [{ after: 'how-much', href: '/tools/tax-calculator' }],
  faq: [
    {
      q: 'Are payments on account a penalty or extra tax?',
      a: 'No. They’re paid towards next year’s bill, not on top of it. When you file, HMRC sets them against what you owe.',
    },
    {
      q: 'Do payments on account include student loan repayments?',
      a: 'No. Student loan repayments, Class 2 National Insurance and Capital Gains Tax are paid with the balancing payment on 31 January, not in advance.',
    },
    {
      q: 'I’ve stopped being self-employed. Do I still pay them?',
      a: 'You can ask HMRC to reduce them, to nothing if you expect no Self Assessment bill. Do it in your HMRC online account or on form SA303.',
    },
    {
      q: 'Does Making Tax Digital change when I pay?',
      a: 'Not at the moment. People in Making Tax Digital for Income Tax send quarterly updates, but payments on account and the 31 January and 31 July dates stay the same.',
    },
  ],
  sources: [
    { label: 'GOV.UK: Understand your Self Assessment tax bill: payments on account', url: 'https://www.gov.uk/understand-self-assessment-bill/payments-on-account' },
    { label: 'GOV.UK: HMRC interest rates for late and early payments', url: `https://www.gov.uk${INTEREST}` },
    { label: 'GOV.UK: If you cannot pay your tax bill on time', url: 'https://www.gov.uk/difficulties-paying-hmrc' },
    { label: 'GOV.UK: Pay your Self Assessment tax bill weekly or monthly', url: 'https://www.gov.uk/pay-self-assessment-tax-bill/pay-weekly-monthly' },
  ],
  related: ['/tools/tax-calculator', '/blog/self-assessment-deadline', '/sole-traders'],
};
