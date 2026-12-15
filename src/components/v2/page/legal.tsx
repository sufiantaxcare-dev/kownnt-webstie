/*
 * Privacy policy, terms and support on the new design: a calm header with the summary,
 * then the numbered sections beside a sticky "On this page" list.
 */
import { formatDate } from '@/content/site';
import { Toc } from './toc';

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export function LegalLayout({
  title,
  lastUpdated,
  summary,
  intro,
  sections,
  eyebrow = 'Legal',
}: {
  title: string;
  lastUpdated?: string;
  summary?: React.ReactNode;
  intro?: React.ReactNode;
  sections: LegalSection[];
  eyebrow?: string;
}): React.JSX.Element {
  const toc = sections.map((s, i) => ({ id: s.id, label: `${i + 1}. ${s.title}` }));
  return (
    <div className="pg-legal">
      <header className="pg-hero pg-legal-hero" data-side="false">
        <div className="wrap">
          <div className="pg-legal-head">
            <p className="eyebrow">{eyebrow}</p>
            <h1 id="page-title" className="pg-title">
              {title}
            </h1>
            {lastUpdated ? (
              <p className="pg-legal-meta">
                Last updated <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
              </p>
            ) : null}
            {summary ? (
              <div className="pg-legal-summary">
                <h2>In short</h2>
                {summary}
              </div>
            ) : null}
            {intro}
          </div>
        </div>
      </header>
      <div className="wrap pg-legal-grid">
        <Toc items={toc} />
        <div className="prose">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>
                <a className="anchor" href={`#${s.id}`}>
                  <span className="num">{i + 1}.</span> {s.title}
                </a>
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
