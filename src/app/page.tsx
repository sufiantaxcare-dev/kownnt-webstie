import type { Metadata } from 'next';
import { prices, site } from '@/content/site';
import { FaqExplorer } from '@/components/faq-explorer';
import { AUDIENCES, FAQ, GAINS, PAIN_POINTS, STEPS, TICKER, TRUST } from '@/content/home';
import { linkable } from '@/content/pages';
import { FeatureTabs, type FeatureTab } from '@/components/feature-tabs';
import { Icon } from '@/components/icons';
import { BrowserFrame, PhoneFrame, PhoneGallery, SCREENS, Screen } from '@/components/app-screens';
import { ApproveDemo } from '@/components/approve-demo';
import { AutoSort } from '@/components/auto-sort';
import { BrandMark } from '@/components/brand';
import { CtaPanel } from '@/components/cta-band';
import { JsonLd } from '@/components/json-ld';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: `${site.name}: AI accounting software for UK businesses`,
  description: site.description,
  path: '/',
  absoluteTitle: true,
});

/** Stagger index for CSS (`--d` × 90ms). */
const d = (i: number): React.CSSProperties => ({ '--d': i }) as React.CSSProperties;

/** The feature showcase: each tab pairs a few plain words with a real screen or a small live demo. */
const FEATURES: FeatureTab[] = [
  {
    id: 'bookkeeping',
    label: 'AI bookkeeping',
    icon: 'sparkles',
    title: 'Your bank lines, sorted for you.',
    text: 'kownt.ai suggests a category for every bank line, spots possible duplicates and flags anything that needs a human eye.',
    points: ['Learns your categories and rules', 'Nothing counts until you approve it', 'Asks when it is not sure'],
    visual: (
      <div className="k-ft-demo">
        <p className="k-ft-demo-label">Try it: approve or change the suggestion</p>
        <ApproveDemo />
        <Screen shot={SCREENS.webTransactions} sizes="(max-width: 960px) 90vw, 620px" className="k-ft-shot" />
      </div>
    ),
  },
  {
    id: 'receipts',
    label: 'Receipts and invoices',
    icon: 'receipt',
    title: 'Snap a receipt. It finds its payment.',
    text: 'Take a photo or forward a PDF. kownt.ai reads the supplier, date and total, then links it to the right bank line.',
    points: ['Reads the details for you', 'Matches receipts to spending', 'Warns about receipts you already have'],
    visual: (
      <div className="k-ft-split">
        <div className="k-ft-receipt">
          <div className="k-scan-wrap">
            <dl className="k-kv">
              <div><dt>Supplier</dt><dd>Brightline</dd></div>
              <div><dt>Date</dt><dd>12 Nov</dd></div>
              <div><dt>Total</dt><dd>£48.99</dd></div>
            </dl>
            <span className="k-scan" aria-hidden />
          </div>
          <p className="k-ft-matched"><Icon name="check" size={18} /> Matched to a bank payment of £48.99</p>
        </div>
        <PhoneFrame shot={SCREENS.phoneTransactions} sizes="(max-width: 960px) 40vw, 220px" className="k-ft-phone" />
      </div>
    ),
  },
  {
    id: 'checks',
    label: 'Bookkeeping checks',
    icon: 'shield',
    title: 'Books you can trust, checked for you.',
    text: 'kownt.ai compares your bank balances with your records and points out gaps, so mistakes are caught early.',
    points: ['Bank balances checked against your books', 'Possible duplicates flagged', 'A clear list of what needs you'],
    visual: (
      <div className="k-ft-demo">
        <dl className="k-kv k-ft-kv">
          <div><dt>Bank balance</dt><dd>£12,480.36</dd></div>
          <div><dt>In your books</dt><dd>£12,480.36</dd></div>
          <div><dt>Difference</dt><dd><span className="k-chip-tag k-chip-ok">£0.00 · Matched</span></dd></div>
        </dl>
        <PhoneFrame shot={SCREENS.phoneHome} sizes="(max-width: 960px) 40vw, 220px" className="k-ft-phone k-ft-phone-solo" />
      </div>
    ),
  },
  {
    id: 'ask',
    label: 'Ask your AI accountant',
    icon: 'chat',
    title: 'Ask a question. Get a straight answer.',
    text: 'Ask in everyday language, like “What is my profit so far this year?” Answers come from your own records.',
    points: ['Plain English, no jargon', 'Figures from your own books', 'On the web and on your phone'],
    visual: <Screen shot={SCREENS.webAi} sizes="(max-width: 960px) 90vw, 620px" className="k-ft-shot" />,
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'chart',
    title: 'Your whole business at a glance.',
    text: 'Profit and loss, balance sheet, cash flow and outstanding invoices, up to date whenever you look.',
    points: ['Profit and loss and balance sheet', 'Cash flow and unpaid invoices', 'Download to share with your accountant'],
    visual: <Screen shot={SCREENS.webReports} sizes="(max-width: 960px) 90vw, 620px" className="k-ft-shot" />,
  },
  {
    id: 'vat',
    label: 'VAT preparation',
    icon: 'invoice',
    title: 'VAT figures worked out from your books.',
    text: 'kownt.ai prepares VAT summaries and checks from your records, so the numbers are ready when you need them.',
    points: ['Nine-box figures from your books', 'Checks before anything is sent', 'You approve every step'],
    note: 'Preparation help only. Submission to HMRC is a separate step you approve.',
    visual: <Screen shot={SCREENS.webVat} sizes="(max-width: 960px) 90vw, 620px" className="k-ft-shot k-ft-shot-top" />,
  },
];

