/*
 * Template 3: comparison page (vs Xero, QuickBooks, FreeAgent, Sage).
 * Short summary first, a grouped table with a "last checked" date and sources,
 * an honest "where they are stronger", how to switch, FAQ.
 * No star ratings or scores: every cell is a fact someone can check.
 */
import { formatDate } from '@/content/site';
import { CtaPanel } from '../cta-band';
import { DraftNote, FaqSection, PageHero, SectionHead, Steps, delay, type Faq, type HeroProps } from '../page-parts';

/** true = yes, false = no, a string = the detail (a price, "Add-on", "Prepare only"). */
export type Cell = boolean | string;

export type ComparePageProps = {
  draftChecks?: string[];
  hero: HeroProps;
  them: string;
  lastChecked: string;
  summary: { us: { bestFor: string; points: string[] }; them: { bestFor: string; points: string[] } };
  table: Array<{ group: string; rows: Array<{ feature: string; us: Cell; them: Cell }> }>;
  /** Where the other product is the better choice. Honest, or the page is worthless. */
  theyWin: Array<{ title: string; body: string }>;
  switchSteps: Array<{ title: string; body: string }>;
  sources: Array<{ label: string; url: string }>;
  faq: Faq[];
};

function CellView({ value }: { value: Cell }): React.JSX.Element {
  if (value === true)
    return (
      <span className="k-cell-yes">
        <span aria-hidden>✓</span>
        <span className="k-sr">Yes</span>
      </span>
    );
  if (value === false)
    return (
      <span className="k-cell-no">
        <span aria-hidden>–</span>
        <span className="k-sr">No</span>
      </span>
    );
  if (/to confirm/i.test(value)) return <span className="k-chip-tag k-chip-warn">{value}</span>;
  return <span>{value}</span>;
}

export function ComparePage(p: ComparePageProps): React.JSX.Element {
  return (
    <div className="k-tpl">
      {p.draftChecks ? <DraftNote checks={p.draftChecks} /> : null}
      <PageHero {...p.hero} />

      <section className="k-section k-tpl-summary" aria-labelledby="summary-title">
        <div className="k-container">
          <SectionHead id="summary-title" eyebrow="The short version" title="Which one is right for you?" />
          <div className="k-vs">
            {(
              [
                ['kownt.ai', p.summary.us, true],
                [p.them, p.summary.them, false],
              ] as const
            ).map(([name, s, ours], i) => (
              <article key={name} className={`k-card k-vs-card${ours ? ' k-vs-ours' : ''}`} data-reveal style={delay(i)}>
                <h3>{name}</h3>
                <p className="k-vs-best">
                  <span>Best for</span> {s.bestFor}
                </p>
                <ul className="k-ticks">
                  {s.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="k-section k-section-sunken" aria-labelledby="table-title">
        <div className="k-container">
          <SectionHead
            id="table-title"
            eyebrow="Side by side"
            title="Feature by feature."
            lede={
              <>
                Last checked <time dateTime={p.lastChecked}>{formatDate(p.lastChecked)}</time> from each company’s own
                public pages. Prices exclude VAT. Spotted something out of date? Tell us and we’ll fix it.
              </>
            }
          />
          <div className="k-table-wrap k-compare" data-reveal>
            <table>
              <caption className="k-sr">kownt.ai compared with {p.them}</caption>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">kownt.ai</th>
                  <th scope="col">{p.them}</th>
                </tr>
              </thead>
              {p.table.map((g) => (
                <tbody key={g.group}>
                  <tr className="k-compare-group">
                    <th scope="colgroup" colSpan={3}>
                      {g.group}
                    </th>
                  </tr>
                  {g.rows.map((r) => (
                    <tr key={r.feature}>
                      <th scope="row">{r.feature}</th>
                      <td>
                        <CellView value={r.us} />
                      </td>
                      <td>
                        <CellView value={r.them} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      <section className="k-section" aria-labelledby="theywin-title">
        <div className="k-container">
          <SectionHead
            id="theywin-title"
            eyebrow="To be fair"
            title={`Where ${p.them} is stronger.`}
            lede={`${p.them} may suit you better if any of these matter most to you.`}
          />
          <ul className="k-three">
            {p.theyWin.map((t, i) => (
              <li key={t.title} className="k-card" data-reveal style={delay(i)}>
                <h3>{t.title}</h3>
                <p className="k-muted k-small k-gap-sm">{t.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="k-section k-section-sunken" aria-labelledby="switch-title">
        <div className="k-container">
          <SectionHead id="switch-title" eyebrow="Switching" title={`Moving from ${p.them}.`} center />
          <Steps steps={p.switchSteps} />
          <p className="k-page-center k-gap-md">
            <a className="k-more" href="/switch">
              The full switching guide <span aria-hidden>→</span>
            </a>
          </p>
        </div>
      </section>

      <FaqSection faq={p.faq} />

      <section className="k-section k-tpl-sources" aria-labelledby="sources-title">
        <div className="k-container">
          <h2 id="sources-title" className="k-sources-title">
            Sources
          </h2>
          <ul className="k-sources">
            {p.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="nofollow noopener" target="_blank">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="k-sources-note">
            {p.them} is a trademark of its owner. kownt.ai is not connected with or endorsed by {p.them}.
          </p>
        </div>
      </section>

      <CtaPanel />
    </div>
  );
}
