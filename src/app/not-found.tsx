import type { Metadata } from 'next';
import V2Layout from './(v2)/layout';
import { Ico } from '@/components/v2/page/parts';
import { Motifs } from '@/components/v2/page/motifs';
import { PageFinder, type FindItem } from '@/components/v2/legal/page-finder';
import { PAGES, isVisible, linkable } from '@/content/pages';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

/** Every page that can be linked to right now (drafts only in preview builds), for the finder. */
const FINDABLE: FindItem[] = PAGES.filter((p) => isVisible(p) && p.href !== '/').map((p) => ({ href: p.href, label: p.label, blurb: p.blurb }));

/** Any address that isn't a page: shown on the new design, with a lost receipt, a page finder and a way back. */
export default function NotFound(): React.JSX.Element {
  const popular = linkable(['/pricing', '/product', '/app', '/support']);
  return (
    <V2Layout>
      <section className="pg-hero nf has-deco" aria-labelledby="page-title" data-side="false">
        <Motifs names={['receipt', 'bubble']} />
        <div className="wrap">
          <div className="nf-inner">
            <p className="nf-code num" aria-hidden="true">
              404
            </p>
            <h1 id="page-title" className="pg-title">
              We couldn’t find that page
            </h1>
            <p className="lead">The link may be old or mistyped. Go back to the homepage, or read our privacy policy.</p>
            <div className="cta-row">
              <a className="btn btn-primary" href="/">
                Go to the homepage <Ico id="i-arrow" />
              </a>
              <a className="btn btn-ghost" href="/privacy">
                Privacy policy
              </a>
            </div>
            <PageFinder pages={FINDABLE} />
            {popular.length ? (
              <nav className="nf-popular" aria-label="Popular pages">
                <p>Popular pages</p>
                <ul>
                  {popular.map((p) => (
                    <li key={p.href}>
                      <a href={p.href}>
                        {p.label} <Ico id="i-arrow" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </div>
      </section>
    </V2Layout>
  );
}
