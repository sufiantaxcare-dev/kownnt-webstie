/*
 * PeopleSplit (docs/PAGES_REDESIGN_PLAN_V2.md §4): a large photo of the people a page is for, opening out
 * when seen, with an app chip floating on it (and optionally a phone at its corner), words beside it.
 * Like the art in the home page's "who it's for" and closing bands. Put it inside a Section.
 */
import { picImg, type Pic } from './a-pic';

export type Photo = { src: string; width: number; height: number; alt: string; /** CSS object-position, e.g. "60% 40%". */ focus?: string };

export function PeopleSplit({
  photo,
  chip,
  phone,
  flip = false,
  children,
}: {
  photo: Photo;
  /** Floats on the photo's lower corner. Use StageChip / StageBar from stage-hero.tsx. */
  chip?: React.ReactNode;
  /** A phone screen standing at the photo's other corner. */
  phone?: Pic;
  /** Photo on the right instead of the left. */
  flip?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="bk-people" data-block="people-split" data-flip={flip ? 'true' : 'false'}>
      <div className="bk-people-art">
        <div className="bk-people-photo" data-wipe="" data-clip="">
          <img src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" style={photo.focus ? { objectPosition: photo.focus } : undefined} />
        </div>
        {phone ? (
          <div className="bk-people-phone" data-rv="" style={{ '--d': '.35s' } as React.CSSProperties}>
            <div className="iphone">
              <div className="scr">
                <div className="sb" aria-hidden="true">
                  <span>9:41</span>
                  <span className="bat">
                    <i />
                  </span>
                </div>
                <div className="stack">{picImg(phone, '(max-width: 900px) 30vw, 180px')}</div>
              </div>
            </div>
          </div>
        ) : null}
        {chip ? (
          <div className="float bk-people-chip" data-rv="" style={{ '--d': '.5s' } as React.CSSProperties}>
            {chip}
          </div>
        ) : null}
      </div>
      <div className="bk-people-copy" data-rv="">
        {children}
      </div>
    </div>
  );
}
