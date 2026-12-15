import type { Viewport } from 'next';
import '../globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { SiteMotion } from '@/components/site-motion';

/*
 * Pages still on the old dark design. A page moves to the new design by moving
 * its folder to app/(v2) and restyling it there. The site uses plain links, so
 * every page is a full load and the two stylesheets never meet.
 */

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050a1c',
  colorScheme: 'dark',
};

export default function ClassicLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <>
      <a className="k-skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <SiteMotion />
    </>
  );
}
