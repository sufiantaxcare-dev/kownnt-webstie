/*
 * Template 4: switch page. A step-by-step timeline, what moves over, and an offer of help.
 */
import type { Metadata } from 'next';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { CtaPanel } from '@/components/cta-band';
import { DraftNote, FaqSection, PageHero, SectionHead, delay } from '@/components/page-parts';

const PATH = '/switch';

export const metadata: Metadata = pageMetadata({
  title: 'Switch to kownt.ai from Xero, QuickBooks, FreeAgent or Sage',
  description: 'Move your books to kownt.ai in an afternoon: what to export, what comes with you, and free help from our team if you want it.',
  path: PATH,
  draft: true,
});

const TIMELINE = [
  {
    when: 'Before you start',
    title: 'Pick your switch date',
    body: 'The start of a month or a VAT quarter is easiest. Make sure everything before that date is in your old software.',
  },
  {
    when: 'About 20 minutes',
    title: 'Export from your old software',
    body: 'Download your chart of accounts, your customers and suppliers, unpaid invoices and bills, and a trial balance at your switch date.',
  },
  {
    when: 'About 30 minutes',
    title: 'Set up kownt.ai',
    body: 'Create your account, bring in your contacts and opening balances, and connect your bank with Open Banking.',
  },
  {
    when: 'First month',
    title: 'Run both side by side',
    body: 'Keep your old software for a month. When your first month in kownt.ai matches, you’re done.',
  },
  {
    when: 'After that',
    title: 'Cancel your old plan',
    body: 'Keep a copy of your old reports. UK law says you must keep business records for at least five years after the 31 January filing deadline (six years for a company).',
  },
];

const COMES = ['Chart of accounts', 'Customers and suppliers', 'Unpaid invoices and bills', 'Opening balances', 'Bank lines from your switch date'];
const STAYS = ['Old transactions in detail (keep your old reports)', 'Old invoice PDFs', 'Connected apps (set them up again if needed)'];

export default function SwitchPage(): React.JSX.Element {
  return (
    <div className="k-tpl">
      <DraftNote
        checks={[
          'Confirm what kownt.ai can import today (contacts, opening balances, unpaid invoices) and adjust "What comes with you".',
          'Confirm we can offer free help with switching, and who does it.',
          'An accountant checks the record-keeping periods.',
          'Confirm users can export their data from kownt.ai (FAQ: "What if I change my mind?").',
        ]}
      />
      <PageHero
        trail={[{ name: 'Switch to kownt.ai', path: PATH }]}
        eyebrow="Switch to kownt.ai"
        title="Moving is easier"
        highlight="than you think."
        lede={
          <p>
            Coming from Xero, QuickBooks, FreeAgent, Sage or a spreadsheet? Most small businesses move their books over
            in an afternoon. If you’d rather not do it yourself, we’ll help.
          </p>
        }
        actions={
          <div className="k-actions">
            <a className="k-btn k-btn-primary k-btn-lg" href={site.getStartedUrl}>
              Start your free trial <span aria-hidden>→</span>
            </a>
            <a className="k-btn k-btn-ghost k-btn-lg" href={`mailto:${site.email}?subject=Help%20switching%20to%20kownt.ai`}>
              Ask us to help
            </a>
          </div>
        }
      />

      <section className="k-section k-section-sunken" aria-labelledby="timeline-title">
        <div className="k-container">
          <SectionHead id="timeline-title" eyebrow="Step by step" title="Five steps, one afternoon." center />
          <ol className="k-timeline">
            {TIMELINE.map((t, i) => (
              <li key={t.title} data-reveal style={delay(i)}>
                <span className="k-timeline-n" aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <p className="k-timeline-when">{t.when}</p>
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="k-section" aria-labelledby="moves-title">
        <div className="k-container">
          <SectionHead id="moves-title" eyebrow="What moves over" title="What comes with you." />
          <div className="k-moves">
            <div className="k-card" data-reveal>
              <h3>Comes with you</h3>
              <ul className="k-ticks">
                {COMES.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="k-card" data-reveal style={delay(1)}>
              <h3>Stays in your old software</h3>
              <ul className="k-dashes">
                {STAYS.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="k-card k-help-card" data-reveal style={delay(2)}>
              <img className="k-help-photo" src="/images/pages/switch-help.webp" alt="A smiling member of our support team on a headset" width={1200} height={900} loading="lazy" decoding="async" />
              <h3>Want a hand?</h3>
              <p>
                Send us your exports and we’ll set up your opening balances with you on a call. Built by{' '}
                {site.owner.tradingName}, so you’re talking to people who know the books.
              </p>
              <a className="k-btn k-btn-white k-btn-sm" href={`mailto:${site.email}?subject=Help%20switching%20to%20kownt.ai`}>
                Email {site.email}
              </a>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        faq={[
          {
            q: 'When is the best time to switch?',
            a: 'The start of a month or a VAT quarter, so one period is not split across two systems. But you can switch any time.',
          },
          {
            q: 'Do I need to tell HMRC?',
            a: 'No. If you file VAT returns, you connect kownt.ai to HMRC when filing becomes available, and HMRC treats it like any other software.',
          },
          {
            q: 'Will my accountant mind?',
            a: 'Invite them to kownt.ai and they can see everything they need. Accountants get a free practice account.',
          },
          {
            q: 'What if I change my mind?',
            a: 'You can export your data from kownt.ai at any time, and there is no contract.',
          },
        ]}
      />
      <CtaPanel />
    </div>
  );
}
