/*
 * The page kit for the new design (stage 2, 14 Dec 2026): the parts every inner page is built from.
 * Same jobs as components/page-parts.tsx on the old design, drawn with the home page's style
 * (app/(v2)/v2.css + pages.css). Server components: no JavaScript reaches the browser from here.
 */
import { site, prices } from '@/content/site';
import { linkable, type SitePage } from '@/content/pages';
import { articleMeta, visibleArticles } from '@/content/blog';
import { breadcrumbTrail, faqJsonLd, type Crumb } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import type { Shot } from '@/components/app-screens';
import { Motifs, type MotifName } from './motifs';

export type { MotifName };

/** Words that rise one after another (like the home headings). Screen readers get the h1's own text. */
export function Words({ text, from = 0 }: { text: string; from?: number }): React.JSX.Element {
  const parts = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {parts.map((w, i) => (
        <span key={i}>
          {i > 0 ? ' ' : null}
          <span className="wm2">
            <span className="wi" style={{ '--i': from + i } as React.CSSProperties}>
              {w}
            </span>
          </span>
        </span>
      ))}
    </>
  );
}

/** Stagger for reveal blocks: the i-th item waits a little longer. */
export const delay = (i: number): React.CSSProperties => ({ '--d': `${Math.min(i, 8) * 0.08}s` }) as React.CSSProperties;

/** A sprite icon (components/v2/sprite.tsx). */
export function Ico({ id, className = 'ico' }: { id: string; className?: string }): React.JSX.Element {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  );
}

