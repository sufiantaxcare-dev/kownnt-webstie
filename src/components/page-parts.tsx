/*
 * Building blocks shared by the page templates in components/templates.
 * Server components only: no JavaScript reaches the browser from this file.
 */
import { site } from '@/content/site';
import { linkable, type SitePage } from '@/content/pages';
import { articleMeta, visibleArticles } from '@/content/blog';
import { breadcrumbTrail, faqJsonLd, type Crumb } from '@/lib/seo';
import { JsonLd } from './json-ld';
import { FaqExplorer } from './faq-explorer';
import { BrowserFrame, PhoneFrame, type Shot } from './app-screens';

export const delay = (i: number): React.CSSProperties => ({ '--d': i }) as React.CSSProperties;

/** "Home / Blog / This article", plus the same trail as structured data. The last crumb is the current page. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }): React.JSX.Element {
  return (
    <>
      <JsonLd data={breadcrumbTrail(trail)} />
      <nav className="k-crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href="/">Home</a>
          </li>
          {trail.map((c, i) => (
            <li key={c.path}>
              {i === trail.length - 1 ? <span aria-current="page">{c.name}</span> : <a href={c.path}>{c.name}</a>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/**
 * Shown on pages that are built but not approved. It lists what must be
 * checked before the page goes live. Drafts are also `noindex` and left out
 * of the sitemap and production menus (content/pages.ts).
 */
export function DraftNote({ checks }: { checks: string[] }): React.JSX.Element {
  return (
    <aside className="k-draft" aria-label="Draft page">
      <div className="k-container">
        <p>
          <strong>Draft for review.</strong> Not in Google or the live menu yet.
        </p>
        {checks.length > 0 ? (
          <details>
            <summary>To check before publishing ({checks.length})</summary>
            <ul>
              {checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </aside>
  );
}

export type HeroProps = {
  eyebrow: string;
  /** First line of the heading, plain. */
  title: string;
  /** Second line, in the blue gradient. */
  highlight?: string;
  lede: React.ReactNode;
  /** A web screen, optionally with a phone screen hanging off its corner. */
  shot?: { web: Shot; phone?: Shot; address?: string };
  actions?: React.ReactNode;
  /** Small print under the buttons, e.g. the free trial. */
  note?: React.ReactNode;
  trail: Crumb[];
};

/** Page header: words on the left, a real app screen on the right (or centred words when there is no screen). */
export function PageHero({ eyebrow, title, highlight, lede, shot, actions, note, trail }: HeroProps): React.JSX.Element {
  return (
    <section className="k-hero k-tpl-hero" aria-labelledby="page-title" data-shot={shot ? true : undefined}>
      <div className="k-glow k-glow-hero" aria-hidden />
      <div className="k-container">
        <Breadcrumbs trail={trail} />
        <div className="k-tpl-hero-grid">
          <div className="k-tpl-hero-copy">
            <p className="k-eyebrow">{eyebrow}</p>
            <h1 id="page-title" className="k-hero-title k-tpl-title">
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
            <div className="k-hero-lede k-tpl-lede">{lede}</div>
            {actions ?? <DefaultActions />}
            {note ? <p className="k-tpl-note">{note}</p> : null}
          </div>
          {shot ? (
            <div className="k-showcase k-tpl-hero-shot" data-reveal>
              <BrowserFrame shot={shot.web} address={shot.address} sizes="(max-width: 860px) 92vw, 600px" priority />
              {shot.phone ? (
                <PhoneFrame shot={shot.phone} sizes="(max-width: 860px) 30vw, 160px" priority className="k-showcase-phone" />
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function DefaultActions(): React.JSX.Element {
  return (
    <div className="k-actions">
      <a className="k-btn k-btn-primary k-btn-lg" href={site.getStartedUrl}>
        Start your free trial <span aria-hidden>→</span>
      </a>
      <a className="k-btn k-btn-ghost k-btn-lg" href={site.demoUrl}>
        Book a demo
      </a>
    </div>
  );
}

/** Section heading: eyebrow, h2 and an optional line under it. */
export function SectionHead({
  id,
  eyebrow,
  title,
  lede,
  center = false,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  lede?: React.ReactNode;
  center?: boolean;
}): React.JSX.Element {
  return (
    <div className={`k-section-head${center ? ' k-section-head-center' : ''}`} data-reveal>
      {eyebrow ? <p className="k-eyebrow">{eyebrow}</p> : null}
      <h2 id={id}>{title}</h2>
      {lede ? <p>{lede}</p> : null}
    </div>
  );
}

export type Faq = { q: string; a: string };

/** The FAQ explorer (components/faq-explorer.tsx), with matching FAQ structured data. */
export function FaqSection({ faq, title = 'Questions, answered.', id = 'faq' }: { faq: Faq[]; title?: string; id?: string }): React.JSX.Element {
  return (
    <section id={id} className="k-section" aria-labelledby={`${id}-title`}>
      <JsonLd data={faqJsonLd(faq)} />
      <div className="k-container" data-reveal>
        <FaqExplorer items={faq} titleId={`${id}-title`} title={title} />
      </div>
    </section>
  );
}

/** "Keep reading": link cards to other pages on the site. Pages not live yet are skipped. */
export function RelatedPages({ hrefs, title = 'Keep reading', id = 'related' }: { hrefs: string[]; title?: string; id?: string }): React.JSX.Element | null {
  const pages = hrefs.flatMap((href): Array<Pick<SitePage, 'href' | 'label' | 'blurb' | 'image'> & { kind: string }> => {
    if (!href.startsWith('/blog/')) {
      return linkable([href]).map((p) => ({ ...p, kind: p.group === 'tools' ? 'Free tool' : p.group === 'blog' ? 'Blog' : 'Guide' }));
    }
    const a = articleMeta(href.slice('/blog/'.length));
    return a && visibleArticles().includes(a) ? [{ href, label: a.title, blurb: a.description, image: a.cover, kind: `Article · ${a.readMinutes} min read` }] : [];
  });
  if (pages.length === 0) return null;
  return (
    <section className="k-section k-tpl-related" aria-labelledby={`${id}-title`}>
      <div className="k-container">
        <SectionHead id={`${id}-title`} title={title} />
        <ul className="k-next">
          {pages.map((p, i) => (
            <li key={p.href} data-reveal style={delay(i)}>
              <a className="k-next-card" href={p.href}>
                <span className="k-next-img">{p.image ? <img src={p.image} alt="" loading="lazy" decoding="async" /> : null}</span>
                <span className="k-next-body">
                  <span className="k-next-kind">{p.kind}</span>
                  <strong>{p.label}</strong>
                  <span className="k-next-text">{p.blurb}</span>
                </span>
                <span className="k-next-arrow" aria-hidden>
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Numbered steps in a row (a column on phones). */
export function Steps({ steps }: { steps: ReadonlyArray<{ title: string; body: React.ReactNode }> }): React.JSX.Element {
  return (
    <ol className="k-page-steps">
      {steps.map((s, i) => (
        <li key={s.title} data-reveal style={delay(i)}>
          <span className="k-page-step-n" aria-hidden>
            {i + 1}
          </span>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
