import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { Icon, type IconName } from '@/components/icons';
import { linkable } from '@/content/pages';
import { Ico, PageHero, Section, SectionHead, Steps, WebShot, delay } from '@/components/v2/page/parts';
import { proof } from '@/content/proof-facts';
import { ProofStrip } from '@/components/v2/blocks/proof-strip';
import { ScrollStory, storyShot } from '@/components/v2/blocks/scroll-story';
import { AccountantChat } from '@/components/v2/blocks/accountant-chat';
import { FaqExplorer, type FaqExplorerItem } from '@/components/v2/blocks/faq-explorer';
import { ClientSwitcher } from '@/components/v2/product/client-switcher';
import { FirmCalc } from '@/components/v2/pricing/tools';
import { SCREENS } from '@/components/app-screens';

export const metadata: Metadata = pageMetadata({
  title: 'For accountants and bookkeepers',
  description: `A free kownt.ai account for your practice. Pay for a client at ${prices.perClient} + VAT a month (${site.pricing.partnerDiscountPercent}% off), or let them pay - you choose, client by client.`,
  path: '/accountants',
});

const { pricing } = site;
/** Only the numbers the price tools need go to the browser. */
const calc = { perBusinessPence: pricing.perBusinessPence, vatPercent: pricing.vatPercent, partnerDiscountPercent: pricing.partnerDiscountPercent, trialDays: pricing.trialDays };

const STEPS = [
  { title: 'Create your firm’s account', body: 'Free, in two minutes. Choose “I’m an accountant or bookkeeper” when you sign up.' },
  { title: 'Bring your clients', body: 'Add a client’s business yourself, send them your join link, or ask a client who already uses kownt.ai to connect.' },
  { title: 'Choose who pays', body: 'For each client: “We pay” puts them on your one monthly bill at your partner price; “Client pays” and they subscribe themselves.' },
];

/** The four smaller cards in "Built for practices". The discount and "made by an accounting firm" have their own big cards. */
const POINTS: Array<{ title: string; body: string; icon: IconName }> = [
  { icon: 'invoice', title: 'One bill for your firm', body: 'Every client you pay for on one monthly invoice, with the VAT shown. Add or remove a client and the bill follows, to the day.' },
  { icon: 'swap', title: 'Change your mind any time', body: `Move a client’s bill to them, or take it back. If you stop paying, the client gets ${pricing.handoverDays} days and an email - nothing is ever deleted.` },
  { icon: 'link', title: 'Your join link', body: 'One link for your website or email. A new client signs up through it and their business joins your firm straight away.' },
  { icon: 'users', title: 'Every client in one place', body: 'Books, deadlines and approvals for all your clients, and your clients can ask kownt.ai the everyday questions.' },
];

/** Practice questions, answered from what this page already says. */
const FAQ: FaqExplorerItem[] = [
  {
    q: 'What does kownt.ai cost my firm?',
    a: `Nothing. Your practice account is free. You pay only for the clients you choose to pay for, at ${prices.perClient} + VAT a month each (${pricing.partnerDiscountPercent}% off). Clients who pay for themselves cost you nothing.`,
    topic: 'cost',
    link: { href: '/pricing', label: 'See all prices' },
  },
  {
    q: 'Who pays for each client?',
    a: 'You choose, client by client. “We pay” puts them on your one monthly bill at your partner price; “Client pays” and they subscribe themselves.',
    topic: 'cost',
    link: { href: '#accountants-pay-title', label: 'Try it with a sample firm' },
  },
  {
    q: 'What happens if we stop paying for a client?',
    a: `Move a client’s bill to them, or take it back, any time. If you stop paying, the client gets ${pricing.handoverDays} days and an email - nothing is ever deleted.`,
    topic: 'cost',
  },
  {
    q: 'How do our clients join?',
    a: 'Add a client’s business yourself, send them your join link, or ask a client who already uses kownt.ai to connect. A new client who signs up through your link joins your firm straight away.',
    topic: 'clients',
  },
  {
    q: 'Can we see every client in one place?',
    a: 'Yes. Books, deadlines and approvals for all your clients, and your clients can ask kownt.ai the everyday questions.',
    topic: 'clients',
  },
  {
    q: 'How is our clients’ data protected?',
    a: 'Data is encrypted in transit and at rest, bank access is read-only through Open Banking, and every change is recorded in an audit trail.',
    topic: 'security',
    link: { href: '/#security', label: 'See how the books are kept safe' },
  },
];

