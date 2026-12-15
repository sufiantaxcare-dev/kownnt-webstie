/*
 * PlanCards (docs/PAGES_REDESIGN_PLAN_V2.md, Phase 1, group C): the home page's plan cards. £19 counts up,
 * a businesses stepper, the firm clients slider, the moving border on the main plan, and the trial line.
 * Prices come from content/site.ts (site.pricing) on the server; the maths is lib/price-calc.ts.
 * `variant="short"` shows only the business plan, with a line for accountants.
 * Styles: v2.css (.plans, .plan) and blocks-c.css (.bk-plans). Tests: tests/site/blocks-c.test.mjs.
 */
import { site } from '@/content/site';
import { CPlanCards } from './c-plan-cards';

export function PlanCards({
  id,
  variant = 'full',
  eyebrow = 'Pricing',
  title = (
    <>
      One simple price. <span className="mute">Every feature.</span>
    </>
  ),
  firmHref = '/accountants',
  tone,
}: {
  id: string;
  variant?: 'full' | 'short';
  eyebrow?: string;
  /** Heading. Pass `null` for none. */
  title?: React.ReactNode | null;
  /** Where "Talk to us" on the firm card goes. */
  firmHref?: string;
  tone?: 'mist';
}): React.JSX.Element {
  const head = title !== null;
  return (
    <section
      id={id}
      className={`sec pg-sec bk-plans${tone === 'mist' ? ' sec-mist' : ''}`}
      data-variant={variant}
      aria-labelledby={head ? `${id}-title` : undefined}
      aria-label={head ? undefined : 'Pricing'}
    >
      <div className="wrap">
        {head ? (
          <div className="sec-head center">
            <span className="eyebrow" data-rv="">
              {eyebrow}
            </span>
            <h2 className="h1" id={`${id}-title`} data-rv="">
              {title}
            </h2>
          </div>
        ) : null}
        <CPlanCards variant={variant} pricing={{ perBusinessPence: site.pricing.perBusinessPence, vatPercent: site.pricing.vatPercent, partnerDiscountPercent: site.pricing.partnerDiscountPercent, trialDays: site.pricing.trialDays }} startUrl={site.getStartedUrl} firmHref={firmHref} />
      </div>
    </section>
  );
}
