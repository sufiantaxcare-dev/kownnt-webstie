/*
 * Switch page (new design, 14 Dec 2026). A step-by-step timeline, what moves over, and an offer of help.
 */
import type { Metadata } from 'next';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { CloseBand, DraftNote, FaqSection, Ico, PageHero, Section, SectionHead, delay } from '@/components/v2/page/parts';
import { MoveChecklist, SwitchSteps, type ChecklistGroup } from '@/components/v2/content/switch-steps';
import { ProofStrip } from '@/components/v2/blocks/proof-strip';
import { PeopleSplit } from '@/components/v2/blocks/people-split';
import { StageChip } from '@/components/v2/blocks/stage-hero';
import { proof } from '@/content/proof-facts';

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

/** The moving jobs, taken word for word from the steps above. */
const CHECKLIST: ChecklistGroup[] = [
  { title: 'Before you start', items: ['Pick your switch date', 'Make sure everything before that date is in your old software'] },
  {
    title: 'Export from your old software',
    items: ['Chart of accounts', 'Customers and suppliers', 'Unpaid invoices and bills', 'Trial balance at your switch date'],
  },
  { title: 'Set up kownt.ai', items: ['Create your account', 'Bring in your contacts and opening balances', 'Connect your bank with Open Banking'] },
  { title: 'Finish', items: ['Run both side by side for a month', 'Keep a copy of your old reports', 'Cancel your old plan'] },
];

const COMES = ['Chart of accounts', 'Customers and suppliers', 'Unpaid invoices and bills', 'Opening balances', 'Bank lines from your switch date'];
const STAYS = ['Old transactions in detail (keep your old reports)', 'Old invoice PDFs', 'Connected apps (set them up again if needed)'];

export default function SwitchPage(): React.JSX.Element {
  return (
    <>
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
        motif={['path']}
        actions={
          <div className="cta-row">
            <a className="btn btn-primary" href={site.getStartedUrl}>
              Start your free trial <Ico id="i-arrow" />
            </a>
            <a className="btn btn-ghost" href={`mailto:${site.email}?subject=Help%20switching%20to%20kownt.ai`}>
              Ask us to help
            </a>
          </div>
        }
      />
      <ProofStrip items={proof(['trial', 'price', 'approve', 'security']).map((f) => ({ icon: f.icon, title: f.label, note: f.value }))} />

      <Section labelledBy="timeline-title" tone="mist">
        <SectionHead id="timeline-title" eyebrow="Step by step" title="Five steps, one afternoon." center />
        <SwitchSteps steps={TIMELINE} />
      </Section>

      <Section labelledBy="check-title">
        <div className="ct-check-wrap">
          <SectionHead
            id="check-title"
            eyebrow="Your moving checklist"
            title="Tick it off as you go."
            lede="Every job from the steps above, in one list. Come back to it: your ticks stay in this browser."
          />
          <div data-rv="">
            <MoveChecklist groups={CHECKLIST} />
          </div>
        </div>
      </Section>

      <Section labelledBy="moves-title" tone="mist">
        <SectionHead id="moves-title" eyebrow="What moves over" title="What comes with you." />
        <div className="ct-moves">
          <div className="pg-card" data-rv="">
            <h3 className="h2">Comes with you</h3>
            <ul className="ct-list ct-list-yes">
              {COMES.map((c) => (
                <li key={c}>
                  <Ico id="i-check" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pg-card" data-rv="" style={delay(1)}>
            <h3 className="h2">Stays in your old software</h3>
            <ul className="ct-list ct-list-no">
              {STAYS.map((c) => (
                <li key={c}>
                  <i aria-hidden="true" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section labelledBy="help-title" className="r4-people">
        <PeopleSplit
          flip
          photo={{ src: '/images/pages/switch-help.webp', width: 1200, height: 900, alt: 'A smiling member of our support team on a headset' }}
          chip={<StageChip icon="i-briefcase" title="Made by accountants" note="Built inside a UK firm" />}
        >
          <p className="eyebrow">Free help</p>
          <h2 id="help-title">Want a hand?</h2>
          <p>
            Send us your exports and we’ll set up your opening balances with you on a call. Built by{' '}
            {site.owner.tradingName}, so you’re talking to people who know the books.
          </p>
          <div className="cta-row">
            <a className="btn btn-primary" href={`mailto:${site.email}?subject=Help%20switching%20to%20kownt.ai`}>
              Email {site.email}
            </a>
          </div>
        </PeopleSplit>
      </Section>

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
      <CloseBand />
    </>
  );
}
