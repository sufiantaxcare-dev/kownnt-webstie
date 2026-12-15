import type { Metadata } from 'next';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { proof } from '@/content/proof-facts';
import { CompanyPage } from '@/components/v2/templates/company-page';
import { StageChip } from '@/components/v2/blocks/stage-hero';

const PATH = '/about';

export const metadata: Metadata = pageMetadata({
  title: 'About us',
  description: `kownt.ai is built by ${site.owner.tradingName}, a UK accounting firm in Birmingham, to take the routine work out of bookkeeping for small businesses.`,
  path: PATH,
  draft: true,
});

export default function AboutPage(): React.JSX.Element {
  return (
    <CompanyPage
      draftChecks={[
        'The owner rewrites "Why we built kownt.ai" in their own words (this is a placeholder from what the site already says).',
        'Add the team: names, roles and photos if wanted.',
        'Confirm the Alpha Tower address is the registered office on Companies House.',
      ]}
      trail={[{ name: 'About us', path: PATH }]}
      eyebrow="About us"
      title="Made by accountants,"
      highlight="for the people we work with."
      motif={['network']}
      story={{
        eyebrow: 'Our story',
        title: 'From what we kept seeing to what we built.',
        steps: [
          {
            title: 'What we kept seeing',
            body: 'Business owners who are brilliant at their work, losing evenings and weekends to receipts, bank statements and spreadsheets.',
          },
          { title: 'The idea', body: 'Most of that work is routine, and routine work is exactly what AI is good at.' },
          { title: 'What we built', body: 'kownt.ai does the routine work and leaves the decisions with you. Nothing counts until you approve it.' },
          {
            title: 'Checked by accountants',
            body: `Our accountants at ${site.owner.tradingName} shaped how kownt.ai keeps the books, and check our guides and free tools before they go live.`,
          },
        ],
      }}
      photo={{ src: '/images/pages/about-team.webp', alt: 'A small team smiling around a table in a bright office' }}
      photoChip={<StageChip icon="i-briefcase" title={site.owner.tradingName} note="A UK accounting firm in Birmingham" />}
      proof={[
        ...proof(['firm', 'company', 'approve']).map((f) => ({ icon: f.icon, title: f.label, note: f.value })),
        { icon: 'i-bank', title: site.owner.tradingName, note: 'An accounting practice in Birmingham' },
      ]}
      lede={`kownt.ai is built by ${site.owner.tradingName}, a UK accounting firm. We built the tool we wished our own clients had.`}
      blocks={[
        {
          eyebrow: 'Why we built kownt.ai',
          title: 'Bookkeeping shouldn’t take your evenings.',
          body: (
            <>
              <p>
                Every year we saw the same thing: business owners who are brilliant at their work, losing evenings and
                weekends to receipts, bank statements and spreadsheets, then rushing to meet HMRC deadlines.
              </p>
              <p>
                Most of that work is routine, and routine work is exactly what AI is good at. So we built kownt.ai to do
                it, and to leave the decisions with you.
              </p>
            </>
          ),
          values: [
            { title: 'You stay in charge', body: 'The AI suggests. Nothing counts until you approve it.', photo: '/img/owner.webp' },
            { title: 'Plain English', body: 'No jargon. Ask a question, get a straight answer.', photo: '/img/cafe.webp' },
            { title: 'Honest', body: 'We only claim what kownt.ai does today.', photo: '/img/hero-joiner.webp' },
          ],
        },
      ]}
      people={{
        eyebrow: 'An accounting firm behind it',
        title: `Backed by ${site.owner.tradingName}.`,
        photo: { src: '/images/pages/about-accountant.webp', width: 1200, height: 900, alt: "An accountant going through a client's figures with her at a table" },
        chip: <StageChip icon="i-check" title="Checked by accountants" note="Guides and free tools, before they go live" />,
        body: (
          <>
            <p>
              {site.owner.tradingName} is an accounting practice in Birmingham. Our accountants shaped how kownt.ai
              keeps the books, so they are kept the way an accountant expects.
            </p>
            <p>
              Our guides and free tools are checked by qualified accountants before they go live, and link to GOV.UK so
              you can see the rules for yourself.
            </p>
          </>
        ),
      }}
    />
  );
}
