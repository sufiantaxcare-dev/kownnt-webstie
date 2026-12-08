import type { Metadata } from 'next';
import { site } from '@/content/site';
import { LegalLayout, type LegalSection } from '@/components/legal-layout';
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

export default function SupportPage(): React.JSX.Element {
  return (
    <>
      <JsonLd data={breadcrumbs('Support', '/support')} />
      <LegalLayout
        title="Support"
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
        sections={SECTIONS}
      />
    </>
  );
}
