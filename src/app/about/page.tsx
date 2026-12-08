import type { Metadata } from 'next';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { CompanyPage } from '@/components/templates/company-page';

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
      photo={{ src: '/images/pages/about-team.webp', alt: 'A small team smiling around a table in a bright office' }}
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
          aside: (
            <ul className="k-pillars">
              <li className="k-card">
                <h3>You stay in charge</h3>
                <p>The AI suggests. Nothing counts until you approve it.</p>
              </li>
              <li className="k-card">
                <h3>Plain English</h3>
                <p>No jargon. Ask a question, get a straight answer.</p>
              </li>
              <li className="k-card">
                <h3>Honest</h3>
                <p>We only claim what kownt.ai does today.</p>
              </li>
            </ul>
          ),
        },
        {
          eyebrow: 'An accounting firm behind it',
          title: `Backed by ${site.owner.tradingName}.`,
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
          aside: (
            <figure className="k-photo">
              <img
                src="/images/pages/about-accountant.webp"
                alt="An accountant going through a client's figures with her at a table"
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
              />
            </figure>
          ),
        },
      ]}
    />
  );
}
