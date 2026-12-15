/*
 * AI bookkeeping (draft), rebuilt from the blocks (docs/PAGES_REDESIGN_PLAN_V2.md §5): stage hero → proof →
 * the approve demo → a scroll story of how one bank line is sorted → what each part does → you stay in charge
 * (trust cards) → an owner and the three steps → other pages → questions → close.
 * Styles: redo-1.css (r1-). Tests: tests/site/redo-1.test.mjs, template-pages.test.mjs.
 */
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { pagesIn } from '@/content/pages';
import { proof } from '@/content/proof-facts';
import { SCREENS } from '@/components/app-screens';
import { CloseBand, DraftNote, Ico, RelatedPages, Section, SectionHead, Split, delay } from '@/components/v2/page/parts';
import { ApproveDemo } from '@/components/v2/templates/approve-demo';
import { StageBar, StageChip, StageHero } from '@/components/v2/blocks/stage-hero';
import { ProofStrip } from '@/components/v2/blocks/proof-strip';
import { ScrollStory, storyShot } from '@/components/v2/blocks/scroll-story';
import { TrustCards } from '@/components/v2/blocks/trust-cards';
import { PeopleSplit } from '@/components/v2/blocks/people-split';
import { FaqExplorer } from '@/components/v2/blocks/faq-explorer';

const PATH = '/features/ai-bookkeeping';

export const metadata: Metadata = pageMetadata({
  title: 'AI bookkeeping and bank feeds',
  description:
    'Connect your bank with Open Banking and let kownt.ai suggest a category for every transaction. Approve in a tap, catch duplicates and keep your books matched to the bank.',
  path: PATH,
  draft: true,
});

const GROUPS = [
  {
    icon: 'i-bank',
    eyebrow: 'Bank feeds',
    title: 'Every payment, in by itself.',
    ticks: ['Read-only access through Open Banking', 'Import a statement file from any bank', 'Several accounts in one place'],
  },
  {
    icon: 'i-spark',
    eyebrow: 'Suggestions you approve',
    title: 'The AI suggests. You decide.',
    ticks: ['A suggested category on every line', 'Approve one, or many at once', 'Rules for payments that repeat'],
  },
  {
    icon: 'i-check',
    eyebrow: 'Checks',
    title: 'Books that match the bank.',
    ticks: ['Possible duplicates flagged', 'Bank balance against your books', 'Missing receipts highlighted'],
  },
];

const STEPS = [
  { title: 'Connect your bank', body: 'Choose your bank and approve read-only access. It takes about two minutes.' },
  { title: 'Check the suggestions', body: 'Go through the suggested categories and approve them, or change any that are wrong.' },
  { title: 'Keep it up', body: 'New lines are sorted as they arrive. A few taps a week keeps the books up to date.' },
];

const FAQ = [
  {
    q: 'Does the AI post anything without me?',
    a: 'No. Every suggestion waits for your approval. You can set rules for payments that repeat, and you can change anything later.',
  },
  {
    q: 'Can kownt.ai move money from my bank?',
    a: 'No. Open Banking access is read-only: kownt.ai can see transactions and balances, nothing else.',
  },
  {
    q: 'What if my bank isn’t supported?',
    a: 'You can import a statement file (CSV) from any bank, and kownt.ai checks it for lines you already have.',
  },
  {
    q: 'How does it know which category to use?',
    a: 'It looks at who you paid, the amount and how you sorted similar lines before. The more you approve, the better it gets.',
  },
];

/** A small "Sample" note laid over a story screen. */
function Note({ icon, ok = false, head, children, at }: { icon: string; ok?: boolean; head: string; children: React.ReactNode; at: React.CSSProperties }): React.JSX.Element {
  return (
    <div className="bk-note" style={at}>
      <span className="bk-note-h">
        <span className={`ci${ok ? ' ok' : ''}`}>
          <Ico id={icon} />
        </span>
        {head}
      </span>
      <span>{children}</span>
    </div>
  );
}