export default function HomePage(): React.JSX.Element {
  return (
    <div className="k-home">
      <section className="k-hero" aria-labelledby="hero-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container k-hero-inner">
          <p className="k-pill">
            <span className="k-pill-dot" aria-hidden />
            AI-powered accounting
          </p>
          <h1 id="hero-title" className="k-hero-title">
            <span className="k-line"><span>Cut hours of accounting</span></span>{' '}
            <span className="k-line">
              <span>
                work <span className="k-grad">down to minutes.</span>
              </span>
            </span>
          </h1>
          <p className="k-hero-lede">
            Meet your AI accountant. Automate bookkeeping, organise transactions and turn your financial data into clear
            business insights, all in one place.
          </p>
          <div className="k-actions k-actions-center k-hero-actions">
            <a className="k-btn k-btn-primary k-btn-lg" href={site.getStartedUrl}>
              Get started <span aria-hidden>→</span>
            </a>
            <a className="k-btn k-btn-ghost k-btn-lg" href="#how-it-works">
              See how it works
            </a>
          </div>
          <ul className="k-hero-facts">
            {[`${site.pricing.trialDays}-day free trial`, `${prices.perBusiness} + VAT a month`, 'Cancel any time', 'Made by UK accountants'].map((f) => (
              <li key={f}>
                <Icon name="check" size={16} />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="k-container k-hero-demo">
          <div className="k-tilt k-showcase">
            <BrowserFrame shot={SCREENS.webTransactions} sizes="(max-width: 1100px) 92vw, 1040px" priority />
            <PhoneFrame shot={SCREENS.phoneHome} sizes="(max-width: 860px) 34vw, 240px" priority className="k-showcase-phone" />
          </div>
          <div className="k-floaters" aria-hidden>
            <p className="k-floater k-floater-1">
              <span className="k-floater-ico k-ico-in">+</span>
              <span>
                <strong>+£1,840.00</strong> Stripe payout
              </span>
            </p>
            <p className="k-floater k-floater-2">
              <span className="k-floater-ico k-ico-ok">✓</span>
              <span>
                <strong>Receipt matched</strong> Screwfix £84.20
              </span>
            </p>
            <p className="k-floater k-floater-3">
              <span className="k-floater-ico k-ico-warn">!</span>
              <span>
                <strong>Possible duplicate</strong> Cloudhost £129.00
              </span>
            </p>
          </div>
          <p className="k-fineprint">Real kownt.ai screens, shown with a sample business. Figures are not live data.</p>
        </div>
      </section>

      <section className="k-ticker" aria-label="Examples of what kownt.ai does">
        <div className="k-ticker-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1}>
              {TICKER.map(([title, detail]) => (
                <li key={title}>
                  <span className="k-ticker-dot" aria-hidden />
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <section className="k-section k-pain" aria-labelledby="pain-title">
        <div className="k-container">
          <div className="k-head k-center" data-reveal>
            <p className="k-eyebrow">Why kownt.ai</p>
            <h2 id="pain-title">Still spending hours on bookkeeping?</h2>
            <p className="k-muted">There is a smarter way to manage your accounts.</p>
          </div>
          <div className="k-ba">
            <div className="k-ba-card k-ba-before" data-reveal>
              <p className="k-ba-label">Without kownt.ai</p>
              <ul>
                {PAIN_POINTS.map((p) => (
                  <li key={p}>
                    <span className="k-ba-mark" aria-hidden>✕</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <span className="k-ba-arrow" aria-hidden>→</span>
            <div className="k-ba-card k-ba-after" data-reveal style={d(2)}>
              <p className="k-ba-label">With kownt.ai</p>
              <ul>
                {GAINS.map((g) => (
                  <li key={g}>
                    <span className="k-ba-mark" aria-hidden>✓</span>
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="k-section k-sort-section" aria-labelledby="sort-title">
        <div className="k-container k-row">
          <div data-reveal>
            <p className="k-eyebrow">Live bookkeeping</p>
            <h2 id="sort-title">Watch the books keep themselves.</h2>
            <p className="k-muted">
              Every line from your bank is read, sorted and matched to its receipt or invoice. You only see the few that
              need a decision from you.
            </p>
            <ul className="k-ticks k-ticks-lg">
              <li>Learns your categories and remembers your rules</li>
              <li>Matches payments to invoices, and receipts to spending</li>
              <li>Asks when it is not sure, instead of guessing</li>
            </ul>
          </div>
          <div data-reveal style={d(2)}>
            <AutoSort />
          </div>
        </div>
      </section>

      <section id="features" className="k-section" aria-labelledby="features-title">
        <div className="k-container">
          <div className="k-head" data-reveal>
            <p className="k-eyebrow">Meet your AI accountant</p>
            <h2 id="features-title">Accounting that does more than record numbers.</h2>
          </div>
          <div data-reveal>
            <FeatureTabs tabs={FEATURES} />
          </div>
          <p className="k-more" data-reveal>
            <a href="/product">
              Explore the product <span aria-hidden>→</span>
            </a>
          </p>
        </div>
      </section>

      <section id="mobile" className="k-section k-phones-section" aria-labelledby="phones-title">
        <div className="k-container">
          <div className="k-head k-center" data-reveal>
            <p className="k-eyebrow">On your phone</p>
            <h2 id="phones-title">Your books in your pocket.</h2>
            <p className="k-muted">The same kownt.ai on iPhone and Android, with the same books as the web app.</p>
          </div>
          <PhoneGallery />
          <p className="k-more k-center" data-reveal>
            <a href="/app">
              Get the app <span aria-hidden>→</span>
            </a>
          </p>
        </div>
      </section>

      <section id="how-it-works" className="k-section" aria-labelledby="how-title">
        <div className="k-container">
          <div className="k-head" data-reveal>
            <p className="k-eyebrow">How it works</p>
            <h2 id="how-title">Less manual work. More confidence in your numbers.</h2>
          </div>
          <ol className="k-steps" data-reveal="steps">
            {STEPS.map((s, i) => (
              <li key={i} className="k-step" style={d(i)}>
                <span className="k-step-n">{String(i + 1).padStart(2, '0')}</span>
                <span className={`k-step-who k-step-${s.kind}`}>{s.who}</span>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="k-fineprint k-left" data-reveal>
            AI suggestions are not confirmed accounting entries until you approve them.
          </p>
        </div>
      </section>

      <section id="solutions" className="k-section" aria-labelledby="who-title">
        <div className="k-container">
          <div className="k-head" data-reveal>
            <p className="k-eyebrow">Who it is for</p>
            <h2 id="who-title">One smarter way to manage your business finances.</h2>
          </div>
          <ul className="k-who">
            {AUDIENCES.map((a, i) => (
              <li key={a.title} className="k-card k-who-card" data-reveal style={d(i)}>
                <div className="k-who-media">
                  <img src={a.image} alt={a.alt} width={800} height={500} loading="lazy" decoding="async" />
                  <p className="k-who-note" aria-hidden style={d(i)}>
                    <BrandMark size={20} />
                    <span>
                      <strong>{a.noteTitle}</strong>
                      {a.note}
                    </span>
                  </p>
                </div>
                <div>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                  {linkable([a.href]).map((p) => (
                    <a key={p.href} className="k-more k-who-link" href={p.href}>
                      {a.linkLabel} <span aria-hidden>→</span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="email" className="k-section" aria-labelledby="email-title">
        <div className="k-container">
          <div className="k-card k-email" data-reveal>
            <div>
              <p className="k-eyebrow">Business email</p>
              <h2 id="email-title">Send from your own Gmail or Microsoft&nbsp;365 address.</h2>
              <p className="k-muted">
                Connecting your business email is optional. If you do, invoices and quotes reach customers from your
                own address, and their replies land next to the invoice they are about. Disconnect any time, in
                kownt.ai or from your Google or Microsoft account. <a href="/privacy#google-microsoft">What we access and why</a>.
              </p>
            </div>
            <div className="k-email-lists">
              <div>
                <h3>What kownt.ai does</h3>
                <ul className="k-ticks">
                  <li>Sends the invoices, quotes and reminders you ask it to, from your address.</li>
                  <li>If you switch on reply tracking, reads replies to those emails so they appear on the right invoice, quote or bill.</li>
                  <li>Shows which account is connected, using your name and email address.</li>
                </ul>
              </div>
              <div>
                <h3>What it never does</h3>
                <ul className="k-crosses">
                  <li>Read or keep your personal or unrelated email.</li>
                  <li>Use your email to train AI models.</li>
                  <li>Sell your data or use it for advertising.</li>
                </ul>
              </div>
            </div>
            <p className="k-fineprint k-left k-email-limited">
              kownt.ai’s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
              <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including
              the Limited Use requirements.
            </p>
          </div>
        </div>
      </section>

      <section id="security" className="k-section" aria-labelledby="security-title">
        <div className="k-container">
          <div className="k-card k-trust" data-reveal>
            <div className="k-trust-head">
              <div>
                <p className="k-eyebrow">Trust and security</p>
                <h2 id="security-title">Your financial data deserves serious protection.</h2>
              </div>
              <ul className="k-trust-links">
                <li><a href="/privacy">Privacy policy <span aria-hidden>→</span></a></li>
                <li><a href="/terms">Terms of service <span aria-hidden>→</span></a></li>
                <li><a href="/privacy#security">Security information <span aria-hidden>→</span></a></li>
              </ul>
            </div>
            <ul className="k-trust-grid">
              {TRUST.map((t) => (
                <li key={t.title}>
                  <span className="k-trust-icon">
                    <Icon name={t.icon} size={20} />
                  </span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="faq" className="k-section" aria-labelledby="faq-title">
        <div className="k-container" data-reveal>
          <FaqExplorer items={FAQ} titleId="faq-title" title="Questions, answered." />
        </div>
      </section>

      <CtaPanel />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'WebSite', name: site.name, url: site.url },
            {
              '@type': 'SoftwareApplication',
              name: site.name,
              url: site.url,
              description: site.description,
              applicationCategory: 'FinanceApplication',
              operatingSystem: 'Web, iOS, Android',
              publisher: { '@type': 'Organization', name: site.owner.legalName, url: site.owner.website },
            },
            {
              '@type': 'FAQPage',
              mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ],
        }}
      />
    </div>
  );
}
