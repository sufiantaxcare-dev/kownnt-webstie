/*
 * Wraps the legal layout (components/v2/page/legal.tsx) with the design layer from
 * docs/PAGES_DESIGN_PLAN.md: a faint motif behind the header, an optional reading line,
 * a copy-link button beside every section heading and a back-to-top button.
 * The legal text itself is untouched.
 */
import { Motifs, type MotifName } from '@/components/v2/page/motifs';
import { ReadingAids } from './reading-aids';

export function LegalPage({
  motif,
  faint = false,
  reading = false,
  children,
}: {
  motif: ReadonlyArray<MotifName>;
  /** Very quiet drawings, for the privacy policy and terms. */
  faint?: boolean;
  /** Show the reading line and "x min left" (long pages). */
  reading?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className={`lg-page${faint ? ' lg-faint' : ''}`} data-read={reading ? '' : undefined}>
      <div className="lg-motif">
        <Motifs names={motif} />
      </div>
      {reading ? (
        <div className="readline" data-readline="" data-minutes="" aria-hidden="true">
          <i />
          <span data-readleft="" />
        </div>
      ) : null}
      {children}
      <ReadingAids />
    </div>
  );
}
