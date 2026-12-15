/*
 * Template 3 on the new design: comparison page (vs Xero; later QuickBooks, FreeAgent, Sage).
 * Rebuilt from the blocks (docs/PAGES_REDESIGN_PLAN_V2.md §5, "vs Xero"): a "kownt.ai | them" split picture
 * in the hero, honest "Choose kownt.ai if… / Choose them if…" cards built only from the page's own summary
 * and "where they are stronger" wording, the grouped table with "show only differences", switching beside a
 * photo, FAQ, sources, close. No star ratings or scores: every cell is a fact someone can check.
 * Styles: pages-templates.css (tp-*) and redo-3.css (r3-*).
 */
import { formatDate, site } from '@/content/site';
import { SCREENS } from '@/components/app-screens';
import { PeopleSplit } from '../blocks/people-split';
import { ProofStrip, type ProofItem } from '../blocks/proof-strip';
import { StageChip } from '../blocks/stage-hero';
import { FaqExplorer, type FaqExplorerItem } from '../blocks/faq-explorer';
import { CloseBand, DraftNote, Ico, PageHero, ScreenImg, Section, SectionHead, delay, type HeroProps } from '../page/parts';

import { CompareTable, type Cell, type CompareGroup } from './compare-table';

export type { Cell };

type Side = { bestFor: string; points: string[] };

export type ComparePageProps = {
  draftChecks?: string[];
  hero: HeroProps;
  them: string;
  lastChecked: string;
  summary: { us: Side; them: Side };
  table: CompareGroup[];
  /** Where the other product is the better choice. Honest, or the page is worthless. */
  theyWin: Array<{ title: string; body: string }>;
  switchSteps: Array<{ title: string; body: string }>;
  sources: Array<{ label: string; url: string }>;
  faq: ReadonlyArray<FaqExplorerItem>;
  /** True facts under the hero. */
  proof?: ReadonlyArray<ProofItem>;
};

/** The hero picture: the two products side by side, each with its own summary points. */
function VsArt({ them, summary }: { them: string; summary: { us: Side; them: Side } }): React.JSX.Element {
  return (
    <div className="r3-vs" aria-label={`kownt.ai and ${them} side by side`} role="group">
      <div className="r3-vs-card" data-ours="true">
        <p className="r3-vs-name">
          <img src="/logo.svg" alt="" width={22} height={22} />
          kownt.ai
        </p>
        <div className="r3-vs-shot">
          <ScreenImg shot={SCREENS.webAi} sizes="(max-width: 960px) 80vw, 420px" priority decorative />
        </div>
        <ul>
          {summary.us.points.slice(0, 3).map((p) => (
            <li key={p}>
              <Ico id="i-check" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <span className="r3-vs-mid" aria-hidden="true">
        vs
      </span>
      <div className="r3-vs-card" data-ours="false">
        <p className="r3-vs-name">{them}</p>
        <ul>
          {summary.them.points.map((p) => (
            <li key={p}>
              <Ico id="i-check" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ComparePage(p: ComparePageProps): React.JSX.Element {
  return (
    <>
      {p.draftChecks ? <DraftNote checks={p.draftChecks} /> : null}
      <div className="r3-vs-hero">
        <PageHero {...p.hero} shot={undefined} art={<VsArt them={p.them} summary={p.summary} />} />
      </div>
      {p.proof ? <ProofStrip items={p.proof} /> : null}

      <Section id="choose" labelledBy="choose-title" motif={['columns']}>
        <SectionHead id="choose-title" eyebrow="The short version" title="Which one is right for you?" center />
        <div className="r3-choose">
          <article className="r3-choose-card" data-ours="true" data-rv="" data-glow="">
            <h3 className="h2">Choose kownt.ai if…</h3>
            <p className="tp-vs-best">
              <span>Best for</span> {p.summary.us.bestFor}
            </p>
            <ul className="pg-checks">
              {p.summary.us.points.map((pt) => (
                <li key={pt}>
                  <Ico id="i-check" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <p className="r3-choose-go">
              <a className="btn btn-primary" href={site.getStartedUrl}>
                Start free trial <Ico id="i-arrow" />
              </a>
              <a className="link blue" href="#table-title">
                Feature by feature <Ico id="i-chev" />
              </a>
            </p>
          </article>
          <article className="r3-choose-card" data-ours="false" data-rv="" data-glow="" style={delay(1)}>
            <h3 className="h2">Choose {p.them} if…</h3>
            <p className="tp-vs-best">
              <span>Best for</span> {p.summary.them.bestFor}
            </p>
            <p className="r3-choose-sub">
              <b>Where {p.them} is stronger.</b> {p.them} may suit you better if any of these matter most to you.
            </p>
            <ul className="r3-theywin">
              {p.theyWin.map((t) => (
                <li key={t.title}>
                  <strong>{t.title}</strong>
                  <span>{t.body}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </Section>

      <Section labelledBy="table-title" tone="mist">
        <SectionHead
          id="table-title"
          eyebrow="Side by side"
          title="Feature by feature."
          lede={
            <>
              Last checked <time dateTime={p.lastChecked}>{formatDate(p.lastChecked)}</time> from each company’s own public
              pages. Prices exclude VAT. Spotted something out of date? Tell us and we’ll fix it.
            </>
          }
        />
        <CompareTable them={p.them} table={p.table} />
      </Section>

      <Section id="switch" labelledBy="switch-title">
        <PeopleSplit
          flip
          photo={{ src: '/images/pages/switch-help.webp', width: 1200, height: 900, alt: 'A smiling member of our support team on a headset' }}
          chip={<StageChip icon="i-check" title="Run both for a month" note={`Then cancel ${p.them}`} />}
        >
          <SectionHead id="switch-title" eyebrow="Switching" title={`Moving from ${p.them}.`} />
          <ol className="r3-steps">
            {p.switchSteps.map((s, i) => (
              <li key={s.title} data-rv="" style={delay(i)}>
                <span className="r3-step-n num" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <strong>{s.title}</strong>
                  <span>{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <p>
            <a className="btn btn-primary" href="/switch">
              The full switching guide <Ico id="i-arrow" />
            </a>
          </p>
        </PeopleSplit>
      </Section>

      <FaqExplorer id="faq" items={p.faq} tone="mist" />

      <section className="tp-sources" aria-labelledby="sources-title">
        <div className="wrap">
          <h2 id="sources-title">Sources</h2>
          <ul>
            {p.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="nofollow noopener" target="_blank">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p>
            {p.them} is a trademark of its owner. kownt.ai is not connected with or endorsed by {p.them}.
          </p>
        </div>
      </section>

      <CloseBand />
    </>
  );
}
