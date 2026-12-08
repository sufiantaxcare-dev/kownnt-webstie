import type { Metadata } from 'next';
import { site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { PhoneGallery } from '@/components/app-screens';

export const metadata: Metadata = pageMetadata({
  title: 'Get the app',
  description: 'kownt.ai for iPhone and Android: snap receipts, check your bank, send invoices and ask your AI accountant, wherever you are.',
  path: '/app',
});

const FEATURES = [
  { title: 'Snap a receipt', body: 'Take a photo and kownt.ai reads it, matches it to the bank line and files the VAT.' },
  { title: 'Your bank, sorted', body: 'See new transactions and sort them with a tap, with the AI’s suggestion ready.' },
  { title: 'Send an invoice', body: 'Raise and send an invoice in a minute, and see who still owes you.' },
  { title: 'Just ask', body: 'Ask your AI accountant anything about your figures, in plain English.' },
];

function StoreBadge({ store, url }: { store: 'App Store' | 'Google Play'; url: string | null }): React.JSX.Element {
  const label = store === 'App Store' ? 'Download on the App Store' : 'Get it on Google Play';
  return url ? (
    <a className="k-store-badge" href={url} rel="noopener">
      <span className="k-store-badge-small">{store === 'App Store' ? 'Download on the' : 'Get it on'}</span>
      <span className="k-store-badge-name">{store}</span>
      <span className="k-sr">{label}</span>
    </a>
  ) : (
    <span className="k-store-badge" aria-disabled="true">
      <span className="k-store-badge-small">Coming soon to</span>
      <span className="k-store-badge-name">{store}</span>
    </span>
  );
}

export default function AppPage() {
  const live = Boolean(site.appStoreUrl || site.playStoreUrl);
  return (
    <>
      <JsonLd data={breadcrumbs('Get the app', '/app')} />
      <section className="k-section k-page-hero" aria-labelledby="app-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container k-section-head k-section-head-center">
          <h1 id="app-title">kownt.ai in your pocket</h1>
          <p>Your books, receipts and invoices on your phone - the same kownt.ai, wherever you are.</p>
          <div className="k-store-badges">
            <StoreBadge store="App Store" url={site.appStoreUrl} />
            <StoreBadge store="Google Play" url={site.playStoreUrl} />
          </div>
          {!live && (
            <p className="k-price-small">
              The apps are on their way to the stores. In the meantime, kownt.ai works in your phone’s browser: <a href={site.signInUrl}>sign in</a> or{' '}
              <a href={site.getStartedUrl}>start your free trial</a>.
            </p>
          )}
          <p className="k-price-small">Free to download. Sign in with your kownt.ai account - your plan is managed on the website.</p>
        </div>
      </section>

      <section className="k-section k-phones-section" aria-label="Screens from the kownt.ai phone app">
        <div className="k-container">
          <PhoneGallery />
          <p className="k-fineprint k-center">Real screens from the app, shown with a sample business.</p>
        </div>
      </section>

      <section className="k-section k-section-sunken" aria-labelledby="app-features-title">
        <div className="k-container">
          <div className="k-section-head k-section-head-center">
            <h2 id="app-features-title">What you can do on the go</h2>
          </div>
          <ul className="k-page-points">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
