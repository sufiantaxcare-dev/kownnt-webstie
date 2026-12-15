/*
 * Product tour, rebuilt as one story from the blocks (docs/PAGES_REDESIGN_PLAN_V2.md §5): stage hero → proof →
 * scroll story (bank lines → VAT → reports; receipts are the ReceiptSnap demo just after) → two things to try → checks → navy phone band → ask → accountant → security → also included →
 * questions → close. Every figure on a screen or chip is the sample business in the real screenshots.
 * Styles: redo-1.css (r1-) plus the block and kit styles. Tests: tests/site/redo-1.test.mjs, product-pages.test.mjs.
 */
import type { Metadata } from 'next';
import { site } from '@/content/site';
import { homeFaq } from '@/content/home-v2';
import { appLive, proof } from '@/content/proof-facts';
import { JsonLd } from '@/components/json-ld';
import { Icon } from '@/components/icons';
import { SCREENS } from '@/components/app-screens';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { Cards, CheckList, CloseBand, Ico, Section, SectionHead, Split } from '@/components/v2/page/parts';
import { ApproveDemo } from '@/components/v2/product/approve-demo';
import { AskDemo } from '@/components/v2/product/ask-demo';
import { JumpNav } from '@/components/v2/product/jump-nav';
import { StageBar, StageChip, StageHero } from '@/components/v2/blocks/stage-hero';
import { ProofStrip } from '@/components/v2/blocks/proof-strip';
import { ScrollStory, storyShot } from '@/components/v2/blocks/scroll-story';
import { ReceiptSnap } from '@/components/v2/blocks/receipt-snap';
import { NavyBand } from '@/components/v2/blocks/navy-band';
import { AccountantChat } from '@/components/v2/blocks/accountant-chat';
import { TrustCards } from '@/components/v2/blocks/trust-cards';
import { FaqExplorer } from '@/components/v2/blocks/faq-explorer';

const JUMP = [
  { id: 'tour', label: 'How it works' },
  { id: 'ai', label: 'AI bookkeeping' },
  { id: 'receipts', label: 'Receipts' },
  { id: 'checks', label: 'Bookkeeping checks' },
  { id: 'ask', label: 'Ask kownt.ai' },
  { id: 'accountant', label: 'Your accountant' },
  { id: 'security', label: 'Security' },
];

export const metadata: Metadata = pageMetadata({
  title: 'Product: AI bookkeeping, receipts and checks',
  description:
    'From bank feed to verified reports: AI-suggested categories you approve in one tap, receipts matched to transactions, and bookkeeping checks that show exactly where something is off.',
  path: '/product',
});

/** The home questions point at home sections; here they point at this page's sections or the page that covers it. */
const LINK_FOR: Record<string, string> = { '#product': '#ai', '#app': '/app', '#security': '#security', '#who': '#accountant', '#pricing': '/pricing' };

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

function Feature({ id, eyebrow, title, text, ticks }: { id: string; eyebrow: string; title: string; text: string; ticks: string[] }): React.JSX.Element {
  return (
    <>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="h1" id={id}>
        {title}
      </h2>
      <p className="lead">{text}</p>
      <CheckList items={ticks} />
    </>
  );
}

function Chip({ kind, children }: { kind: 'ok' | 'warn'; children: React.ReactNode }): React.JSX.Element {
  return <span className={`pr-chip pr-chip-${kind}`}>{children}</span>;
}

