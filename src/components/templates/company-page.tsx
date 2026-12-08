/*
 * Template 8: company page (About, Security, Contact).
 * A centred header, the page's own story blocks, then the company details and
 * ways to reach us - the same on every company page.
 */
import { site } from '@/content/site';
import type { Crumb } from '@/lib/seo';
import { CtaPanel } from '../cta-band';
import { Breadcrumbs, DraftNote, SectionHead, delay } from '../page-parts';

export type CompanyPageProps = {
  draftChecks?: string[];
  trail: Crumb[];
  eyebrow: string;
  title: string;
  highlight?: string;
  lede: string;
  /** A photo beside the header words. */
  photo?: { src: string; alt: string };
  /** Story blocks: a heading and a few short paragraphs each, with an optional side panel. */
  blocks: Array<{ eyebrow: string; title: string; body: React.ReactNode; aside?: React.ReactNode }>;
};

export function CompanyPage({ draftChecks, trail, eyebrow, title, highlight, lede, photo, blocks }: CompanyPageProps): React.JSX.Element {
  const { owner } = site;
  return (
    <div className="k-tpl">
      {draftChecks ? <DraftNote checks={draftChecks} /> : null}
      <section className="k-hero k-hero-sub k-tpl-company" aria-labelledby="page-title">
        <div className="k-glow k-glow-hero" aria-hidden />
        <div className="k-container">
          <Breadcrumbs trail={trail} />
          <div className={photo ? 'k-company-hero' : 'k-hero-inner'}>
            <div>
            <p className="k-eyebrow">{eyebrow}</p>
            <h1 id="page-title" className="k-hero-title k-hero-title-sub">
              <span className="k-line">
                <span>{title}</span>
              </span>
              {highlight ? (
                <>
                  {' '}
                  <span className="k-line">
                    <span className="k-grad">{highlight}</span>
                  </span>
                </>
              ) : null}
            </h1>
            <p className="k-hero-lede">{lede}</p>
            </div>
            {photo ? (
              <figure className="k-photo k-company-photo" data-reveal>
                <img src={photo.src} alt={photo.alt} width={1200} height={900} decoding="async" fetchPriority="high" />
              </figure>
            ) : null}
          </div>
        </div>
      </section>

      {blocks.map((b, i) => (
        <section key={b.title} className={`k-section${i % 2 ? ' k-section-sunken' : ''}`} aria-labelledby={`block-${i}`}>
          <div className={`k-container${b.aside ? ' k-row' : ''}`}>
            <div className="k-story" data-reveal>
              <p className="k-eyebrow">{b.eyebrow}</p>
              <h2 id={`block-${i}`}>{b.title}</h2>
              <div className="k-story-body">{b.body}</div>
            </div>
            {b.aside ? (
              <div data-reveal style={delay(2)}>
                {b.aside}
              </div>
            ) : null}
          </div>
        </section>
      ))}

      <section className="k-section" aria-labelledby="details-title">
        <div className="k-container">
          <SectionHead id="details-title" eyebrow="The company" title="Who you are dealing with." />
          <div className="k-company">
            <dl className="k-card k-company-card" data-reveal>
              <div>
                <dt>Company</dt>
                <dd>{owner.legalName}</dd>
              </div>
              <div>
                <dt>Trading as</dt>
                <dd>
                  <a href={owner.website}>{owner.tradingName}</a>
                </dd>
              </div>
              <div>
                <dt>Registered in</dt>
                <dd>
                  {owner.jurisdiction}, company number{' '}
                  <a href={`https://find-and-update.company-information.service.gov.uk/company/${owner.companyNumber}`} rel="noopener" target="_blank">
                    {owner.companyNumber}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>
                  <address>{owner.address.join(', ')}</address>
                </dd>
              </div>
            </dl>
            <ul className="k-contact-cards">
              <li data-reveal style={delay(1)}>
                <a className="k-card k-link-card" href={`mailto:${site.email}`}>
                  <h3>
                    Email us <span aria-hidden>→</span>
                  </h3>
                  <p>{site.email}. We reply Monday to Friday.</p>
                </a>
              </li>
              <li data-reveal style={delay(2)}>
                <a className="k-card k-link-card" href={site.demoUrl}>
                  <h3>
                    Book a demo <span aria-hidden>→</span>
                  </h3>
                  <p>A 20-minute walk through kownt.ai with our team.</p>
                </a>
              </li>
              <li data-reveal style={delay(3)}>
                <a className="k-card k-link-card" href="/support">
                  <h3>
                    Get help <span aria-hidden>→</span>
                  </h3>
                  <p>Answers to common questions about your account.</p>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <CtaPanel />
    </div>
  );
}