export default function AiBookkeepingPage(): React.JSX.Element {
  const others = pagesIn('features').filter((p) => p.href !== PATH);
  return (
    <>
      <DraftNote checks={['Confirm the screenshots and claims match the app today.']} />
      <StageHero
        trail={[
          { name: 'Product', path: '/product' },
          { name: 'AI bookkeeping', path: PATH },
        ]}
        eyebrow="AI bookkeeping"
        title="Your bank lines,"
        highlight="sorted before you look."
        lede={
          <p>
            Connect your bank and kownt.ai suggests a category for every transaction. You approve them in a tap, and nothing counts until you do.
          </p>
        }
        motif={['ledger']}
        web={SCREENS.webTransactions}
        phone={SCREENS.phoneTransactions}
        chips={[
          <StageChip key="a" icon="i-spark" tone="blue" title="Suggested: Subsistence" note="Harbour View Cafe Ltd · sample line" />,
          <StageBar key="b" title="In the books" value="96%" pct={96} note="690 of 714 lines (demo books)" />,
        ]}
      />

      <ProofStrip items={proof(['approve', 'security', 'audit', 'mtd']).map((f) => ({ icon: f.icon, title: f.label, note: f.value }))} />

      <Section id="demo" labelledBy="ab-demo" tone="mist" className="r1-try">
        <Split art={<ApproveDemo />}>
          <p className="r1-kicker">
            <span>Try it</span> Demo
          </p>
          <p className="eyebrow">Suggestions you approve</p>
          <h2 className="h1" id="ab-demo">
            The AI suggests. You decide.
          </h2>
          <p className="lead">
            kownt.ai learns how your business works and suggests the right category, with VAT. Lines it is unsure about are flagged, never guessed.
          </p>
        </Split>
      </Section>

      <ScrollStory
        id="how"
        eyebrow="How a line is sorted"
        title={
          <>
            From the bank to your books. <span className="mute">With you in the middle.</span>
          </>
        }
        lede="Scroll, click a step, or use the arrow keys. The screens are the real app, with a sample business."
        frame="laptop"
        steps={[
          {
            title: 'Every payment, in by itself.',
            body: 'Connect your business bank through Open Banking and new transactions arrive on their own. No downloads, no typing.',
            shot: storyShot(SCREENS.webTransactions),
            layer: (
              <Note icon="i-bank" head="New bank line · Sample" at={{ right: '4%', top: '18%' }}>
                <b>Harbour View Cafe Ltd</b> −£23.00
              </Note>
            ),
          },
          {
            title: 'A suggested category on every line',
            body: 'kownt.ai suggests the right category, with VAT. Lines it is unsure about are flagged, never guessed.',
            shot: storyShot(SCREENS.webTransactions),
            layer: (
              <Note icon="i-spark" head="AI suggestion · Sample" at={{ right: '4%', top: '18%' }}>
                <b>Harbour View Cafe Ltd</b> goes to <b>Subsistence</b>.
              </Note>
            ),
          },
          {
            title: 'You approve. Nothing counts until you do.',
            body: 'Approve one, or many at once, and set rules for payments that repeat. You can change anything later.',
            shot: storyShot(SCREENS.webTransactions),
            layer: (
              <Note icon="i-check" ok head="Approved · Sample" at={{ left: '5%', bottom: '16%' }}>
                In the books. Every change recorded, with who and when.
              </Note>
            ),
          },
          {
            title: 'Books that match the bank.',
            body: 'kownt.ai compares your bank balance with your books, spots possible duplicates and shows exactly where anything is off.',
            shot: storyShot(SCREENS.webTransactions),
            layer: (
              <Note icon="i-history" head="Audit line · Sample" at={{ left: '4%', bottom: '10%' }}>
                Approved by Jordan, 10:42. Every change recorded, with who and when.
              </Note>
            ),
          },
        ]}
      />

      <Section labelledBy="ab-parts" tone="mist">
        <SectionHead id="ab-parts" eyebrow="What it does" title="Three jobs, done for you." center />
        <ul className="r1-groups">
          {GROUPS.map((g, i) => (
            <li key={g.title} data-rv="" style={delay(i)}>
              <span className="r1-gi">
                <Ico id={g.icon} />
              </span>
              <p className="eyebrow">{g.eyebrow}</p>
              <h3>{g.title}</h3>
              <ul className="r1-ticks">
                {g.ticks.map((t) => (
                  <li key={t}>
                    <Ico id="i-check" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <TrustCards
        id="in-charge"
        cards={['bank', 'audit']}
        tone="white"
        eyebrow="You stay in charge"
        title={
          <>
            Read-only bank access. <span className="mute">Every change recorded.</span>
          </>
        }
      />

      {others.length > 0 ? (
        <Section labelledBy="others-title" tone="mist">
          <SectionHead id="others-title" eyebrow="Also in kownt.ai" title="Works with everything else." />
          <ul className="tp-links">
            {others.map((p, i) => (
              <li key={p.href} data-rv="" style={delay(i)}>
                <a href={p.href}>
                  <strong>{p.label}</strong>
                  <span>{p.blurb}</span>
                  <Ico id="i-arrow" />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : (
        <RelatedPages hrefs={['/product', '/app', '/pricing']} title="Works with everything else." id="others" />
      )}

      <section className="sec pg-sec r1-people" aria-labelledby="steps-title">
        <div className="wrap">
          <PeopleSplit
            photo={{ src: '/img/cafe.webp', width: 1200, height: 900, alt: 'A café owner working on a laptop at the counter' }}
            chip={<StageChip icon="i-spark" tone="blue" title="Sorted as they arrive" note="Sample business" />}
            phone={SCREENS.phoneTransactions}
          >
            <p className="eyebrow">How it works</p>
            <h2 className="h1" id="steps-title">
              Up and running in minutes.
            </h2>
            <ol className="r1-steps">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <span className="r1-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <strong>{s.title}</strong>
                    {s.body}
                  </span>
                </li>
              ))}
            </ol>
          </PeopleSplit>
        </div>
      </section>

      <FaqExplorer id="faq" items={FAQ} tone="mist" />
      <CloseBand />
    </>
  );
}
