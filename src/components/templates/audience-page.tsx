/*
 * Template 1: audience page (sole traders, limited companies, landlords).
 * Header with a real screen, "what gets in the way / how kownt.ai helps",
 * the features that matter to this reader, guides, FAQ, call to action.
 */
import { linkable } from '@/content/pages';
import { CtaPanel } from '../cta-band';
import { Icon, type IconName } from '../icons';
import { DraftNote, FaqSection, PageHero, RelatedPages, SectionHead, delay, type Faq, type HeroProps } from '../page-parts';

export type AudiencePageProps = {
  draftChecks?: string[];
  hero: HeroProps;
  /** Each worry, and the plain answer to it. */
  fixes: Array<{ problem: string; answer: string }>;
  /** A photo of someone this page is for, shown beside the worries. */
  photo?: { src: string; alt: string; caption?: string };
  features: { title: string; lede?: string; items: Array<{ title: string; body: string; href?: string; icon?: IconName }> };
  /** A short fact band, e.g. key dates. Optional. */
  facts?: { title: string; items: Array<{ figure: string; label: string }>; note?: React.ReactNode };
  guides: string[];
  faq: Faq[];
};

export function AudiencePage({ draftChecks, hero, fixes, photo, features, facts, guides, faq }: AudiencePageProps): React.JSX.Element {
  return (
    <div className="k-tpl">
      {draftChecks ? <DraftNote checks={draftChecks} /> : null}
      <PageHero {...hero} />

      <section className="k-section k-section-sunken" aria-labelledby="fixes-title">
        <div className="k-container">
          <div className={photo ? 'k-fixes-split' : undefined}>
            {photo ? (
              <figure className="k-photo k-fixes-photo" data-reveal>
                <img src={photo.src} alt={photo.alt} width={1200} height={900} loading="lazy" decoding="async" />
                {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
              </figure>
            ) : null}
            <div>
              <SectionHead id="fixes-title" eyebrow="Sound familiar?" title="What gets in the way, and how kownt.ai helps." center={!photo} />
              <ul className="k-fixes">
                {fixes.map((f, i) => (
                  <li key={f.problem} data-reveal style={delay(i)}>
                    <p className="k-fix-problem">
                      <span className="k-fix-icon" aria-hidden>
                        ✕
                      </span>
                      <span className="k-sr">The problem: </span>
                      {f.problem}
                    </p>
                    <p className="k-fix-answer">
                      <span className="k-fix-icon" aria-hidden>
                        ✓
                      </span>
                      <span className="k-sr">How kownt.ai helps: </span>
                      {f.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="k-section" aria-labelledby="features-title">
        <div className="k-container">
          <SectionHead id="features-title" eyebrow="What you get" title={features.title} lede={features.lede} />
          <ul className="k-three k-tpl-features">
            {features.items.map((f, i) => (
              <li key={f.title} className="k-card" data-reveal style={delay(i % 3)}>
                {f.icon ? (
                  <span className="k-feature-icon">
                    <Icon name={f.icon} />
                  </span>
                ) : null}
                <h3>{f.title}</h3>
                <p>{f.body}</p>
                {f.href && linkable([f.href]).length > 0 ? (
                  <a className="k-more" href={f.href}>
                    Find out more<span className="k-sr"> about {f.title}</span> <span aria-hidden>→</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {facts ? (
        <section className="k-section k-tpl-facts" aria-labelledby="facts-title">
          <div className="k-container">
            <div className="k-facts" data-reveal>
              <h2 id="facts-title">{facts.title}</h2>
              <dl>
                {facts.items.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.figure}</dd>
                  </div>
                ))}
              </dl>
              {facts.note ? <p className="k-facts-note">{facts.note}</p> : null}
            </div>
          </div>
        </section>
      ) : null}

      <RelatedPages hrefs={guides} title="Guides and free tools" id="guides" />
      <FaqSection faq={faq} />
      <CtaPanel />
    </div>
  );
}
