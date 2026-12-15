/*
 * Template 8 on the new design: company page (About; later Security, Contact).
 * Rebuilt from the blocks (docs/PAGES_REDESIGN_PLAN_V2.md §5, "About"): a team photo hero that opens out,
 * a proof strip of firm facts, the page's own story blocks (with value cards and photos), the story timeline,
 * a people split, then the company details and ways to reach us. Styles: pages-templates.css, redo-3.css.
 */
import { site } from '@/content/site';
import type { Crumb } from '@/lib/seo';
import { ProofStrip, type ProofItem } from '../blocks/proof-strip';
import { PeopleSplit, type Photo } from '../blocks/people-split';
import { CloseBand, DraftNote, Ico, PageHero, Section, SectionHead, delay, type MotifName } from '../page/parts';

export type CompanyPageProps = {
  draftChecks?: string[];
  trail: Crumb[];
  eyebrow: string;
  title: string;
  highlight?: string;
  lede: string;
  /** A photo beside the header words; it opens out when the page loads, with an optional chip on it. */
  photo?: { src: string; alt: string };
  photoChip?: React.ReactNode;
  /** True facts under the hero. */
  proof?: ReadonlyArray<ProofItem>;
  /** Story blocks: a heading and a few short paragraphs each, with an optional side panel and value cards with photos. */
  blocks: Array<{ eyebrow: string; title: string; body: React.ReactNode; aside?: React.ReactNode; values?: Array<{ title: string; body: string; photo: string }> }>;
  /** A large photo with words beside it, after the timeline. */
  people?: { photo: Photo; chip?: React.ReactNode; eyebrow: string; title: string; body: React.ReactNode };
  /** Background drawings behind the header. */
  motif?: ReadonlyArray<MotifName>;
  /** A short story told as a timeline; its line draws as you scroll. Use only facts the page already states. */
  story?: { eyebrow: string; title: string; steps: Array<{ title: string; body: string }> };
};

export function CompanyPage({ draftChecks, trail, eyebrow, title, highlight, lede, photo, photoChip, proof, blocks, motif, story, people }: CompanyPageProps): React.JSX.Element {
  const { owner } = site;
  const contacts = [
    { href: `mailto:${site.email}`, title: 'Email us', body: `${site.email}. We reply Monday to Friday.`, icon: 'i-send' },
    { href: site.demoUrl, title: 'Book a demo', body: 'A 20-minute walk through kownt.ai with our team.', icon: 'i-phone' },
    { href: '/support', title: 'Get help', body: 'Answers to common questions about your account.', icon: 'i-search' },
  ];
  return (
    <>
      {draftChecks ? <DraftNote checks={draftChecks} /> : null}
      <PageHero
        trail={trail}
        eyebrow={eyebrow}
        title={title}
        highlight={highlight}
        lede={<p>{lede}</p>}
        actions={null}
        motif={motif}
        art={
          photo ? (
            <div className="r3-hero-photo">
              <figure className="tp-photo tp-photo-hero" data-wipe="" data-clip="">
                <img src={photo.src} alt={photo.alt} width={1200} height={900} decoding="async" fetchPriority="high" />
              </figure>
              {photoChip ? <div className="float r3-hero-chip">{photoChip}</div> : null}
            </div>
          ) : undefined
        }
      />
      {proof ? <ProofStrip items={proof} label="Who is behind kownt.ai" /> : null}

      {blocks.map((b, i) => (
        <Section key={b.title} labelledBy={`block-${i}`} tone={i % 2 ? 'mist' : undefined}>
          <div className={b.aside ? 'pg-split' : 'tp-story-solo'} data-flip="false">
            <div className="pg-split-copy tp-story" data-rv="">
              <p className="eyebrow">{b.eyebrow}</p>
              <h2 className="h1" id={`block-${i}`}>
                {b.title}
              </h2>
              <div className="tp-story-body">{b.body}</div>
            </div>
            {b.aside ? (
              <div className="pg-split-art" data-rv="" style={delay(1)}>
                {b.aside}
              </div>
            ) : null}
          </div>
          {b.values ? (
            <ul className="r3-values">
              {b.values.map((v, j) => (
                <li key={v.title} data-rv="" data-glow="" style={delay(j)}>
                  <span className="r3-value-photo" data-wipe="" data-clip="">
                    <img src={v.photo} alt="" width={1200} height={900} loading="lazy" decoding="async" />
                  </span>
                  <h3 className="h2">{v.title}</h3>
                  <p>{v.body}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ))}

      {story ? (
        <Section labelledBy="story-title" tone={blocks.length % 2 ? 'mist' : undefined} motif={['path']}>
          <SectionHead id="story-title" eyebrow={story.eyebrow} title={story.title} center />
          <ol className="tp-timeline" data-rv="">
            {story.steps.map((st, i) => (
              <li key={st.title} data-rv="" style={delay(i + 1)}>
                <span className="tp-tl-n num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="tp-tl-card" data-glow="">
                  <h3 className="h2">{st.title}</h3>
                  <p>{st.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {people ? (
        <Section labelledBy="people-title" tone={(blocks.length + (story ? 1 : 0)) % 2 ? 'mist' : undefined}>
          <PeopleSplit photo={people.photo} chip={people.chip}>
            <p className="eyebrow">{people.eyebrow}</p>
            <h2 className="h1" id="people-title">
              {people.title}
            </h2>
            <div className="tp-story-body">{people.body}</div>
          </PeopleSplit>
        </Section>
      ) : null}

      <Section labelledBy="details-title" tone={(blocks.length + (story ? 1 : 0) + (people ? 1 : 0)) % 2 ? 'mist' : undefined}>
        <SectionHead id="details-title" eyebrow="The company" title="Who you are dealing with." />
        <div className="tp-company">
          <dl className="tp-company-card" data-rv="">
            <div>
              <dt>Company</dt>
              <dd>{owner.legalName}</dd>
            </div>
            <div>
              <dt>Trading as</dt>
              <dd>
                <a href={owner.website}>{owner.tradingName}</a>
              </dd>
            </div>
            <div>
              <dt>Registered in</dt>
              <dd>
                {owner.jurisdiction}, company number{' '}
                <a href={`https://find-and-update.company-information.service.gov.uk/company/${owner.companyNumber}`} rel="noopener" target="_blank">
                  {owner.companyNumber}
                </a>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                <address>{owner.address.join(', ')}</address>
              </dd>
            </div>
          </dl>
          <ul className="tp-contacts">
            {contacts.map((c, i) => (
              <li key={c.title} data-rv="" style={delay(i + 1)}>
                <a href={c.href}>
                  <span className="pg-card-ico">
                    <Ico id={c.icon} />
                  </span>
                  <span className="tp-contact-txt">
                    <strong>{c.title}</strong>
                    <span>{c.body}</span>
                  </span>
                  <Ico id="i-arrow" className="ico tp-contact-go" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <CloseBand />
    </>
  );
}
