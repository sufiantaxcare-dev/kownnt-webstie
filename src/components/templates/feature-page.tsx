/*
 * Template 2: feature page (AI bookkeeping, receipts, invoicing, VAT, AI accountant, reports).
 * Header with a real screen, three picture-and-text rows, three steps, the other features, FAQ.
 */
import { pagesIn } from '@/content/pages';
import { CtaPanel } from '../cta-band';
import { DraftNote, FaqSection, PageHero, SectionHead, Steps, delay, type Faq, type HeroProps } from '../page-parts';

export type FeatureRow = {
  eyebrow: string;
  title: string;
  body: string;
  ticks: string[];
  /** The picture: a real screen (Screen/BrowserFrame) or a small HTML mock-up. Decorative. */
  visual: React.ReactNode;
};

export type FeaturePageProps = {
  path: string;
  draftChecks?: string[];
  hero: HeroProps;
  rows: FeatureRow[];
  steps: { title: string; items: Array<{ title: string; body: string }> };
  faq: Faq[];
};

export function FeaturePage({ path, draftChecks, hero, rows, steps, faq }: FeaturePageProps): React.JSX.Element {
  const others = pagesIn('features').filter((p) => p.href !== path);
  return (
    <div className="k-tpl">
      {draftChecks ? <DraftNote checks={draftChecks} /> : null}
      <PageHero {...hero} />

      {rows.map((r, i) => (
        <section key={r.title} className="k-section k-tpl-row" aria-labelledby={`row-${i}`}>
          <div className={`k-container k-row${i % 2 ? ' k-row-flip' : ''}`}>
            <div data-reveal>
              <p className="k-eyebrow">{r.eyebrow}</p>
              <h2 id={`row-${i}`}>{r.title}</h2>
              <p className="k-muted">{r.body}</p>
              <ul className="k-ticks k-ticks-lg">
                {r.ticks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div data-reveal style={delay(2)} aria-hidden>
              {r.visual}
            </div>
          </div>
        </section>
      ))}

      <section className="k-section k-section-sunken" aria-labelledby="steps-title">
        <div className="k-container">
          <SectionHead id="steps-title" eyebrow="How it works" title={steps.title} center />
          <Steps steps={steps.items} />
        </div>
      </section>

      {others.length > 0 ? (
        <section className="k-section" aria-labelledby="others-title">
          <div className="k-container">
            <SectionHead id="others-title" eyebrow="Also in kownt.ai" title="Works with everything else." />
            <ul className="k-links">
              {others.map((p, i) => (
                <li key={p.href} data-reveal style={delay(i)}>
                  <a className="k-card k-link-card" href={p.href}>
                    <h3>
                      {p.label} <span aria-hidden>→</span>
                    </h3>
                    <p>{p.blurb}</p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <FaqSection faq={faq} />
      <CtaPanel />
    </div>
  );
}
