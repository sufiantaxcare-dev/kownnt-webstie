import type { Metadata } from 'next';
import { site } from '@/content/site';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { StageChip } from '@/components/v2/blocks/stage-hero';
import { CloseBand, DraftNote, Ico, PageHero, Section, SectionHead, delay } from '@/components/v2/page/parts';

const PATH = '/contact';

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description: `Email ${site.name} at ${site.email}. We reply Monday to Friday. Help with your account, a demo, practices and privacy.`,
  path: PATH,
  draft: true,
});

const { email, owner } = site;
const mailto = (subject: string): string => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

/** Every way in already exists on the site: the inbox, the demo email, the support answers, the practice page and the privacy policy. */
const WAYS = [
  { href: mailto('Hello from the kownt.ai website'), icon: 'i-send', title: 'Email us', text: `${email}. We reply Monday to Friday.` },
  { href: '/support', icon: 'i-search', title: 'Get help', text: 'Answers to common questions about your account.' },
  { href: site.demoUrl, icon: 'i-phone', title: 'Book a demo', text: 'A 20-minute walk through kownt.ai with our team.' },
  { href: '/accountants', icon: 'i-briefcase', title: 'Accountants and bookkeepers', text: 'Every client in one place, 25% off.' },
  { href: '/privacy', icon: 'i-lock', title: 'Privacy and your data', text: 'What we collect, why, and your rights under UK GDPR.' },
  { href: site.signInUrl, icon: 'i-key', title: 'Sign in to your account', text: 'Billing, Team and your settings' },
] as const;

const contactJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: `Contact ${site.name}`,
  url: `${site.url}${PATH}`,
  mainEntity: {
    '@type': 'Organization',
    name: owner.legalName,
    alternateName: owner.tradingName,
    email,
    url: site.url,
    address: {
      '@type': 'PostalAddress',
      streetAddress: owner.address.slice(0, 2).join(', '),
      addressLocality: owner.address[2],
      postalCode: owner.address[3],
      addressCountry: 'GB',
    },
  },
};

export default function ContactPage(): React.JSX.Element {
  return (
    <>
      <JsonLd data={breadcrumbs('Contact', PATH)} />
      <JsonLd data={contactJsonLd} />
      <DraftNote
        checks={[
          'Confirm we reply Monday to Friday, and that a demo takes about 20 minutes.',
          'Confirm the Alpha Tower address is the registered office on Companies House.',
        ]}
      />
      <PageHero
        trail={[{ name: 'Contact', path: PATH }]}
        eyebrow="Contact"
        title="Talk to us."
        highlight="We reply Monday to Friday."
        motif={['bubble']}
        lede={
          <p>
            Email <a href={mailto('Hello from the kownt.ai website')}>{email}</a> and we’ll get back to you as soon as we
            can. kownt.ai is built inside {owner.tradingName}, a UK accounting firm.
          </p>
        }
        actions={
          <div className="cta-row">
            <a className="btn btn-primary" href={mailto('Hello from the kownt.ai website')}>
              Email us <Ico id="i-arrow" />
            </a>
            <a className="btn btn-ghost" href={site.demoUrl}>
              Book a demo
            </a>
          </div>
        }
        art={
          <div className="r3-hero-photo">
            <figure className="tp-photo tp-photo-hero" data-wipe="" data-clip="">
              <img
                src="/images/pages/switch-help.webp"
                alt="A smiling member of our support team on a headset"
                width={1200}
                height={900}
                decoding="async"
                fetchPriority="high"
              />
            </figure>
            <div className="float r3-hero-chip">
              <StageChip icon="i-send" tone="blue" title="Monday to Friday" note={email} />
            </div>
          </div>
        }
      />

      <Section labelledBy="ways-title" tone="mist">
        <SectionHead id="ways-title" eyebrow="How can we help?" title="Pick what you need." center />
        <ul className="ct-ways">
          {WAYS.map((w, i) => (
            <li key={w.title} data-rv="" data-glow="" style={delay(i)}>
              <a href={w.href}>
                <span className="ct-ico">
                  <Ico id={w.icon} />
                </span>
                <strong>{w.title}</strong>
                <span>{w.text}</span>
                <Ico id="i-arrow" className="ico ct-go" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="tips-title">
        <div className="ct-tips-wrap">
          <SectionHead id="tips-title" eyebrow="Before you email" title="Help us help you faster." />
          <ul className="ct-tips" data-rv="">
            <li>
              <Ico id="i-check" />
              Tell us the email address you sign in with.
            </li>
            <li>
              <Ico id="i-check" />
              Say whether you’re using the website, iPhone or Android app.
            </li>
            <li className="ct-warn">
              <Ico id="i-lock" />
              Never send us your password or two-step sign-in codes. We will never ask for them.
            </li>
          </ul>
        </div>
      </Section>

      <Section labelledBy="company-title" tone="mist">
        <div className="ct-company">
          <figure className="tp-photo" data-wipe="" data-clip="">
            <img src="/images/pages/about-team.webp" alt="A small team smiling around a table in a bright office" width={1200} height={900} loading="lazy" decoding="async" />
          </figure>
          <div data-rv="">
            <p className="eyebrow">The company</p>
            <h2 className="h1" id="company-title">
              Who you are dealing with.
            </h2>
            <dl className="tp-company-card">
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
            <p className="ct-more">
              <a className="link blue" href="/about">
                More about us <Ico id="i-arrow" />
              </a>
            </p>
          </div>
        </div>
      </Section>

      <CloseBand />
    </>
  );
}
