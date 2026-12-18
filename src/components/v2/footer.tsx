import { site } from '@/content/site';
import { footerNav, legalLinks } from '@/content/pages';
import { Motifs } from '@/components/v2/page/motifs';

/*
 * The new-design footer (Dec 2026), on every page in app/(v2). Same content as the old footer:
 *  1. Brand and one line beside four link columns.
 *  2. A strip: contact on the left, the phone apps on the right.
 *  3. Bottom bar: copyright, legal links, back to top. Then company details and trust points.
 *  A giant faint wordmark sits behind it all.
 */

const APPLE =
  'M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.8-4.2zM13.9 5.2c.7-.8 1.2-2 1-3.2-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.3-.6 3-1.4z';
const PLAY =
  'M3.6 2.2c-.3.3-.4.7-.4 1.2v17.2c0 .5.1.9.4 1.2l9.7-9.8-9.7-9.8zm10.8 10.9 2.7 2.7-11.4 6.5c-.3.2-.6.2-.9.2l9.6-9.4zm0-2.2L4.8 1.5c.3 0 .6 0 .9.2l11.4 6.5-2.7 2.7zm3.8.4 3 1.7c.9.5.9 1.4 0 1.9l-3 1.7-3-2.7 3-2.6z';
const TRUST = ['UK GDPR', 'Encrypted data', 'Read-only bank access'];

function Store({ store, url }: { store: 'App Store' | 'Google Play'; url: string | null }): React.JSX.Element {
  return (
    <a className="foot-store" href={url ?? '/app'} rel={url ? 'noopener' : undefined}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d={store === 'App Store' ? APPLE : PLAY} />
      </svg>
      <span>
        <small>{url ? (store === 'App Store' ? 'Download on the' : 'Get it on') : 'Coming soon to'}</small> {store}
      </span>
    </a>
  );
}

export function SiteFooter(): React.JSX.Element {
  const { owner } = site;
  const year = new Date().getFullYear();
  return (
    <footer className="foot">
      <div className="foot-glow" aria-hidden="true" />
      <Motifs names={['receipt', 'coins']} ribbon />
      <div className="wrap">
        <div className="foot-main">
          <div className="foot-brand" data-rv="">
            <a className="brand" href="/" aria-label="kownt.ai home">
              <svg width="40" height="40" aria-hidden="true">
                <use href="#logo" />
              </svg>
              <span className="wm">
                kownt<span>.ai</span>
              </span>
            </a>
            <p className="foot-pitch">AI bookkeeping, receipts, invoices and VAT for UK small businesses.</p>
          </div>
          <nav className="foot-cols" aria-label="Footer">
            {footerNav().map((g, i) => (
              <div key={g.label} data-rv="" style={{ '--d': `${0.05 + i * 0.07}s` } as React.CSSProperties}>
                <h4>{g.label}</h4>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <a href={it.href}>{it.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="foot-strip" data-rv="">
          <div className="foot-contact">
            <p className="foot-strip-t">Questions? We’re real people.</p>
            <a className="foot-mail" href={`mailto:${site.email}`}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              {site.email}
            </a>
          </div>
          <div className="foot-apps">
            <p className="foot-strip-t">Get the app</p>
            <div className="foot-stores">
              <Store store="App Store" url={site.appStoreUrl} />
              <Store store="Google Play" url={site.playStoreUrl} />
            </div>
          </div>
        </div>

        <div className="foot-bar">
          <p>
            © {year} {owner.legalName}
          </p>
          <ul className="foot-legal">
            {legalLinks().map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
          <a className="foot-top" href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
        <div className="foot-fine">
          <p>
            kownt.ai is a product of {owner.legalName}, registered in {owner.jurisdiction}, company number {owner.companyNumber}. Registered
            address: {owner.address.join(', ')}.
          </p>
          <ul className="foot-trust" aria-label="How we protect your data">
            {TRUST.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="foot-word" aria-hidden="true">
        kownt.ai
      </div>
    </footer>
  );
}