/** A sample note on the story screen. */
function Note({ icon, ok, head, children, place }: { icon: string; ok?: boolean; head: string; children: React.ReactNode; place: React.CSSProperties }): React.JSX.Element {
  return (
    <div className="bk-note" style={place}>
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

const TALK = `mailto:${site.email}?subject=kownt.ai%20for%20my%20practice`;

export default function AccountantsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs('For accountants', '/accountants')} />
      <PageHero
        trail={[{ name: 'For accountants', path: '/accountants' }]}
        eyebrow="For practices"
        title="kownt.ai for"
        highlight="accountants and bookkeepers"
        lede={
          <p>
            A free account for your practice. You choose, client by client, whether you pay - at {prices.perClient} + VAT a month - or the client does.
          </p>
        }
        actions={
          <div className="cta-row">
            <a className="btn btn-primary" href={site.practiceSignUpUrl}>
              Create your firm’s free account <Ico id="i-arrow" />
            </a>
            <a className="btn btn-ghost" href={TALK}>
              Talk to us
            </a>
          </div>
        }
        art={
          <div className="ac-art">
            <div className="ac-photo">
              <img src="/images/pages/about-accountant.webp" alt="An accountant going through a client’s figures with her at a table" width={1200} height={900} decoding="async" />
            </div>
            <div className="ac-chip" aria-hidden="true">
              <span className="ac-chip-tag">{pricing.partnerDiscountPercent}% partner discount</span>
              <span className="ac-chip-price">
                <s>{prices.perBusiness}</s> <b className="num">{prices.perClient}</b>
              </span>
              <span className="ac-chip-unit">+ VAT a month for each client you pay for</span>
            </div>
            <div className="r2-clients" data-rv="" style={{ '--d': '.45s' } as React.CSSProperties}>
              <p className="r2-clients-h">
                <b>Your clients</b> <span>Sample firm</span>
              </p>
              <ul>
                <li>
                  <span className="r2-av" aria-hidden="true">RJ</span> Riverside Joinery <em data-pay="firm">We pay</em>
                </li>
                <li>
                  <span className="r2-av" aria-hidden="true">HV</span> Harbour View Café <em data-pay="firm">We pay</em>
                </li>
                <li>
                  <span className="r2-av" aria-hidden="true">NP</span> Northfield Plumbing <em>Client pays</em>
                </li>
              </ul>
            </div>
          </div>
        }
        motif={['network']}
      />

      <ProofStrip
        label="kownt.ai for practices"
        items={[
          ...proof(['firmFree', 'partner']),
          { key: 'clients', icon: 'i-briefcase', label: 'Every client in one place', value: 'Books, deadlines and approvals' },
          ...proof(['audit']),
        ].map((f) => ({ icon: f.icon, title: f.label, note: f.value }))}
      />

      <ScrollStory
        id="acMonth"
        tone="mist"
        eyebrow="A client’s month"
        title={
          <>
            A client’s month. <span className="mute">From receipt to VAT return.</span>
          </>
        }
        lede="Your client keeps up as they go, kownt.ai does the sorting, and you check the work. Shown with a sample business."
        frame="laptop"
        steps={[
          {
            title: 'Your client snaps a receipt',
            body: 'On the phone, wherever they are. kownt.ai reads it and matches it to its bank line, in the books you share.',
            shot: storyShot(SCREENS.webTransactions),
            layer: (
              <Note icon="i-receipt" ok head="From the phone app · Sample" place={{ right: '4%', top: '18%' }}>
                <b>Harbour View Café</b> receipt matched to its bank line.
              </Note>
            ),
          },
          {
            title: 'kownt.ai answers the everyday questions',
            body: 'Your clients ask kownt.ai about their own figures, in plain English, so fewer simple questions land on your desk.',
            shot: storyShot(SCREENS.webAi, true),
          },
          {
            title: 'You review the month',
            body: 'Every client’s books in one place. A question sits on the entry it is about, and every change shows who made it.',
            shot: storyShot(SCREENS.webReports, true),
            layer: (
              <Note icon="i-spark" head="Question on an entry · Sample" place={{ left: '4%', bottom: '14%' }}>
                <b>Is this materials or sundry?</b>
              </Note>
            ),
          },
          {
            title: 'VAT ready to check and file',
            body: 'Every box of the return, worked out from the books. You check it and file it with HMRC (Making Tax Digital).',
            shot: storyShot(SCREENS.webVat, true),
          },
        ]}
      />

      <AccountantChat
        id="acChat"
        photo={{ src: '/img/accountant.webp', width: 1200, height: 900, alt: 'An accountant and a business owner going through the books together' }}
        entry={{ label: 'Supplier Bill Run', amount: '−£120.00', date: '12 Oct 2026', account: 'Current account' }}
        messages={{ question: 'Is this materials or sundry?', answer: 'Sundry expenses. I’ve changed it for you.' }}
        to="Sundry Expenses"
      >
        <span className="eyebrow" data-rv="">
          In the same books
        </span>
        <h2 className="h1" data-rv="">
          Answer on the entry. <span className="mute">Not in an email thread.</span>
        </h2>
        <p className="lead" data-rv="">
          Your client asks about a line right where it is. You answer there, change it if it needs changing, and every change is recorded.
        </p>
        <ul data-rv="">
          <li>
            <Ico id="i-check" />
            Questions sit on the entry they are about
          </li>
          <li>
            <Ico id="i-check" />
            Every change shows who made it and when
          </li>
          <li>
            <Ico id="i-check" />
            Your client marks it resolved
          </li>
        </ul>
      </AccountantChat>

      <Section labelledBy="accountants-pay-title" tone="mist" motif={['coins']}>
        <SectionHead
          id="accountants-pay-title"
          eyebrow="Choose who pays"
          title="Client by client."
          lede="“We pay” puts a client on your one monthly bill at your partner price; “Client pays” and they subscribe themselves. Try it with a sample firm."
          center
        />
        <div className="ac-try" data-rv="">
          <ClientSwitcher pricing={calc} />
          <FirmCalc pricing={calc} />
        </div>
      </Section>

      <Section labelledBy="accountants-why-title">
        <SectionHead id="accountants-why-title" eyebrow="Why practices choose kownt.ai" title="Built for practices" lede="Less chasing, one bill, and every client’s books in one place." center />
        <ul className="ac-bento">
          <li className="ac-hero" data-rv="">
            <p className="ac-tag">{pricing.partnerDiscountPercent}% partner discount</p>
            <p className="ac-price">
              <span className="ac-was">
                <span className="sr">Instead of </span>
                {prices.perBusiness}
              </span>
              <strong className="num">{prices.perClient}</strong>
            </p>
            <p className="ac-unit">+ VAT a month for each client you pay for</p>
            <p className="ac-text">Clients who pay for themselves cost you nothing. You choose, client by client.</p>
            <a className="btn btn-light" href={site.practiceSignUpUrl}>
              Create your firm’s free account <Ico id="i-arrow" />
            </a>
          </li>
          {POINTS.map((p, i) => (
            <li key={p.title} className="ac-card" data-rv="" style={delay(i + 1)}>
              <span className="pg-card-ico">
                <Icon name={p.icon} />
              </span>
              <h3 className="h2">{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
          <li className="ac-wide" data-rv="">
            <img src="/images/pages/about-team.webp" alt="" width={1200} height={900} loading="lazy" decoding="async" />
            <div>
              <p className="ac-tag ac-tag-soft">Made by an accounting firm</p>
              <h3 className="h2">Built by {site.owner.tradingName}.</h3>
              <p>Our own accountants shaped how kownt.ai keeps the books, so it keeps them the way you expect them to be kept.</p>
              {linkable(['/about']).length > 0 ? (
                <a className="link blue" href="/about">
                  About us <Ico id="i-arrow" />
                </a>
              ) : null}
            </div>
          </li>
        </ul>
        <p className="ac-more">
          See all prices on the <a href="/pricing">pricing page</a>.
        </p>
      </Section>

      <Section labelledBy="accountants-how-title" tone="mist" motif={['path']}>
        <SectionHead id="accountants-how-title" eyebrow="Three steps" title="How to start" center />
        <Steps steps={STEPS} />
      </Section>

      <FaqExplorer
        id="accountants-faq"
        items={FAQ}
        title="Questions from practices"
        topics={[
          { id: 'cost', label: 'Cost and billing' },
          { id: 'clients', label: 'Your clients' },
          { id: 'security', label: 'Security' },
        ]}
        help={{ title: 'Talk to us', body: 'We are accountants too. Ask us anything about kownt.ai for your practice.', href: TALK, label: 'Email us' }}
      />

      <section className="sec close ac-close" aria-labelledby="ac-close-title">
        <div className="wrap">
          <div className="close-copy">
            <h2 className="h1" id="ac-close-title" data-rv="">
              Built for practices. <span style={{ color: 'var(--on-navy2)' }}>Every client in one place.</span>
            </h2>
            <p className="lead" data-rv="">
              A free account for your practice. You choose, client by client, whether you pay - at {prices.perClient} + VAT a month - or the client does.
            </p>
            <div className="cta-row" data-rv="">
              <a className="btn btn-light" href={site.practiceSignUpUrl}>
                Create your firm’s free account <Ico id="i-arrow" />
              </a>
              <a className="btn pg-btn-navy" href={TALK}>
                Talk to us
              </a>
            </div>
          </div>
          <div className="close-art">
            <WebShot shot={SCREENS.webReports} sizes="(max-width: 960px) 92vw, 520px" />
          </div>
        </div>
      </section>
    </>
  );
}
