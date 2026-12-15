/*
 * Template 1 on the new design: audience page (sole traders; later limited companies, landlords).
 * Rebuilt from the blocks (docs/PAGES_REDESIGN_PLAN_V2.md §5, "Sole traders"): stage hero, proof strip,
 * worries beside a photo, a "your week" scroll story, the features, key dates with the checker, the navy
 * phone band, short plan cards, guides, FAQ, close. Styles: pages-templates.css (tp-*) and redo-3.css (r3-*).
 */
import { linkable } from '@/content/pages';
import { Icon, type IconName } from '@/components/icons';
import { StageHero, type StageHeroProps } from '../blocks/stage-hero';
import { ProofStrip, type ProofItem } from '../blocks/proof-strip';
import { PeopleSplit, type Photo } from '../blocks/people-split';
import { ScrollStory, type StoryStep } from '../blocks/scroll-story';
import { NavyBand, type BandScreen } from '../blocks/navy-band';
import { PlanCards } from '../blocks/plan-cards';
import { FaqExplorer, type FaqExplorerItem, type FaqExplorerTopic } from '../blocks/faq-explorer';
import { CloseBand, DraftNote, Ico, RelatedPages, Section, SectionHead, delay } from '../page/parts';

export type AudiencePageProps = {
  draftChecks?: string[];
  hero: StageHeroProps;
  /** True facts under the hero (proof() from content/proof-facts). */
  proof?: ReadonlyArray<ProofItem>;
  /** Each worry, and the plain answer to it. */
  fixes: Array<{ problem: string; answer: string }>;
  /** A photo of someone this page is for, shown beside the worries, with a chip on it. */
  photo: Photo & { caption?: string };
  photoChip?: React.ReactNode;
  /** A scroll story of a typical week. */
  week?: { eyebrow?: string; title: React.ReactNode; lede?: React.ReactNode; steps: ReadonlyArray<StoryStep> };
  features: { title: string; lede?: string; items: Array<{ title: string; body: string; href?: string; icon?: IconName }> };
  /** A short fact band, e.g. key dates. Optional. */
  facts?: { title: string; items: Array<{ figure: string; label: string }>; note?: React.ReactNode };
  /** A tool to try under the key dates, e.g. the Making Tax Digital start checker. */
  checker?: { title: string; lede: React.ReactNode; node: React.ReactNode };
  /** The navy phone band (one per page). */
  band?: { eyebrow?: string; title: string; text?: React.ReactNode; screens: ReadonlyArray<BandScreen>; cta?: React.ReactNode };
  /** Show the short plan card. */
  plans?: { title?: React.ReactNode; eyebrow?: string };
  guides: string[];
  faq: ReadonlyArray<FaqExplorerItem>;
  faqTopics?: ReadonlyArray<FaqExplorerTopic>;
};

export function AudiencePage({ draftChecks, hero, proof, fixes, photo, photoChip, week, features, facts, checker, band, plans, guides, faq, faqTopics }: AudiencePageProps): React.JSX.Element {
  return (
    <>
      {draftChecks ? <DraftNote checks={draftChecks} /> : null}
      <StageHero {...hero} />
      {proof ? <ProofStrip items={proof} /> : null}

      <Section id="fixes" labelledBy="fixes-title" tone="mist" className="r3-fixes-sec">
        <PeopleSplit photo={photo} chip={photoChip}>
          <SectionHead id="fixes-title" eyebrow="Sound familiar?" title="What gets in the way, and how kownt.ai helps." />
          <ul className="tp-fixes r3-fixes">
            {fixes.map((f, i) => (
              <li key={f.problem} data-rv="" style={delay(i)}>
                <p className="tp-fix-problem">
                  <span className="tp-fix-ico" aria-hidden="true">
                    <Ico id="i-close" />
                  </span>
                  <span className="sr">The problem: </span>
                  {f.problem}
                </p>
                <p className="tp-fix-answer">
                  <span className="tp-fix-ico" aria-hidden="true">
                    <Ico id="i-check" />
                  </span>
                  <span className="sr">How kownt.ai helps: </span>
                  {f.answer}
                </p>
              </li>
            ))}
          </ul>
          {photo.caption ? <p className="r3-caption">{photo.caption}</p> : null}
        </PeopleSplit>
      </Section>

      {week ? <ScrollStory id="week" eyebrow={week.eyebrow} title={week.title} lede={week.lede} steps={week.steps} frame="laptop" /> : null}

      <Section labelledBy="features-title" tone="mist" motif={['ledger']}>
        <SectionHead id="features-title" eyebrow="What you get" title={features.title} lede={features.lede} center />
        <ul className="pg-cards r3-feature-cards" data-cols={3}>
          {features.items.map((f, i) => (
            <li key={f.title} className="pg-card" data-rv="" data-glow="" style={delay(i % 3)}>
              {f.icon ? (
                <span className="pg-card-ico">
                  <Icon name={f.icon} size={22} />
                </span>
              ) : null}
              <h3 className="h2">{f.title}</h3>
              <div className="pg-card-body">
                <p>{f.body}</p>
              </div>
              {f.href && linkable([f.href]).length > 0 ? (
                <a className="link blue" href={f.href}>
                  Find out more<span className="sr"> about {f.title}</span> <Ico id="i-arrow" />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>

      {facts ? (
        <section className="sec pg-sec tp-facts-sec" aria-labelledby="facts-title">
          <div className="wrap">
            <div className="tp-facts" data-rv="">
              <div className="tp-facts-head">
                <p className="eyebrow">Key dates</p>
                <h2 className="h1" id="facts-title">
                  {facts.title}
                </h2>
              </div>
              <ol className="tp-dates" data-rv="">
                {facts.items.map((f, i) => (
                  <li key={f.label} style={delay(i + 1)}>
                    <span className="tp-dot" aria-hidden="true" />
                    <span className="tp-date num">{f.figure}</span>
                    <span className="tp-date-label">{f.label}</span>
                  </li>
                ))}
              </ol>
              {facts.note ? <p className="tp-facts-note">{facts.note}</p> : null}
            </div>
            {checker ? (
              <div className="tp-check" id="tpMtd">
                <div className="tp-check-copy" data-rv="">
                  <p className="eyebrow">Free tool</p>
                  <h2 className="h1">{checker.title}</h2>
                  <div className="lead">{checker.lede}</div>
                </div>
                <div className="tp-check-tool" data-rv="" style={delay(1)}>
                  {checker.node}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {band ? <NavyBand {...band} /> : null}
      {plans ? <PlanCards id="plans" variant="short" eyebrow={plans.eyebrow} title={plans.title} /> : null}

      <RelatedPages hrefs={guides} title="Guides and free tools" id="guides" />
      <FaqExplorer id="faq" items={faq} topics={faqTopics} tone="mist" />
      <CloseBand />
    </>
  );
}
