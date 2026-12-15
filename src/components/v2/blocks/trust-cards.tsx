/*
 * TrustCards (docs/PAGES_REDESIGN_PLAN_V2.md, Phase 1, group C): the home page's security cards, each with
 * its live demo: encryption scramble, read-only bank, two-step code ring, audit trail with a flagged edit.
 * Pick any of the four with `cards`. Styles: v2.css (.facts, .fact, .fx) and blocks-c.css (.bk-trust).
 * Tests: tests/site/blocks-c.test.mjs.
 */
import { CTrustCards, type TrustCard } from './c-trust-cards';

export type { TrustCard };

export function TrustCards({
  id,
  cards = ['encrypted', 'bank', 'twostep', 'audit'],
  title = (
    <>
      Your books are safe. <span className="mute">Here is how.</span>
    </>
  ),
  eyebrow = 'Security',
  lede,
  tone = 'mist',
}: {
  id: string;
  /** Which cards to show, in this order. */
  cards?: ReadonlyArray<TrustCard>;
  /** Heading. Pass `null` for no heading (the cards then follow the section above). */
  title?: React.ReactNode | null;
  eyebrow?: string;
  lede?: React.ReactNode;
  tone?: 'mist' | 'white';
}): React.JSX.Element {
  const head = title !== null;
  return (
    <section
      id={id}
      className={`sec pg-sec bk-trust${tone === 'mist' ? ' sec-mist' : ''}${head ? '' : ' bk-trust-bare'}`}
      aria-labelledby={head ? `${id}-title` : undefined}
      aria-label={head ? undefined : 'How your books are kept safe'}
    >
      <div className="wrap">
        {head ? (
          <div className="sec-head">
            <span className="eyebrow" data-rv="">
              {eyebrow}
            </span>
            <h2 className="h1" id={`${id}-title`} data-rv="">
              {title}
            </h2>
            {lede ? (
              <p className="lead" data-rv="">
                {lede}
              </p>
            ) : null}
          </div>
        ) : null}
        <CTrustCards cards={cards} />
      </div>
    </section>
  );
}