/** A screenshot offered at both widths, so phones download the small one. */
export function ScreenImg({ shot, sizes, priority = false, decorative = false }: { shot: Shot; sizes: string; priority?: boolean; decorative?: boolean }): React.JSX.Element {
  return (
    <img
      src={`/screens/${shot.src}-${shot.small}.webp`}
      srcSet={`/screens/${shot.src}-${shot.small}.webp ${shot.small}w, /screens/${shot.src}-${shot.large}.webp ${shot.large}w`}
      sizes={sizes}
      width={shot.width}
      height={shot.height}
      alt={decorative ? '' : shot.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}

/** Web app screen in a light browser window. */
export function WebShot({ shot, sizes, priority, address = 'app.kownt.ai' }: { shot: Shot; sizes: string; priority?: boolean; address?: string }): React.JSX.Element {
  return (
    <figure className="wshot">
      <div className="wshot-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{address}</span>
      </div>
      <ScreenImg shot={shot} sizes={sizes} priority={priority} />
    </figure>
  );
}

/** Phone app screen in the same iPhone frame as the home page. `w` is the phone's width in CSS. */
export function PhoneShot({ shot, sizes, priority, w, className }: { shot: Shot; sizes: string; priority?: boolean; w?: string; className?: string }): React.JSX.Element {
  return (
    <figure className={`iphone${className ? ` ${className}` : ''}`} style={w ? ({ '--w': w } as React.CSSProperties) : undefined}>
      <div className="scr">
        <div className="sb" aria-hidden="true">
          <span>9:41</span>
          <span className="bat">
            <i />
          </span>
        </div>
        <div className="stack">
          <ScreenImg shot={shot} sizes={sizes} priority={priority} />
        </div>
      </div>
    </figure>
  );
}

/** "Home / Blog / This article", plus the same trail as structured data. The last crumb is this page. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }): React.JSX.Element {
  return (
    <>
      <JsonLd data={breadcrumbTrail(trail)} />
      <nav className="crumbs" aria-label="Breadcrumb">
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
 * Pages that are built but not approved keep their list of things to check before publishing here, in the code.
 * Nothing is shown on the page (the owner asked for the yellow banner to go, 15 Dec 2026). Draft pages still stay
 * out of Google and the live menus through their page status.
 */
export function DraftNote(_props: { checks: string[] }): null {
  return null;
}

export function DefaultActions(): React.JSX.Element {
  return (
    <div className="cta-row">
      <a className="btn btn-primary" href={site.getStartedUrl}>
        Start free trial <Ico id="i-arrow" />
      </a>
      <a className="btn btn-ghost" href={site.demoUrl}>
        Book a demo
      </a>
    </div>
  );
}

/** The usual small print under the buttons. */
export function TrialTicks(): React.JSX.Element {
  return (
    <ul className="ticks">
      <li>
        <Ico id="i-check" />
        {site.pricing.trialDays}-day free trial
      </li>
      <li>
        <Ico id="i-check" />
        No card needed
      </li>
      <li>
        <Ico id="i-check" />
        {prices.perBusiness} + VAT a month
      </li>
    </ul>
  );
}

export type HeroProps = {
  eyebrow?: string;
  /** First line of the heading. */
  title: string;
  /** Second line, in slate, like the home page's "While you run the salon." */
  highlight?: string;
  lede: React.ReactNode;
  /** A web screen, optionally with a phone in front of its corner. */
  shot?: { web: Shot; phone?: Shot; address?: string };
  /** Anything else to show on the right instead of a screen. */
  art?: React.ReactNode;
  actions?: React.ReactNode;
  note?: React.ReactNode;
  trail?: Crumb[];
  /** Background line drawings (first on the left, second on the right). See motifs.tsx. */
  motif?: ReadonlyArray<MotifName>;
  /** The home page's flowing ribbon behind the hero. */
  ribbon?: boolean;
};

/** Page header: words on the left and a real app screen on the right, or centred words when there is none. */
export function PageHero({ eyebrow, title, highlight, lede, shot, art, actions, note, trail, motif, ribbon }: HeroProps): React.JSX.Element {
  const side = Boolean(shot || art);
  const first = title.split(/\s+/).filter(Boolean).length;
  return (
    <section className="pg-hero has-deco" aria-labelledby="page-title" data-side={side ? 'true' : 'false'}>
      {motif || ribbon ? <Motifs names={motif ?? []} ribbon={ribbon} /> : null}
      <div className="wrap">
        {trail ? <Breadcrumbs trail={trail} /> : null}
        <div className="pg-hero-grid">
          <div className="pg-hero-copy">
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <h1 id="page-title" className="pg-title split" data-split="">
              <Words text={title} />
              {highlight ? (
                <>
                  {' '}
                  <span className="pg-title-2">
                    <Words text={highlight} from={first} />
                  </span>
                </>
              ) : null}
            </h1>
            <div className="lead">{lede}</div>
            {actions === undefined ? <DefaultActions /> : actions}
            {note ? <div className="pg-note">{note}</div> : null}
          </div>
          {shot ? (
            <div className="pg-hero-art" data-rv="" data-drift="">
              <WebShot shot={shot.web} address={shot.address} sizes="(max-width: 960px) 92vw, 640px" priority />
              {shot.phone ? <PhoneShot shot={shot.phone} sizes="(max-width: 960px) 34vw, 180px" priority className="pg-hero-phone" /> : null}
            </div>
          ) : art ? (
            <div className="pg-hero-art" data-rv="" data-drift="">
              {art}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** A page section. `tone="mist"` gives it the soft blue-grey ground, as on the home page. */
export function Section({
  id,
  labelledBy,
  tone,
  className,
  motif,
  children,
}: {
  id?: string;
  labelledBy?: string;
  tone?: 'mist';
  className?: string;
  /** Faint background drawings for this band. */
  motif?: ReadonlyArray<MotifName>;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section id={id} className={`sec pg-sec${tone === 'mist' ? ' sec-mist' : ''}${motif ? ' has-deco pg-sec-deco' : ''}${className ? ` ${className}` : ''}`} aria-labelledby={labelledBy}>
      {motif ? <Motifs names={motif} /> : null}
      <div className="wrap">{children}</div>
    </section>
  );
}

/** Section heading: eyebrow, heading and an optional line under it. */
export function SectionHead({
  id,
  eyebrow,
  title,
  lede,
  center = false,
}: {
  id: string;
  eyebrow?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  center?: boolean;
}): React.JSX.Element {
  return (
    <div className={`sec-head${center ? ' center' : ''}`} data-rv="">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="h1" id={id}>
        {title}
      </h2>
      {lede ? <p className="lead">{lede}</p> : null}
    </div>
  );
}

export type Card = { title: string; body: React.ReactNode; icon?: React.ReactNode; href?: string; link?: string };

/** A grid of plain cards (two or three across, one on phones). */
export function Cards({ items, cols = 3 }: { items: ReadonlyArray<Card>; cols?: 2 | 3 | 4 }): React.JSX.Element {
  return (
    <ul className="pg-cards" data-cols={cols}>
      {items.map((c, i) => (
        <li key={c.title} className="pg-card" data-rv="" data-glow="" style={delay(i)}>
          {c.icon ? <span className="pg-card-ico">{c.icon}</span> : null}
          <h3 className="h2">{c.title}</h3>
          <div className="pg-card-body">{c.body}</div>
          {c.href ? (
            <a className="link blue" href={c.href}>
              {c.link ?? 'Find out more'} <Ico id="i-arrow" />
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** A list with green ticks. */
export function CheckList({ items, cols = 1 }: { items: ReadonlyArray<React.ReactNode>; cols?: 1 | 2 | 3 }): React.JSX.Element {
  return (
    <ul className="pg-checks" data-cols={cols}>
      {items.map((t, i) => (
        <li key={i}>
          <Ico id="i-check" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Numbered steps in a row (a column on phones). */
export function Steps({ steps }: { steps: ReadonlyArray<{ title: string; body: React.ReactNode }> }): React.JSX.Element {
  return (
    <ol className="pg-steps">
      {steps.map((s, i) => (
        <li key={s.title} data-rv="" style={delay(i)}>
          <span className="pg-step-n" aria-hidden="true">
            {i + 1}
          </span>
          <h3 className="h2">{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Words on one side, a picture (screen, phone or photo) on the other. */
export function Split({ art, children, flip = false }: { art: React.ReactNode; children: React.ReactNode; flip?: boolean }): React.JSX.Element {
  return (
    <div className="pg-split" data-flip={flip ? 'true' : 'false'}>
      <div className="pg-split-copy" data-rv="">
        {children}
      </div>
      <div className="pg-split-art" data-rv="" style={delay(1)}>
        {art}
      </div>
    </div>
  );
}

export type Faq = { q: string; a: React.ReactNode };

/** Questions that open one at a time, like the home FAQ. Plain-text answers also go out as FAQ structured data. */
export function FaqList({ items }: { items: ReadonlyArray<Faq> }): React.JSX.Element {
  return (
    <div className="pg-faq">
      {items.map((f, i) => (
        <details key={f.q} name="pg-faq" data-rv="" style={delay(i)}>
          <summary>
            <span className="pg-faq-n num">{String(i + 1).padStart(2, '0')}</span>
            <span className="pg-faq-q">{f.q}</span>
            <Ico id="i-plus" className="ico pg-faq-x" />
          </summary>
          <div className="pg-faq-a">{typeof f.a === 'string' ? <p>{f.a}</p> : f.a}</div>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({
  faq,
  title = 'Questions, answered.',
  id = 'faq',
  lede,
  tone,
}: {
  faq: ReadonlyArray<{ q: string; a: string }>;
  title?: string;
  id?: string;
  lede?: React.ReactNode;
  tone?: 'mist';
}): React.JSX.Element {
  return (
    <Section id={id} labelledBy={`${id}-title`} tone={tone} className="pg-faq-sec">
      <JsonLd data={faqJsonLd([...faq])} />
      <div className="pg-faq-grid">
        <SectionHead id={`${id}-title`} eyebrow="FAQ" title={title} lede={lede ?? <>Something else? Email <a href={`mailto:${site.email}`}>{site.email}</a> and an accountant will answer.</>} />
        <FaqList items={faq} />
      </div>
    </Section>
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
    <Section labelledBy={`${id}-title`} tone="mist">
      <SectionHead id={`${id}-title`} title={title} />
      <ul className="pg-next">
        {pages.map((p, i) => (
          <li key={p.href} data-rv="" style={delay(i)}>
            <a href={p.href}>
              <span className="pg-next-img">{p.image ? <img src={p.image} alt="" loading="lazy" decoding="async" /> : null}</span>
              <span className="pg-next-body">
                <span className="pg-next-kind">{p.kind}</span>
                <strong>{p.label}</strong>
                <span className="pg-next-text">{p.blurb}</span>
                <span className="link blue">
                  Read more <Ico id="i-arrow" />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Where a store badge goes: the store once the app is approved, the app page until then. */
const storeHref = (url: string | null | undefined): string => url ?? '/app';

/** The navy closing band from the home page, with its own words. */
export function CloseBand({
  title = 'Spend less time on the books.',
  accent = 'Start today.',
  text = 'Connect your bank, and kownt.ai sorts the first lines in minutes. Free for 30 days.',
  id = 'close-title',
}: {
  title?: string;
  accent?: string;
  text?: string;
  id?: string;
}): React.JSX.Element {
  return (
    <section className="sec close pg-close" aria-labelledby={id}>
      <div className="wrap">
        <div className="close-copy">
          <h2 className="h1" id={id} data-rv="">
            {title} {accent ? <span style={{ color: 'var(--on-navy2)' }}>{accent}</span> : null}
          </h2>
          <p className="lead" data-rv="">
            {text}
          </p>
          <div className="cta-row" data-rv="">
            <a className="btn btn-light" href={site.getStartedUrl}>
              Start free trial <Ico id="i-arrow" />
            </a>
            <a className="btn pg-btn-navy" href={site.demoUrl}>
              Book a demo
            </a>
          </div>
          <ul className="ticks" data-rv="">
            <li>
              <Ico id="i-check" />
              No card needed
            </li>
            <li>
              <Ico id="i-check" />
              Cancel any time
            </li>
            <li>
              <Ico id="i-check" />
              UK support from accountants
            </li>
          </ul>
          <div data-rv="">
            <p style={{ fontSize: '14px', color: 'var(--on-navy2)' }}>
              Also on your phone <span className="soon-tag soon-only">Coming soon</span>
            </p>
            <div className="badges">
              <a className="badge as" href={storeHref(site.appStoreUrl)} aria-label="Download on the App Store">
                <img src="/img/badge-app-store.svg" alt="Download on the App Store" width="120" height="40" />
              </a>
              <a className="badge gp" href={storeHref(site.playStoreUrl)} aria-label="Get it on Google Play">
                <img src="/img/badge-google-play.png" alt="Get it on Google Play" width="646" height="250" />
              </a>
            </div>
          </div>
        </div>
        <div className="close-art">
          <div className="ph" data-wipe="">
            <img src="/img/owner.webp" alt="A business owner at a café table with his laptop" width="960" height="1000" loading="lazy" />
          </div>
          <div className="iphone">
            <div className="scr">
              <div className="sb" aria-hidden="true">
                <span>9:41</span>
                <span className="bat">
                  <i />
                </span>
              </div>
              <div className="stack">
                <img className="live-shot" src="/img/phone-home-mobile.jpg" alt="App home screen: cash in the bank and what needs doing" width="498" height="1080" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
