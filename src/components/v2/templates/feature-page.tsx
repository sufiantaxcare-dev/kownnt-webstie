/*
 * Template 2 on the new design: feature page (AI bookkeeping, receipts, invoicing, VAT, AI accountant, reports).
 * Header with a real screen, three picture-and-text rows, three steps, the other features, FAQ, close.
 * Same props as components/templates/feature-page.tsx.
 */
import { pagesIn } from '@/content/pages';
import { CloseBand, DraftNote, FaqSection, Ico, PageHero, Section, SectionHead, Steps, delay, type HeroProps } from '../page/parts';

export type FeatureRow = {
  eyebrow: string;
  title: string;
  body: string;
  ticks: string[];
  /** The picture: a real screen or a small HTML mock-up. Decorative unless `interactive`. */
  visual: React.ReactNode;
  /** The visual is something to try (a demo), so screen readers and keyboards must reach it. */
  interactive?: boolean;
};

export type FeaturePageProps = {
  path: string;
  draftChecks?: string[];
  hero: HeroProps;
  rows: FeatureRow[];
  steps: { title: string; items: Array<{ title: string; body: string }> };
  faq: Array<{ q: string; a: string }>;
};

export function FeaturePage({ path, draftChecks, hero, rows, steps, faq }: FeaturePageProps): React.JSX.Element {
  const others = pagesIn('features').filter((p) => p.href !== path);
  return (
    <>
      {draftChecks ? <DraftNote checks={draftChecks} /> : null}
      <PageHero {...hero} />

      {rows.map((r, i) => (
        <Section key={r.title} labelledBy={`row-${i}`} tone={i % 2 ? 'mist' : undefined} className="tp-row-sec">
          <div className="pg-split" data-flip={i % 2 ? 'true' : 'false'}>
            <div className="pg-split-copy" data-rv="">
              <p className="eyebrow">{r.eyebrow}</p>
              <h2 className="h1" id={`row-${i}`}>
                {r.title}
              </h2>
              <p className="lead">{r.body}</p>
              <ul className="pg-checks tp-ticks">
                {r.ticks.map((t) => (
                  <li key={t}>
                    <Ico id="i-check" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pg-split-art" data-rv="" style={delay(1)} aria-hidden={r.interactive ? undefined : true}>
              {r.visual}
            </div>
          </div>
        </Section>
      ))}

      <Section labelledBy="steps-title" tone={rows.length % 2 ? 'mist' : undefined}>
        <SectionHead id="steps-title" eyebrow="How it works" title={steps.title} center />
        <Steps steps={steps.items} />
      </Section>

      {others.length > 0 ? (
        <Section labelledBy="others-title" tone={rows.length % 2 ? undefined : 'mist'}>
          <SectionHead id="others-title" eyebrow="Also in kownt.ai" title="Works with everything else." />
          <ul className="tp-links">
            {others.map((p, i) => (
              <li key={p.href} data-rv="" style={delay(i)}>
                <a href={p.href}>
                  <strong>{p.label}</strong>
                  <span>{p.blurb}</span>
                  <Ico id="i-arrow" />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <FaqSection faq={faq} tone={(rows.length + (others.length > 0 ? 1 : 0)) % 2 ? undefined : 'mist'} />
      <CloseBand />
    </>
  );
}
