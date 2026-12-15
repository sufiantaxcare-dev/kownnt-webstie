import type { Metadata } from 'next';
import { site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { Icon } from '@/components/icons';
import { SCREENS } from '@/components/app-screens';
import { proof, appLive } from '@/content/proof-facts';
import { Cards, CloseBand, Ico, PageHero, Section, SectionHead } from '@/components/v2/page/parts';
import { AppQr, PhoneFan, StoreButton } from '@/components/v2/product/phones';
import { ProofStrip } from '@/components/v2/blocks/proof-strip';
import { NavyBand } from '@/components/v2/blocks/navy-band';
import { ReceiptSnap } from '@/components/v2/blocks/receipt-snap';
import { PeopleSplit } from '@/components/v2/blocks/people-split';
import { StageChip } from '@/components/v2/blocks/stage-hero';
import { FaqExplorer, type FaqExplorerItem } from '@/components/v2/blocks/faq-explorer';

export const metadata: Metadata = pageMetadata({
  title: 'Get the app',
  description: 'kownt.ai for iPhone and Android: snap receipts, check your bank, send invoices and ask your AI accountant, wherever you are.',
  path: '/app',
});

const FEATURES = [
  { icon: <Icon name="receipt" />, title: 'Snap a receipt', body: 'Take a photo and kownt.ai reads it, matches it to the bank line and files the VAT.' },
  { icon: <Icon name="bank" />, title: 'Your bank, sorted', body: 'See new transactions and sort them with a tap, with the AI’s suggestion ready.' },
  { icon: <Icon name="invoice" />, title: 'Send an invoice', body: 'Raise and send an invoice in a minute, and see who still owes you.' },
  { icon: <Icon name="chat" />, title: 'Just ask', body: 'Ask your AI accountant anything about your figures, in plain English.' },
];

/** The four real phone screens, in the order the navy band swipes through them. */
const TOUR = [
  { shot: SCREENS.phoneHome, label: 'Home', note: 'Cash in the bank and what needs you today.' },
  { shot: SCREENS.phoneTransactions, label: 'Transactions', note: 'Sort new bank lines with a tap.' },
  { shot: SCREENS.phoneVat, label: 'VAT', note: 'Every return and what is due.' },
  { shot: SCREENS.phoneReports, label: 'Reports', note: 'Profit and loss whenever you need it.' },
];

/** App questions, from what this page and the home page already say. */
const FAQ: FaqExplorerItem[] = [
  {
    q: 'Is there a phone app?',
    a: appLive
      ? 'Yes, for iPhone and Android. It is free with your plan and uses the same sign-in as the web.'
      : 'Yes, for iPhone and Android. The apps are on their way to the stores. In the meantime, kownt.ai works in your phone’s browser.',
  },
  {
    q: 'Does the app cost extra?',
    a: 'No. It is free to download. Sign in with your kownt.ai account - your plan is managed on the website.',
    link: { href: '/pricing', label: 'See pricing' },
  },
  {
    q: 'Is it the same as kownt.ai on the web?',
    a: 'Yes. The same kownt.ai and the same books, with the same sign-in, wherever you are.',
  },
  {
    q: 'What can I do on my phone?',
    a: 'Snap receipts, check and sort your bank lines, send invoices, and ask your AI accountant about your figures in plain English.',
    link: { href: '/product', label: 'Take the product tour' },
  },
  {
    q: 'How is my data protected?',
    a: 'Data is encrypted in transit and at rest, bank access is read-only through Open Banking, and every change is recorded in an audit trail.',
    link: { href: '/#security', label: 'See how your books are kept safe' },
  },
];

export default function AppPage() {
  const live = Boolean(site.appStoreUrl || site.playStoreUrl);
  return (
    <>
      <JsonLd data={breadcrumbs('Get the app', '/app')} />
      <div className="ap-navy" data-hdr-dark="true">
        <PageHero
          trail={[{ name: 'Get the app', path: '/app' }]}
          eyebrow="iPhone and Android"
          title="kownt.ai in your pocket"
          lede={<p>Your books, receipts and invoices on your phone - the same kownt.ai, wherever you are.</p>}
          actions={
            <div className="ap-stores">
              <StoreButton store="App Store" url={site.appStoreUrl} />
              <StoreButton store="Google Play" url={site.playStoreUrl} />
              <AppQr url={`${site.url}/app`} />
            </div>
          }
          note={
            <>
              {!live && (
                <p>
                  The apps are on their way to the stores. In the meantime, kownt.ai works in your phone’s browser: <a href={site.signInUrl}>sign in</a> or{' '}
                  <a href={site.getStartedUrl}>start your free trial</a>.
                </p>
              )}
              <p>Free to download. Sign in with your kownt.ai account - your plan is managed on the website.</p>
            </>
          }
          art={<PhoneFan />}
          motif={['phone']}
          ribbon
        />
      </div>

      <ProofStrip items={proof(['platforms', 'approve', 'security', 'trial']).map((f) => ({ icon: f.icon, title: f.label, note: f.value }))} />

      <Section labelledBy="app-snap-title" motif={['receipt']}>
        <div className="r2-snap">
          <div className="r2-snap-copy">
            <SectionHead
              id="app-snap-title"
              eyebrow="Snap a receipt"
              title="Take a photo. It finds its own bank line."
              lede="kownt.ai reads the receipt, matches it to the bank line and files the VAT. You check it and approve it."
            />
            <ul className="ticks r2-ticks" data-rv="">
              <li>
                <Ico id="i-check" />
                Supplier, date, total and VAT read for you
              </li>
              <li>
                <Ico id="i-check" />
                Matched to the bank line it belongs to
              </li>
              <li>
                <Ico id="i-check" />
                Nothing goes in until you approve it
              </li>
            </ul>
          </div>
          <div className="r2-snap-demo" data-rv="" style={{ '--d': '.15s' } as React.CSSProperties}>
            <ReceiptSnap
              receipt={{ supplier: 'Harbour View Cafe Ltd', date: '24 Oct 2026', total: '£23.00', vat: '£3.83', category: 'Subsistence' }}
              bank={{ label: 'Harbour View Cafe Ltd', detail: '24 Oct 2026 · Cash', amount: '−£23.00' }}
            />
          </div>
        </div>
      </Section>

      <NavyBand
        eyebrow="Inside the app"
        title="Your books, one swipe at a time"
        text={<p>Real screens from the kownt.ai phone app, shown with a sample business.</p>}
        screens={TOUR}
        cta={
          <a className="btn btn-primary" href={site.getStartedUrl}>
            Start your free trial <Ico id="i-arrow" />
          </a>
        }
      />

      <Section labelledBy="app-features-title">
        <SectionHead id="app-features-title" eyebrow="On the go" title="What you can do on the go" center />
        <Cards items={FEATURES} cols={4} />
      </Section>

      <Section labelledBy="app-people-title" tone="mist">
        <PeopleSplit
          photo={{ src: '/img/cafe.webp', width: 1200, height: 900, alt: 'A café owner working on a laptop at the counter' }}
          phone={SCREENS.phoneTransactions}
          chip={<StageChip icon="i-phone" tone="blue" title="Same books, phone and web" note="One kownt.ai sign-in" />}
        >
          <p className="eyebrow">Wherever you are</p>
          <h2 className="h1" id="app-people-title">
            Snap it at the counter. <span className="mute">Check it at the desk.</span>
          </h2>
          <p className="lead">The phone app and the website share the same books, so a receipt you snap on the go is there when you sit down.</p>
          <ul className="ticks">
            <li>
              <Ico id="i-check" />
              Free to download
            </li>
            <li>
              <Ico id="i-check" />
              Your plan is managed on the website
            </li>
          </ul>
        </PeopleSplit>
      </Section>

      <FaqExplorer id="app-faq" items={FAQ} title="Questions about the app" />

      <CloseBand />
    </>
  );
}