export default function ProductPage(): React.JSX.Element {
  const faq = [
    ...homeFaq(appLive).map((f) => ({ ...f, link: { href: LINK_FOR[f.link.href] ?? '/', label: f.link.label } })),
    {
      q: 'Can kownt.ai move money from my bank?',
      a: 'No. Open Banking access is read-only: kownt.ai can see transactions and balances, nothing else.',
      topic: 'security',
      link: { href: '#security', label: 'See how your books are kept safe' },
    },
  ];
  return (
    <>
      <JsonLd data={breadcrumbs('Product', '/product')} />
      <StageHero
        trail={[{ name: 'Product', path: '/product' }]}
        eyebrow="Product"
        title="Everything your books need."
        highlight="Nothing they do not."
        lede={<p>From bank feed to verified reports, kownt.ai handles the routine work and leaves the decisions to you.</p>}
        actions={
          <div className="cta-row r1-cta">
            <a className="btn btn-primary" href={site.getStartedUrl}>
              Get started <Ico id="i-arrow" />
            </a>
            <a className="btn btn-ghost" href="#tour">
              See how it works
            </a>
          </div>
        }
        motif={['ledger', 'chart']}
        web={SCREENS.webTransactions}
        phone={SCREENS.phoneHome}
        chips={[
          <StageChip key="a" icon="i-spark" tone="blue" title="Sorted by the AI" note="Each line’s category suggested" />,
          <StageBar key="b" title="In the books" value="96%" pct={96} note="690 of 714 lines (demo books)" />,
        ]}
      />

      <ProofStrip items={proof(['firm', 'approve', 'security', 'mtd']).map((f) => ({ icon: f.icon, title: f.label, note: f.value }))} />

      <JumpNav items={JUMP} />

      <ScrollStory
        id="tour"
        eyebrow="How it works"
        title={
          <>
            One place for the whole job. <span className="mute">From bank line to report.</span>
          </>
        }
        lede="Scroll, click a step, or use the arrow keys. The screens are the real app, with a sample business."
        frame="laptop"
        steps={[
          {
            title: 'Bank lines sort themselves',
            body: 'Every line gets a category. You check and approve.',
            shot: storyShot(SCREENS.webTransactions),
            layer: (
              <Note icon="i-spark" head="AI suggestion · Sample" at={{ right: '4%', top: '20%' }}>
                <b>Harbour View Cafe Ltd</b> goes to <b>Subsistence</b>.
              </Note>
            ),
          },
          {
            title: 'VAT worked out each quarter',
            body: 'Every box of the return, from your own books.',
            shot: storyShot(SCREENS.webVat, true),
            layer: (
              <Note icon="i-check" ok head="Sample business" at={{ left: '4%', bottom: '14%' }}>
                Every box worked out from the books.
              </Note>
            ),
          },
          {
            title: 'Reports you can read',
            body: 'Profit and loss, live, in plain words.',
            shot: storyShot(SCREENS.webReports, true),
          },
        ]}
      />

      <Section id="ai" labelledBy="p-ai" tone="mist" className="r1-try">
        <Split art={<ApproveDemo />}>
          <p className="r1-kicker">
            <span>Try it</span> 1 of 2
          </p>
          <Feature
            id="p-ai"
            eyebrow="AI bookkeeping"
            title="Categorise in seconds. Approve in one tap."
            text="kownt.ai suggests a category for every transaction and flags the ones it is unsure about."
            ticks={['Suggested categories for bank transactions', 'Possible duplicate detection', 'Nothing counts until you approve it']}
          />
        </Split>
      </Section>

      <Section id="receipts" labelledBy="p-receipts" className="r1-try">
        <Split
          flip
          art={
            <ReceiptSnap
              receipt={{ supplier: 'Brightline Stationers', date: '12 Oct 2026', total: '£48.99', vat: '£8.17', category: 'Office costs' }}
              bank={{ label: 'Brightline Stationers', detail: '12 Oct 2026 · Card', amount: '−£48.99' }}
            />
          }
        >
          <p className="r1-kicker">
            <span>Try it</span> 2 of 2
          </p>
          <Feature
            id="p-receipts"
            eyebrow="Receipts and invoices"
            title="Snap it. Extract it. Match it."
            text="Capture financial documents, pull out the details and link them to the right transaction."
            ticks={['Supplier, date and total extracted', 'Linked to bank transactions', 'Missing documents highlighted']}
          />
        </Split>
      </Section>

      <Section id="checks" labelledBy="p-checks" tone="mist" motif={['chart']}>
        <Split
          art={
            <div className="pr-panel r1-panel" aria-hidden="true">
              <div className="pr-panel-top">
                <span className="pr-dot" />
                <b>Bank check</b>
                <span className="pr-panel-tag">Sample business</span>
              </div>
              <dl className="pr-kv">
                <div>
                  <dt>Bank balance</dt>
                  <dd className="num" data-count="£18,240.10">
                    £18,240.10
                  </dd>
                </div>
                <div>
                  <dt>Recorded in books</dt>
                  <dd className="num" data-count="£18,240.10">
                    £18,240.10
                  </dd>
                </div>
                <div>
                  <dt>Difference</dt>
                  <dd>
                    <Chip kind="ok">£0.00 · Matched</Chip>
                  </dd>
                </div>
                <div>
                  <dt>Records</dt>
                  <dd>
                    <Chip kind="warn">1 incomplete</Chip>
                  </dd>
                </div>
              </dl>
            </div>
          }
        >
          <Feature
            id="p-checks"
            eyebrow="Bookkeeping checks"
            title="Know your books add up."
            text="Compare bank balances with your records and see exactly where something is off."
            ticks={['Bank balance versus recorded balance', 'Reconciliation differences highlighted', 'Incomplete records flagged']}
          />
        </Split>
      </Section>

      <NavyBand
        eyebrow="Phone app"
        title="Your books in your pocket."
        text={<p>Everything you do on the web, on your phone. Check, approve and move on between jobs.</p>}
        screens={[
          { shot: SCREENS.phoneHome, label: 'See your money at a glance', note: 'Cash in the bank and what needs doing, the moment you open it.' },
          { shot: SCREENS.phoneTransactions, label: 'Approve bank lines with a tap', note: 'Each line comes with a suggested category. Tap to approve.' },
          { shot: SCREENS.phoneVat, label: 'Know your VAT before it is due', note: 'Every quarter worked out, with the date it is due.' },
          { shot: SCREENS.phoneReports, label: 'Reports wherever you are', note: 'Profit and loss, straight from your books.' },
        ]}
        cta={
          <a className="btn btn-primary" href="/app">
            {appLive ? 'Get the app' : 'See the phone app'} <Ico id="i-arrow" />
          </a>
        }
      />

      <Section id="ask" labelledBy="p-ask">
        <Split flip art={<AskDemo />}>
          <Feature
            id="p-ask"
            eyebrow="Ask your AI accountant"
            title="Ask in plain English."
            text="Ask questions in everyday language and get answers grounded in your own records."
            ticks={['Answers from your own books', 'The figures shown with each answer']}
          />
        </Split>
      </Section>

      <AccountantChat
        id="accountant"
        tone="mist"
        photo={{ src: '/img/accountant.webp', width: 1200, height: 900, alt: 'An accountant and a business owner going through the books together' }}
        entry={{ label: 'Supplier Bill Run', amount: '−£120.00', date: '12 Oct 2026', account: 'Current account' }}
        messages={{ question: 'Is this materials or sundry?', answer: 'Sundry expenses. I’ve changed it for you.' }}
        to="Sundry Expenses"
      >
        <span className="eyebrow" data-rv="">
          Your accountant
        </span>
        <h2 className="h1" data-rv="">
          Work with your accountant. <span className="mute">In the same books.</span>
        </h2>
        <p className="lead" data-rv="">
          Invite your accountant at no cost. They see what you see, answer questions where they come up, and year end gets far easier.
        </p>
        <ul data-rv="">
          {['Free access for your accountant', 'Questions and answers kept with the entry', 'Every change recorded, with who and when'].map((t) => (
            <li key={t}>
              <Ico id="i-check" />
              {t}
            </li>
          ))}
        </ul>
      </AccountantChat>

      <TrustCards id="security" cards={['encrypted', 'bank', 'audit']} tone="white" />

      <Section id="more" labelledBy="p-more" tone="mist">
        <SectionHead id="p-more" eyebrow="Also included" title="More than bookkeeping." />
        <Cards
          items={[
            { icon: <Icon name="chat" />, title: 'Ask your AI accountant', body: 'Ask questions in everyday language and get answers grounded in your own records.' },
            { icon: <Icon name="chart" />, title: 'Reports at a glance', body: 'Profit and loss, balance sheet, trial balance, cash flow and outstanding customer invoices.' },
            {
              icon: <Icon name="invoice" />,
              title: 'Tax and VAT preparation',
              body: 'Summaries and checks to support compliance work. Preparation help only; submission to HMRC is a separate step you approve.',
            },
          ]}
        />
      </Section>

      <FaqExplorer
        id="faq"
        items={faq}
        topics={[
          { id: 'books', label: 'Your books' },
          { id: 'security', label: 'Security' },
          { id: 'app', label: 'App and accountant' },
          { id: 'billing', label: 'Billing' },
        ]}
      />

      <CloseBand
        title="Ready to make accounting easier?"
        accent=""
        text="Let kownt.ai take the repetitive work off your hands, so you can focus on growing your business."
      />
    </>
  );
}
