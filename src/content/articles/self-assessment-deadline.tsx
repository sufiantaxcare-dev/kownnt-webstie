import { SCREENS } from '@/components/app-screens';
import type { Article } from './types';

const gov = (path: string, text: string): React.JSX.Element => (
  <a href={`https://www.gov.uk${path}`} rel="noopener" target="_blank">
    {text}
  </a>
);

export const article: Article = {
  slug: 'self-assessment-deadline',
  author: { name: 'kownt.ai editorial team', role: 'Written with Tax Care Accountants' },
  reviewer: null,
  draftChecks: [
    'A qualified accountant at Tax Care Accountants checks every date, figure and penalty against GOV.UK, then their name and the date go in the byline.',
    'Name the writer in the byline.',
    'Confirm the £3,000 PAYE coding limit, the £30,000 online payment plan limit and the late payment interest rate are still current.',
  ],
  inShort: [
    'File your 2025 to 2026 return online by midnight on 31 January 2027.',
    'Pay what you owe for 2025 to 2026, plus your first payment on account for 2026 to 2027 if you have one, by the same day.',
    'Miss the filing deadline and there is a £100 penalty straight away, even if you owe no tax.',
    'Can’t pay in full? You may be able to set up a payment plan online, but file on time anyway.',
  ],
  keyDates: {
    title: 'Key dates for the 2025 to 2026 tax year',
    items: [
      { date: '2026-12-30', label: 'File online by now to have tax under £3,000 collected through your tax code, if you’re employed or get a pension' },
      { date: '2027-01-31', label: 'Online return due. Pay the balance for 2025 to 2026 and the first payment on account for 2026 to 2027' },
      { date: '2027-07-31', label: 'Second payment on account for 2026 to 2027 due' },
    ],
  },
  sections: [
    {
      id: 'who-files',
      title: 'Who has to file by 31 January',
      body: (
        <>
          <p>
            You need to send a tax return for the 2025 to 2026 tax year (6 April 2025 to 5 April 2026) if HMRC has asked
            you to, or if, for example, you were self-employed and earned more than £1,000, received rent from property,
            or had other untaxed income.
          </p>
          <p>
            The deadline for a paper return was 31 October 2026, so if you have not filed yet, you need to file online.
            {' '}
            {gov('/check-if-you-need-tax-return', 'Check if you need to send a tax return on GOV.UK')}.
          </p>
        </>
      ),
    },
    {
      id: 'what-to-pay',
      title: 'What you pay on 31 January',
      body: (
        <>
          <p>Two things can fall due on the same day:</p>
          <ul>
            <li>
              <strong>The balancing payment</strong> for 2025 to 2026: the tax you owe for the year, minus any payments on
              account you have already made.
            </li>
            <li>
              <strong>Your first payment on account</strong> for 2026 to 2027: half of last year’s bill, paid in advance
              towards this year.
            </li>
          </ul>
          <p>
            You don’t have to make payments on account if last year’s bill was under £1,000, or if more than 80% of your
            tax was already taken at source, for example through PAYE.
          </p>
        </>
      ),
    },
    {
      id: 'penalties',
      title: 'Penalties if you’re late',
      body: (
        <>
          <p>Filing late and paying late are separate, and each has its own penalties.</p>
          <div className="ct-table-wrap">
            <table>
              <caption>Late filing</caption>
              <thead>
                <tr>
                  <th scope="col">How late</th>
                  <th scope="col">Penalty</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1 day</td>
                  <td>£100</td>
                </tr>
                <tr>
                  <td>3 months</td>
                  <td>£10 a day, for up to 90 days (up to £900)</td>
                </tr>
                <tr>
                  <td>6 months</td>
                  <td>5% of the tax due or £300, whichever is more</td>
                </tr>
                <tr>
                  <td>12 months</td>
                  <td>Another 5% or £300, whichever is more</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            If you pay late, HMRC also charges interest from the day after the deadline, and late payment penalties of 5%
            of the unpaid tax at 30 days, 6 months and 12 months.{' '}
            {gov('/self-assessment-tax-returns/penalties', 'Self Assessment penalties on GOV.UK')}.
          </p>
        </>
      ),
    },
    {
      id: 'checklist',
      title: 'A checklist for the next few weeks',
      body: (
        <>
          <ul>
            <li>Find your Unique Taxpayer Reference (UTR) and your Government Gateway sign-in.</li>
            <li>Get your business income and expenses for 6 April 2025 to 5 April 2026 in one place.</li>
            <li>Gather P60s, P11Ds, pension and interest statements, and any rent figures.</li>
            <li>Work out roughly what you will owe, so the bill is not a surprise.</li>
            <li>File early. You still don’t pay until 31 January.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'cant-pay',
      title: 'If you can’t pay in full',
      body: (
        <>
          <p>
            File your return on time anyway: it stops the filing penalties. Then contact HMRC. If you owe £30,000 or less
            you may be able to set up a payment plan online without speaking to anyone.{' '}
            {gov('/difficulties-paying-hmrc', 'If you cannot pay your tax bill on time (GOV.UK)')}.
          </p>
        </>
      ),
    },
  ],
  example: {
    after: 'what-to-pay',
    title: 'Worked example',
    body: (
      <>
        <p>
          Sam started as a self-employed electrician in 2025. Their tax and National Insurance for 2025 to 2026 comes to
          £6,000, and it is their first year, so they have made no payments on account.
        </p>
        <dl className="ct-sum">
          <div>
            <dt>Balance for 2025 to 2026</dt>
            <dd>£6,000</dd>
          </div>
          <div>
            <dt>First payment on account for 2026 to 2027 (half of £6,000)</dt>
            <dd>£3,000</dd>
          </div>
          <div className="ct-sum-total">
            <dt>Due on 31 January 2027</dt>
            <dd>£9,000</dd>
          </div>
        </dl>
        <p>A further £3,000 is due on 31 July 2027. This is why a first tax bill can feel so much bigger than expected.</p>
      </>
    ),
  },
  appCard: {
    after: 'checklist',
    title: 'Have your numbers ready',
    body: 'kownt.ai keeps your income and expenses sorted all year, so the figures for your return are a report away, not a weekend of receipts.',
    shot: SCREENS.webReports,
  },
  faq: [
    {
      q: 'What time is the deadline on 31 January?',
      a: 'Midnight at the end of 31 January. HMRC’s online service is busy on the last day, so file a few days early if you can.',
    },
    {
      q: 'I owe no tax. Do I still get a penalty for filing late?',
      a: 'Yes. The £100 late filing penalty applies even if you owe nothing or have already paid.',
    },
    {
      q: 'Can I appeal a penalty?',
      a: 'You can appeal if you had a reasonable excuse, such as a serious illness or a failure of HMRC’s systems. You usually have 30 days from the penalty notice.',
    },
    {
      q: 'Does Making Tax Digital change this deadline?',
      a: 'Not for the 2025 to 2026 return: it is still due on 31 January 2027. People in Making Tax Digital for Income Tax also send quarterly updates during the year.',
    },
  ],
  sources: [
    { label: 'GOV.UK: Self Assessment tax returns: deadlines', url: 'https://www.gov.uk/self-assessment-tax-returns/deadlines' },
    { label: 'GOV.UK: Self Assessment tax returns: penalties', url: 'https://www.gov.uk/self-assessment-tax-returns/penalties' },
    { label: 'GOV.UK: Understand your Self Assessment tax bill: payments on account', url: 'https://www.gov.uk/understand-self-assessment-bill/payments-on-account' },
    { label: 'GOV.UK: If you cannot pay your tax bill on time', url: 'https://www.gov.uk/difficulties-paying-hmrc' },
  ],
  tools: [{ after: 'checklist', href: '/tools/mtd-checker' }],
  related: ['/tools/mtd-checker', '/sole-traders', '/blog'],
};
