import type { Metadata } from 'next';
import { site } from '@/content/site';
import { LegalLayout, type LegalSection } from '@/components/v2/page/legal';
import { LegalPage } from '@/components/v2/legal/legal-page';
import { HelpSearch } from '@/components/v2/legal/help-search';
import { TopicTiles } from '@/components/v2/legal/at-a-glance';
import { PeopleSplit } from '@/components/v2/blocks/people-split';
import { StageChip } from '@/components/v2/blocks/stage-hero';
import { Ico, Section, SectionHead, delay } from '@/components/v2/page/parts';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = pageMetadata({
  title: 'Support',
  description: 'Get help with kownt.ai on the web, iPhone and Android: contact us, and answers to common questions.',
  path: '/support',
});

const { email } = site;
const mail = <a href={`mailto:${email}?subject=kownt.ai%20support`}>{email}</a>;

/** Common questions. The App Store and Google Play listings link to this page as the app's support page. */
const SECTIONS: LegalSection[] = [
  {
    id: 'password',
    title: 'I’ve forgotten my password',
    body: (
      <p>
        On the sign-in screen, choose <strong>Forgot password?</strong> and enter your email address. We’ll email you a
        link to set a new password.
      </p>
    ),
  },
  {
    id: 'two-step',
    title: 'I can’t get my two-step sign-in code',
    body: (
      <p>
        If you’ve lost or changed the phone with your authenticator app, email {mail} from the address on your account.
        We’ll check it’s really you before helping you back in.
      </p>
    ),
  },
  {
    id: 'receipts',
    title: 'How do I scan a receipt?',
    body: (
      <p>
        In the phone app, open the <strong>Receipts</strong> tab and choose <strong>Scan a receipt</strong>. kownt.ai
        reads the supplier, date, amount and VAT for you to check, and matches it to your bank transactions.
      </p>
    ),
  },
  {
    id: 'team',
    title: 'How do I add my accountant or a team member?',
    body: (
      <p>
        Go to <strong>Team</strong> and invite them by email. You choose what they can see and do, and you can remove
        them at any time.
      </p>
    ),
  },
  {
    id: 'subscription',
    title: 'How do I change or cancel my plan?',
    body: (
      <p>
        Sign in on the website at <a href={site.signInUrl}>app.kownt.ai</a> and go to <strong>Billing</strong>. You can
        change or cancel your plan there at any time.
      </p>
    ),
  },
  {
    id: 'delete-account',
    title: 'How do I delete my account?',
    body: (
      <>
        <p>
          In the phone app, go to <strong>Settings</strong>, then <strong>Delete account</strong>. On the website, go
          to <strong>Profile</strong>. You’ll be asked for your password to confirm.
        </p>
        <p>
          No longer have the app, or can’t sign in? Email {mail} from the address on your account and ask us to delete
          it. We’ll check it’s really you, then delete it for you.
        </p>
        <p>
          Your sign-in details are erased straight away. Accounting records are kept for six years, as UK law requires,
          with your name removed. Our <a href="/privacy">privacy policy</a> has the details.
        </p>
      </>
    ),
  },
  {
    id: 'not-working',
    title: 'Something isn’t working',
    body: (
      <p>
        Close the app fully and open it again, and check you have the latest version from the App Store or Google Play.
        If it still isn’t right, email {mail} and tell us what you were doing, with a screenshot if you can.
      </p>
    ),
  },
];

/** Six tiles above the answers, each jumping to one (the two sign-in answers share a tile). */
const TOPICS = [
  { href: '#password', icon: 'i-key', label: 'Signing in' },
  { href: '#receipts', icon: 'i-receipt', label: 'Scanning receipts' },
  { href: '#team', icon: 'i-briefcase', label: 'Your accountant and team' },
  { href: '#subscription', icon: 'i-file', label: 'Your plan' },
  { href: '#delete-account', icon: 'i-lock', label: 'Deleting your account' },
  { href: '#not-working', icon: 'i-spark', label: 'Something isn’t working' },
] as const;

/** Ways to get help, all real: the support inbox, the account itself, the apps and the privacy policy. */
const CONTACT = [
  { href: `mailto:${email}?subject=kownt.ai%20support`, icon: 'i-send', title: 'Email us', text: `${email}, Monday to Friday` },
  { href: site.signInUrl, icon: 'i-key', title: 'Sign in to your account', text: 'Billing, Team and your settings' },
  { href: '/app', icon: 'i-phone', title: 'Get the app', text: 'kownt.ai on iPhone and Android' },
  { href: '/privacy', icon: 'i-lock', title: 'Privacy and your data', text: 'What we collect, why, and your rights under UK GDPR.' },
] as const;

export default function SupportPage(): React.JSX.Element {
  return (
    <>
      <JsonLd data={breadcrumbs('Support', '/support')} />
      <LegalPage motif={['bubble']}>
      <LegalLayout
        title="Support"
        eyebrow="Help"
        lastUpdated={site.supportLastUpdated}
        summary={
          <>
            <p>
              Need help with kownt.ai on the web, iPhone or Android? Email {mail} and we’ll get back to you as soon as we
              can, Monday to Friday.
            </p>
            <ul>
              <li>Tell us the email address you sign in with.</li>
              <li>Say whether you’re using the website, iPhone or Android app.</li>
              <li>Never send us your password or two-step sign-in codes. We will never ask for them.</li>
            </ul>
          </>
        }
        intro={
          <>
            <HelpSearch email={email} />
            <TopicTiles items={TOPICS} />
          </>
        }
        sections={SECTIONS}
      />
      </LegalPage>

      <Section labelledBy="people-title" className="r4-people">
        <PeopleSplit
          photo={{ src: '/img/team.webp', width: 1200, height: 900, alt: 'A small team around a table' }}
          chip={<StageChip icon="i-send" tone="blue" title="Monday to Friday" note={email} />}
        >
          <p className="eyebrow">Made by accountants</p>
          <h2 className="h1" id="people-title">
            Talk to the people who make kownt.ai.
          </h2>
          <p className="lead">
            kownt.ai is built inside {site.owner.tradingName}, a UK accounting firm. Email {mail} and we’ll get back to
            you as soon as we can, Monday to Friday.
          </p>
          <div className="cta-row">
            <a className="btn btn-primary" href={`mailto:${email}?subject=kownt.ai%20support`}>
              Email us <Ico id="i-arrow" />
            </a>
          </div>
        </PeopleSplit>
      </Section>

      <Section labelledBy="contact-title" tone="mist">
        <SectionHead id="contact-title" eyebrow="Still stuck?" title="Other ways to get help." center />
        <ul className="rs-links lg-contact">
          {CONTACT.map((c, i) => (
            <li key={c.href} data-rv="" style={delay(i)}>
              <a href={c.href}>
                <span className="rs-links-ico">
                  <Ico id={c.icon} />
                </span>
                <span className="rs-links-body">
                  <strong>{c.title}</strong>
                  <span>{c.text}</span>
                </span>
                <Ico id="i-arrow" className="ico rs-links-go" />
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
