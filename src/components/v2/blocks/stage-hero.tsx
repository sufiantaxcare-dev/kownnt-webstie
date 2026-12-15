/*
 * StageHero (docs/PAGES_REDESIGN_PLAN_V2.md §4): the home page's "stage" hero for any page.
 * Centred words on the hero wash, then a laptop with a real web screen, an iPhone in front of its right
 * corner and two floating chips. The lid opens and the art rises when seen (PageMotion adds "in");
 * with reduced motion everything is simply there. Server component: no JavaScript of its own.
 */
import { Breadcrumbs, DefaultActions, Ico, type MotifName } from '@/components/v2/page/parts';
import { Motifs } from '@/components/v2/page/motifs';
import type { Crumb } from '@/lib/seo';

import { picImg, type Pic } from './a-pic';

export { picImg, type Pic };

/** A floating chip: an icon tile, a bold line and a small line (like "Supplier Bill Run · added to Sundry"). */
export function StageChip({ icon = 'i-check', tone = 'ok', title, note }: { icon?: string; tone?: 'ok' | 'blue'; title: React.ReactNode; note?: React.ReactNode }): React.JSX.Element {
  return (
    <div className="chip">
      <span className={`ci ${tone}`}>
        <Ico id={icon} />
      </span>
      <span>
        <b>{title}</b>
        {note ? <small className="num">{note}</small> : null}
      </span>
    </div>
  );
}

/** A floating progress chip: a title, a figure, a bar and a small line (like "In the books 96%"). */
export function StageBar({ title, value, pct, note }: { title: React.ReactNode; value: React.ReactNode; pct: number; note?: React.ReactNode }): React.JSX.Element {
  return (
    <div className="chip bk-chip-bar">
      <div className="row">
        <b>{title}</b>
        <b className="num">{value}</b>
      </div>
      <div className="bar">
        <i style={{ '--v': `${Math.max(0, Math.min(100, pct))}%` } as React.CSSProperties} />
      </div>
      {note ? <small className="num">{note}</small> : null}
    </div>
  );
}

function Words({ text, from = 0 }: { text: string; from?: number }): React.JSX.Element {
  return (
    <>
      {text
        .split(/\s+/)
        .filter(Boolean)
        .map((w, i) => (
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

export type StageHeroProps = {
  eyebrow?: string;
  /** A short trust line in a pill above the heading (like "Built by Tax Care, a UK accounting firm"). */
  proofline?: React.ReactNode;
  title: string;
  /** Second line, in slate. */
  highlight?: string;
  lede: React.ReactNode;
  /** Buttons; leave out for "Start free trial" + "Book a demo", or pass null for none. */
  actions?: React.ReactNode;
  /** Small ticks under the buttons. */
  ticks?: ReadonlyArray<React.ReactNode>;
  trail?: Crumb[];
  motif?: ReadonlyArray<MotifName>;
  /** The web app screen inside the laptop. */
  web: Pic;
  /** The phone app screen in front of the laptop's corner. */
  phone?: Pic;
  /** Up to two floating chips: [top right, bottom left]. Use StageChip / StageBar. */
  chips?: [React.ReactNode?, React.ReactNode?];
  /** The heading level: h1 on a page, h2 when shown inside another page (the design gallery). */
  as?: 'h1' | 'h2';
  id?: string;
};

export function StageHero({ eyebrow, proofline, title, highlight, lede, actions, ticks, trail, motif, web, phone, chips, as = 'h1', id = 'page-title' }: StageHeroProps): React.JSX.Element {
  const H = as;
  const first = title.split(/\s+/).filter(Boolean).length;
  return (
    <section className="bk-stage has-deco" data-block="stage-hero" aria-labelledby={id}>
      {motif ? <Motifs names={motif} ribbon /> : null}
      <div className="wrap">
        {trail ? <Breadcrumbs trail={trail} /> : null}
        <div className="bk-stage-copy">
          {proofline ? (
            <span className="proofline" data-rv="">
              <span className="dot">
                <Ico id="i-shield" />
              </span>
              {proofline}
            </span>
          ) : null}
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <H id={id} className="bk-stage-title split" data-split="">
            <Words text={title} />
            {highlight ? (
              <>
                {' '}
                <span className="bk-stage-title-2">
                  <Words text={highlight} from={first} />
                </span>
              </>
            ) : null}
          </H>
          <div className="lead" data-rv="" style={{ '--d': '.2s' } as React.CSSProperties}>
            {lede}
          </div>
          {actions === undefined ? (
            <div data-rv="" style={{ '--d': '.3s' } as React.CSSProperties}>
              <DefaultActions />
            </div>
          ) : actions ? (
            <div data-rv="" style={{ '--d': '.3s' } as React.CSSProperties}>
              {actions}
            </div>
          ) : null}
          {ticks && ticks.length ? (
            <ul className="ticks" data-rv="" style={{ '--d': '.4s' } as React.CSSProperties}>
              {ticks.map((t, i) => (
                <li key={i}>
                  <Ico id="i-check" />
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="bk-stage-art" data-rv="" data-drift="" style={{ '--d': '.25s' } as React.CSSProperties}>
          <div className="bk-laptop">
            <div className="lid">
              <div className="lscr">{picImg(web, '(max-width: 960px) 92vw, 900px', true, { 'data-on': 'true' } as React.ImgHTMLAttributes<HTMLImageElement>)}</div>
            </div>
            <div className="lbase" />
          </div>
          {phone ? (
            <div className="bk-stage-phone">
              <div className="iphone">
                <div className="scr">
                  <div className="sb" aria-hidden="true">
                    <span>9:41</span>
                    <span className="bat">
                      <i />
                    </span>
                  </div>
                  <div className="stack">{picImg(phone, '(max-width: 960px) 30vw, 220px', true)}</div>
                </div>
              </div>
            </div>
          ) : null}
          {chips?.[0] ? <div className="float bk-chip bk-chip-a">{chips[0]}</div> : null}
          {chips?.[1] ? <div className="float bk-chip bk-chip-b">{chips[1]}</div> : null}
        </div>
      </div>
    </section>
  );
}
