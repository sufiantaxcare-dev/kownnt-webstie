import type { Viewport } from 'next';
import './v2.css';
import './pages.css';
import './pages-product.css';
import './pages-legal.css';
import './pages-templates.css';
import './pages-content.css';
import './blocks-a.css';
import './blocks-b.css';
import './blocks-c.css';
import './redo-1.css';
import './redo-2.css';
import './redo-3.css';
import './redo-4.css';
import './new-pages.css';
import { site } from '@/content/site';
import { mainNav } from '@/content/pages';
import { navFeatures } from '@/content/nav-features';
import { Sprite } from '@/components/v2/sprite';
import { SiteHeader } from '@/components/v2/header';
import { SiteFooter } from '@/components/v2/footer';
import { PageMotion } from '@/components/v2/page/motion';

/*
 * Pages on the new design (Dec 2026, docs/REDESIGN_PLAN.md). The rest of the site is in
 * app/(classic) until it moves here. data-app says whether the phone apps are in the stores yet:
 * set the two store URLs in content/site.ts and it switches to "live" everywhere.
 */

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export default function V2Layout({ children }: { children: React.ReactNode }): React.JSX.Element {
  const live = Boolean(site.appStoreUrl && site.playStoreUrl);
  return (
    <div className="v2" data-app={live ? 'live' : 'soon'}>
      <a className="skip" href="#top">
        Skip to content
      </a>
      <Sprite />
      <SiteHeader groups={mainNav()} features={navFeatures()} logInUrl={site.logInUrl} startUrl={site.getStartedUrl} />
      <main id="top">{children}</main>
      <SiteFooter />
      <PageMotion />
    </div>
  );
}
