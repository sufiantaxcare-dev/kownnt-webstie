import type { Metadata } from 'next';
import { site } from '@/content/site';
import { homeFaq } from '@/content/home-v2';
import { JsonLd } from '@/components/json-ld';
import { pageMetadata } from '@/lib/seo';
import { HomeMotion } from '@/components/v2/home-motion-client';
import { Hero, Proof, Film, Tour, Features, AppBand, Mtd, Who, Security, Pricing, Faq, Close } from '@/components/v2/home';

export const metadata: Metadata = pageMetadata({
  title: `${site.name}: AI accounting software for UK businesses`,
  description: site.description,
  path: '/',
  absoluteTitle: true,
});

export default function HomePage(): React.JSX.Element {
  const live = Boolean(site.appStoreUrl && site.playStoreUrl);
  return (
    <>
      <Hero />
      <Proof />
      <Film />
      <Tour />
      <Features />
      <AppBand />
      <Mtd />
      <Who />
      <Security />
      <Pricing />
      <Faq />
      <Close />
      <HomeMotion
        config={{
          app: { status: live ? 'live' : 'soon', ios: site.appStoreUrl ?? '', android: site.playStoreUrl ?? '', page: `${site.url}/app` },
          notify: { action: site.newsletter.action, field: site.newsletter.field, email: site.email },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'WebSite', name: site.name, url: site.url },
            {
              '@type': 'SoftwareApplication',
              name: site.name,
              url: site.url,
              description: site.description,
              applicationCategory: 'FinanceApplication',
              operatingSystem: 'Web, iOS, Android',
              publisher: { '@type': 'Organization', name: site.owner.legalName, url: site.owner.website },
            },
            {
              '@type': 'FAQPage',
              mainEntity: homeFaq(live).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ],
        }}
      />
    </>
  );
}
