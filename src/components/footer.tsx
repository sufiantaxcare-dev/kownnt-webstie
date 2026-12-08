import { site } from '@/content/site';
import { footerNav, legalLinks } from '@/content/pages';
import { BrandLockup } from './brand';
import { NewsletterForm } from './newsletter-form';

/*
 * Footer, top to bottom:
 *  1. Brand (logo, one line, social links) beside four even link columns.
 *  2. A strip: contact on the left, the phone apps on the right.
 *  3. Bottom bar: copyright and legal links, trust points, back to top.
 *  4. Company details in small print.
 */

type SocialKey = keyof typeof site.social;

const SOCIAL: Array<{ key: SocialKey; label: string; path: string }> = [
  {
    key: 'linkedin',
    label: 'LinkedIn',
    path: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.8v1.5h.06c.53-1 1.83-1.75 3.37-1.75 3.6 0 4.27 2.2 4.27 5.07v6.18h-4v-5.48c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9v5.58h-4v-11z',
  },
  {
    key: 'x',
    label: 'X',
    path: 'M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    path: 'M13.5 21v-7.5h2.53l.38-2.94H13.5V8.68c0-.85.24-1.43 1.46-1.43h1.56V4.62c-.27-.04-1.2-.12-2.28-.12-2.25 0-3.8 1.38-3.8 3.9v2.16H7.9v2.94h2.54V21h3.06z',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    path: 'M12 7.38a4.62 4.62 0 1 0 0 9.24 4.62 4.62 0 0 0 0-9.24zm0 7.62a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.88-7.8a1.08 1.08 0 1 1-2.16 0 1.08 1.08 0 0 1 2.16 0zM21 7.3c-.07-1.44-.4-2.72-1.45-3.77C18.5 2.48 17.22 2.15 15.78 2.08 14.3 2 9.7 2 8.22 2.08 6.78 2.15 5.5 2.48 4.45 3.53S3.08 5.86 3 7.3C2.92 8.78 2.92 13.22 3 14.7c.07 1.44.4 2.72 1.45 3.77s2.33 1.38 3.77 1.45c1.48.08 6.08.08 7.56 0 1.44-.07 2.72-.4 3.77-1.45S20.93 16.14 21 14.7c.08-1.48.08-5.92 0-7.4zm-1.94 9.03a3.03 3.03 0 0 1-1.7 1.7c-1.18.47-3.98.36-5.28.36s-4.1.1-5.28-.36a3.03 3.03 0 0 1-1.7-1.7c-.47-1.18-.36-3.98-.36-5.28s-.1-4.1.36-5.28a3.03 3.03 0 0 1 1.7-1.7C7.98 3.6 10.78 3.7 12.08 3.7s4.1-.1 5.28.36a3.03 3.03 0 0 1 1.7 1.7c.47 1.18.36 3.98.36 5.28s.11 4.1-.36 5.29z',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    path: 'M22 8.2a3 3 0 0 0-2.1-2.12C18.04 5.6 12 5.6 12 5.6s-6.04 0-7.9.48A3 3 0 0 0 2 8.2 31.4 31.4 0 0 0 1.5 12c0 1.28.17 2.55.5 3.8a3 3 0 0 0 2.1 2.12c1.86.48 7.9.48 7.9.48s6.04 0 7.9-.48A3 3 0 0 0 22 15.8c.33-1.25.5-2.52.5-3.8s-.17-2.55-.5-3.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z',
  },
];

