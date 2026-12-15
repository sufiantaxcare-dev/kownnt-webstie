import type { Metadata } from 'next';
import { site } from '@/content/site';
import { JsonLd } from '@/components/json-ld';
import { VatDeadlines } from '@/components/v2/legal/vat-deadlines';
import { VatMini } from '@/components/v2/legal/vat-mini';
import { isVisible, page } from '@/content/pages';
import { visibleArticles } from '@/content/blog';
import { CloseBand, Ico, PageHero, Section, SectionHead, delay } from '@/components/v2/page/parts';
import { breadcrumbs, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Resources: free VAT deadline checker',
  description:
    'When is my VAT return due? Pick when your VAT periods end and see your next Making Tax Digital deadlines. Plus answers about kownt.ai, security and your data.',
  path: '/resources',
});

const LINKS = [
  { href: '/#faq', icon: 'i-search', title: 'Frequently asked questions', text: 'AI suggestions, VAT, data protection and cancelling.' },
  { href: '/#security', icon: 'i-shield', title: 'Security', text: 'How kownt.ai protects your financial data.' },
  { href: '/privacy', icon: 'i-lock', title: 'Privacy policy', text: 'What we collect, why, and your rights under UK GDPR.' },
  { href: '/terms', icon: 'i-file', title: 'Terms of service', text: 'The terms that apply when you use kownt.ai.' },
] as const;

/** The Making Tax Digital for Income Tax stages, as on the checker page (tools/mtd-checker). */
const MTD_STAGES = [
  { when: 'April 2026', over: '£50,000' },
  { when: 'April 2027', over: '£30,000' },
  { when: 'April 2028', over: '£20,000' },
] as const;

export default function ResourcesPage(): React.JSX.Element {
  const mtd = page('/tools/mtd-checker');
  const mtdLive = mtd ? isVisible(mtd) : false;
  const guides = visibleArticles().slice(0, 3);
  return (
    <>
      <JsonLd data={breadcrumbs('Resources', '/resources')} />
      <PageHero
        trail={[{ name: 'Resources', path: '/resources' }]}
        eyebrow="Resources"
        title="Tools and answers for"
        highlight="UK business finances."
        lede={<p>A free VAT deadline checker, plus where to find answers about kownt.ai, security and your data.</p>}
        motif={['vatboxes', 'calendar']}
        actions={
          <div className="cta-row">
            <a className="btn btn-primary" href="#vat-deadlines">
              Check your VAT deadlines <Ico id="i-arrow" />
            </a>
          </div>
        }
      />

      <Section labelledBy="tools-title" className="r4-tools-sec">
        <h2 className="sr" id="tools-title">
          Free tools
        </h2>
        <div className="r4-tools">
          <article className="r4-tool" data-tool="vat" data-rv="" data-glow="">
            <div className="r4-tool-head">
              <span className="r4-tool-ico">
                <Ico id="i-receipt" />
              </span>
              <p className="eyebrow">Free tool</p>
              <h3>VAT deadline checker</h3>
              <p>When your next VAT return is due.</p>
            </div>
            <VatMini />
            <a className="link blue r4-tool-go" href="#vat-deadlines">
              See your next 12 months <Ico id="i-arrow" />
            </a>
          </article>
          <article className="r4-tool" data-tool="mtd" data-rv="" data-glow="" style={delay(1)}>
            <div className="r4-tool-head">
              <span className="r4-tool-ico">
                <Ico id="i-file" />
              </span>
              <p className="eyebrow">Free tool</p>
              <h3>Making Tax Digital checker</h3>
              <p>Find out when MTD for Income Tax starts for you.</p>
            </div>
            <ol className="r4-mtd" aria-label="When Making Tax Digital for Income Tax starts">
              {MTD_STAGES.map((st, i) => (
                <li key={st.when} style={{ '--i': i } as React.CSSProperties}>
                  <span className="r4-mtd-when">{st.when}</span>
                  <span className="r4-mtd-over">
                    Income over <strong className="num">{st.over}</strong>
                  </span>
                </li>
              ))}
            </ol>
            {mtdLive ? (
              <a className="link blue r4-tool-go" href="/tools/mtd-checker">
                Check your date <Ico id="i-arrow" />
              </a>
            ) : (
              <p className="r4-tool-soon">Coming soon</p>
            )}
          </article>
        </div>
      </Section>

      <Section id="vat-deadlines" labelledBy="vat-title" className="rs-vat-sec">
        <div className="rs-tool">
          <div className="rs-tool-copy" data-rv="">
            <p className="eyebrow">Free tool</p>
            <h2 className="h1" id="vat-title">
              When is my VAT return due?
            </h2>
            <p className="lead">
              For quarterly and monthly returns under Making Tax Digital, the return and the payment are both due one month
              and seven days after the end of each VAT period. Pick yours to see your next deadlines.
            </p>
            <p className="rs-fine">Businesses on the annual accounting or payments on account schemes have different dates.</p>
          </div>
          <div data-rv="" style={delay(1)}>
            <VatDeadlines />
          </div>
        </div>
      </Section>

      {guides.length > 0 ? (
        <Section labelledBy="guides-title">
          <SectionHead id="guides-title" eyebrow="Guides" title="Plain-English guides." />
          <ul className="r4-guides">
            {guides.map((g, i) => (
              <li key={g.slug} data-rv="" style={delay(i)}>
                <a href={`/blog/${g.slug}`}>
                  {g.cover ? <img src={g.cover} alt="" width={1200} height={675} loading="lazy" decoding="async" /> : null}
                  <span className="r4-guides-topic">{g.topic}</span>
                  <strong>{g.title}</strong>
                  <span className="r4-guides-meta">{g.readMinutes} min read</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section labelledBy="links-title" tone="mist">
        <SectionHead id="links-title" eyebrow="Help" title="Find what you need." />
        <ul className="rs-links">
          {LINKS.map((l, i) => (
            <li key={l.href} data-rv="" style={delay(i)}>
              <a href={l.href}>
                <span className="rs-links-ico">
                  <Ico id={l.icon} />
                </span>
                <span className="rs-links-body">
                  <strong>{l.title}</strong>
                  <span>{l.text}</span>
                </span>
                <Ico id="i-arrow" className="ico rs-links-go" />
              </a>
            </li>
          ))}
          <li data-rv="" style={delay(4)}>
            <a href={`mailto:${site.email}`}>
              <span className="rs-links-ico">
                <Ico id="i-send" />
              </span>
              <span className="rs-links-body">
                <strong>Contact us</strong>
                <span>{site.email}</span>
              </span>
              <Ico id="i-arrow" className="ico rs-links-go" />
            </a>
          </li>
        </ul>
      </Section>

      <CloseBand />
    </>
  );
}
