/*
 * NavyBand (docs/PAGES_REDESIGN_PLAN_V2.md §4): the home page's navy app band for any page. Navy ground,
 * the brand ribbon, steps on the left and a real phone on the right whose screen swipes along as you scroll
 * (wide screens) or as you tap a step (phones, reduced motion). One per page is the plan, but several work.
 */
import { BandStage, type BandScreen } from './a-band';

export type { BandScreen };

export function NavyBand({ eyebrow, title, text, screens, cta }: { eyebrow?: string; title: string; text?: React.ReactNode; screens: ReadonlyArray<BandScreen>; cta?: React.ReactNode }): React.JSX.Element {
  return (
    <section className="bk-band has-deco" data-block="navy-band" aria-label={title}>
      <div className="deco" aria-hidden="true">
        <svg className="ribbon bk-band-ribbon" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ribBk" x1="0" x2="1">
              <stop offset="0" stopColor="#0569d6" />
              <stop offset=".55" stopColor="#5aa9ff" />
              <stop offset="1" stopColor="#22c3a6" />
            </linearGradient>
          </defs>
          <g className="rib-drift">
            <path className="rib-wide" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribBk)" />
            <path className="rib-line" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribBk)" />
            <path className="rib-flow" d="M-120 480 C 220 340, 440 620, 780 440 S 1280 220, 1580 300" stroke="url(#ribBk)" />
            <path className="rib-thin" d="M-120 360 C 180 220, 400 500, 740 320 S 1240 100, 1580 180" stroke="url(#ribBk)" />
          </g>
        </svg>
      </div>
      <BandStage eyebrow={eyebrow} title={title} text={text} screens={screens} cta={cta} />
    </section>
  );
}
