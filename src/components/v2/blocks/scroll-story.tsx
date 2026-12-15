/*
 * ScrollStory (docs/PAGES_REDESIGN_PLAN_V2.md §4): a pinned app screen that changes step by step as the
 * page scrolls, with the steps listed beside it. Same look and motion as the home product tour, but any
 * screens, any number of steps, and laptop, phone or browser-window framing.
 * Desktop: pinned and scroll-driven (b-story.tsx). Phones and reduced motion: a stacked list of
 * step text and its screen (pure CSS switch, so it works without JavaScript too).
 */
import type { Shot } from '@/components/app-screens';
import { StoryPin, type StoryFrame, type StoryShot, type StoryStep } from './b-story';

export type { StoryFrame, StoryShot, StoryStep };

/** A screenshot from components/app-screens SCREENS, as a story screen. `panel` frames narrow web screens in the middle of a laptop. */
export function storyShot(shot: Shot, panel = false): StoryShot {
  return {
    src: `/screens/${shot.src}-${shot.large}.webp`,
    srcSet: `/screens/${shot.src}-${shot.small}.webp ${shot.small}w, /screens/${shot.src}-${shot.large}.webp ${shot.large}w`,
    sizes: '(max-width: 900px) 92vw, 760px',
    alt: shot.alt,
    width: shot.width,
    height: shot.height,
    panel,
  };
}

export function ScrollStory({
  id,
  eyebrow,
  title,
  lede,
  steps,
  frame = 'laptop',
  tone,
}: {
  id: string;
  eyebrow?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  steps: ReadonlyArray<StoryStep>;
  frame?: StoryFrame;
  /** Mist ground, like the home tour. */
  tone?: 'mist';
}): React.JSX.Element {
  const label = typeof title === 'string' ? title : 'Steps';
  return (
    <section className={`bk-story${tone === 'mist' ? ' sec-mist' : ''}`} id={id} aria-labelledby={`${id}-title`} data-frame={frame}>
      <div className="wrap bk-head">
        <div className="sec-head center" data-rv="">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 className="h1" id={`${id}-title`}>
            {title}
          </h2>
          {lede ? <p className="lead">{lede}</p> : null}
        </div>
      </div>

      <StoryPin steps={steps} frame={frame} label={label} />

      <div className="wrap bk-mobile">
        {steps.map((s, i) => (
          <figure key={s.title + i}>
            <div className={`bk-mshot${frame === 'phone' ? ' bk-mshot-phone' : ''}`}>
              <img src={s.shot.src} srcSet={s.shot.srcSet} sizes="(max-width: 900px) 92vw, 600px" alt={s.shot.alt} width={s.shot.width} height={s.shot.height} loading="lazy" decoding="async" />
            </div>
            <figcaption>
              <span className="bk-n num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