function SocialLinks(): React.JSX.Element | null {
  // Live site: only profiles that exist. While developing: the rest greyed out, as a reminder.
  const shown = SOCIAL.filter((s) => site.social[s.key] || process.env.NODE_ENV !== 'production');
  if (shown.length === 0) return null;
  return (
    <ul className="k-social" aria-label="kownt.ai on social media">
      {shown.map((s) => {
        const url = site.social[s.key];
        const icon = (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
            <path d={s.path} />
          </svg>
        );
        return (
          <li key={s.key}>
            {url ? (
              <a href={url} rel="noopener me" target="_blank" aria-label={`kownt.ai on ${s.label}`}>
                {icon}
              </a>
            ) : (
              <span className="k-social-missing" title={`${s.label}: add the address in content/site.ts`}>
                {icon}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** App Store / Google Play: a link once the store has approved the app, otherwise "Coming soon" pointing to /app. */
function StoreLink({ store, url }: { store: 'App Store' | 'Google Play'; url: string | null }): React.JSX.Element {
  return (
    <a className="k-foot-store" href={url ?? '/app'} rel={url ? 'noopener' : undefined}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
        {store === 'App Store' ? (
          <path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.8-4.2zM13.9 5.2c.7-.8 1.2-2 1-3.2-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.3-.6 3-1.4z" />
        ) : (
          <path d="M3.6 2.2c-.3.3-.4.7-.4 1.2v17.2c0 .5.1.9.4 1.2l9.7-9.8-9.7-9.8zm10.8 10.9 2.7 2.7-11.4 6.5c-.3.2-.6.2-.9.2l9.6-9.4zm0-2.2L4.8 1.5c.3 0 .6 0 .9.2l11.4 6.5-2.7 2.7zm3.8.4 3 1.7c.9.5.9 1.4 0 1.9l-3 1.7-3-2.7 3-2.6z" />
        )}
      </svg>
      <span>
        <small>{url ? (store === 'App Store' ? 'Download on the' : 'Get it on') : 'Coming soon to'}</small>
        {store}
      </span>
    </a>
  );
}

const TRUST = ['UK GDPR', 'Encrypted data', 'Read-only bank access'];

export function Footer(): React.JSX.Element {
  const { owner } = site;
  return (
    <footer className="k-footer">
      <div className="k-footer-glow" aria-hidden />
      <div className="k-container">
        <section id="newsletter" className="k-news" aria-labelledby="news-title">
          <div>
            <p className="k-eyebrow">Newsletter</p>
            <h2 id="news-title">Tax deadlines and tips, in your inbox.</h2>
            <p className="k-news-lede">VAT, Self Assessment and Making Tax Digital dates before they sneak up, plus what’s new in kownt.ai.</p>
          </div>
          <NewsletterForm />
        </section>

        <div className="k-footer-main">
          <div className="k-footer-brand">
            <BrandLockup size={32} />
            <p className="k-footer-pitch">AI bookkeeping, receipts, invoices and VAT for UK small businesses.</p>
            <SocialLinks />
          </div>
          <nav className="k-footer-cols" aria-label="Footer">
            {footerNav().map((g) => (
              <div key={g.label}>
                <h2>{g.label}</h2>
                <ul>
                  {g.items.map((i) => (
                    <li key={i.href}>
                      <a href={i.href}>{i.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="k-footer-strip">
          <div className="k-footer-contact">
            <p className="k-footer-strip-title">Questions? We’re real people.</p>
            <a href={`mailto:${site.email}`}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              {site.email}
            </a>
          </div>
          <div className="k-footer-apps">
            <p className="k-footer-strip-title">Get the app</p>
            <div className="k-foot-stores">
              <StoreLink store="App Store" url={site.appStoreUrl} />
              <StoreLink store="Google Play" url={site.playStoreUrl} />
            </div>
          </div>
        </div>

        <div className="k-footer-bar">
          <p>
            © {new Date().getFullYear()} {owner.legalName}
          </p>
          <ul className="k-footer-legal-links">
            {legalLinks().map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
          <a className="k-footer-top-link" href="#main">
            Back to top <span aria-hidden>↑</span>
          </a>
        </div>
        <div className="k-footer-fine">
          <p>
            kownt.ai is a product of {owner.legalName}, registered in {owner.jurisdiction}, company number{' '}
            {owner.companyNumber}. Registered address: {owner.address.join(', ')}.
          </p>
          <ul className="k-foot-trust" aria-label="How we protect your data">
            {TRUST.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="k-footer-word" aria-hidden>
        <span>kownt</span>
        <span className="k-footer-word-ai">.ai</span>
      </div>
    </footer>
  );
}
