/*
 * Security page (docs/NEW_PAGES_DESIGN.md, section 4). A draft until the owner approves it.
 * Rule: every fact here is already in the approved privacy policy (src/app/(v2)/privacy/page.tsx), and
 * tests/site/security-page.test.mjs reads both files so they can't drift apart. No badges, no "bank-grade",
 * no backups claim (the live database has no automatic backups yet).
 */
import type { Metadata } from 'next';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';
import { PageHero, Section, SectionHead, FaqSection, CloseBand, RelatedPages, Ico, DraftNote } from '@/components/v2/page/parts';
import { TrustCards } from '@/components/v2/blocks/trust-cards';
import { Motifs } from '@/components/v2/page/motifs';
import { Habits, ShieldArt, SpotTheFake } from '@/components/v2/content/security';

const PATH = '/security';

export const metadata: Metadata = pageMetadata({
  title: 'Security',
  description:
    'How kownt.ai keeps your books safe: encrypted data held in London, a read-only bank connection, two-step sign-in, an audit trail, and an AI that is not trained on your data.',
  path: PATH,
  draft: true,
});

const { email } = site;

/** The facts at a glance. Each one is in the privacy policy, word for word where quoted. */
const GLANCE = [
  {
    icon: 'i-lock',
    title: 'Encrypted',
    body: 'Data is encrypted in transit and at rest. Bank and email tokens are encrypted again before they are stored.',
    href: '/privacy#security',
  },
  {
    icon: 'i-file',
    title: 'Stored in London',
    body: 'Your records, receipts and documents are held in London, in our database and file storage.',
    href: '/privacy#sharing',
  },
  {
    icon: 'i-bank',
    title: 'Read-only bank connection',
    body: 'kownt.ai can see transactions and balances. It can never make a payment from your account.',
    href: '/privacy#open-banking',
  },
  {
    icon: 'i-spark',
    title: 'Not used to train AI',
    body: 'Our AI provider, Anthropic, works on our behalf and does not use your data to train its models.',
    href: '/privacy#ai',
  },
  {
    icon: 'i-shield',
    title: 'Never sold',
    body: 'We do not sell your data, and we do not use it for advertising.',
    href: '/privacy#how-we-use',
  },
] as const;

const NEVER = [
  'Ask for your password or a sign-in code by email, phone or chat.',
  'Make a payment or move money from your bank account. The connection is read-only.',
  'Send anything to HMRC without a person approving it.',
  'Use your data to train AI.',
  'Sell your data, or use it for advertising.',
];

const YOURS = [
  { icon: 'i-key', title: 'Turn on two-step sign-in', body: 'Then a stolen password is not enough on its own to get into your books.' },
  { icon: 'i-lock', title: 'Use a password manager', body: 'A long, different password for kownt.ai, so a leak somewhere else can’t reach your books.' },
  { icon: 'i-send', title: 'Check before you click', body: 'If an email asks you to sign in, don’t use its link. Open kownt.ai yourself and check there.' },
  { icon: 'i-phone', title: 'Sign out on shared computers', body: 'And give your accountant or team their own sign-in, not yours. You choose what each person can see.' },
];

const PROVIDERS: Array<[string, string]> = [
  ['Supabase', 'Our database and file storage (receipts and documents), held in London'],
  ['Railway', 'Hosting our servers'],
  ['Vercel', 'Hosting this website and the kownt.ai web app'],
  ['Anthropic', 'The AI assistant'],
  ['TrueLayer and Credit Canary', 'Open Banking bank connections'],
  ['Stripe', 'Subscription payments, and card payments you take from your customers'],
];

const FAQ = [
  {
    q: 'Do you see my bank password?',
    a: 'No. You sign in at your own bank, and your bank asks you to give permission. kownt.ai only gets a read-only connection to see transactions and balances. It lasts up to 90 days, and you can withdraw it at any time.',
  },
  {
    q: 'Can kownt.ai staff see my books?',
    a: 'Only a small number of staff can access production systems, and only when they need to. Each business’s records are kept separate, and every request is checked against who may see them.',
  },
  {
    q: 'Where is my data kept?',
    a: 'Your records, receipts and documents are held in London. Some of our providers, such as the AI provider, process data outside the UK. When they do, they are bound by UK data-transfer safeguards, as our privacy policy explains.',
  },
  {
    q: 'Does the AI learn from my data?',
    a: 'No. Only what a request needs is sent to our AI provider, Anthropic, which processes it on our behalf and does not use it to train its models.',
  },
  {
    q: 'Can I delete everything?',
    a: `Yes, email ${email}. We delete your data, except accounting records that UK company and tax law say must be kept for at least six years. We reply within one month.`,
  },
];

export default function SecurityPage(): React.JSX.Element {
  return (
    <>
      <DraftNote
        checks={[
          'Owner confirms each line of "What we will never do".',
          'Decide how fast we promise to reply to a security report (no promise is made yet).',
          'Add "backed up" only once the live database has automatic backups.',
        ]}
      />
      <PageHero
        trail={[{ name: 'Security', path: PATH }]}
        eyebrow="Security"
        title="How we keep your books safe."
        lede={<p>Your accounts hold your most private numbers. Here is how we protect them, in plain English.</p>}
        art={<ShieldArt />}
        motif={['lock', 'network']}
        ribbon
      />

      <Section labelledBy="sc-glance-title" className="sc-glance-sec">
        <h2 className="sr" id="sc-glance-title">
          At a glance
        </h2>
        <ul className="sc-glance">
          {GLANCE.map((g, i) => (
            <li key={g.title} data-rv="" style={{ ['--d' as string]: `${i * 0.08}s` }}>
              <span className="sc-glance-ico">
                <Ico id={g.icon} />
              </span>
              <h3>{g.title}</h3>
              <p>{g.body}</p>
              <a className="link blue" href={g.href}>
                In our privacy policy <Ico id="i-arrow" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <TrustCards
        id="sc-trust"
        eyebrow="See it working"
        title={
          <>
            Four things that protect you. <span className="mute">Try them.</span>
          </>
        }
      />

      <Section labelledBy="sc-never-title" motif={['bubble']}>
        <div className="sc-two">
          <div className="sc-never" data-rv="">
            <SectionHead id="sc-never-title" eyebrow="Our promise" title="What we will never do." />
            <ul>
              {NEVER.map((n, i) => (
                <li key={n} data-rv="" style={{ ['--d' as string]: `${i * 0.08}s` }}>
                  <Ico id="i-close" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
            <p className="sc-never-note">If someone claiming to be kownt.ai asks for any of these, it isn’t us. Tell us at <a href={`mailto:${email}`}>{email}</a>.</p>
          </div>
          <div className="sc-spot-wrap" data-rv="">
            <SectionHead id="sc-spot-title" eyebrow="Test yourself" title="Spot the fake." />
            <SpotTheFake />
          </div>
        </div>
      </Section>

      <Section labelledBy="sc-yours-title" tone="mist" motif={['phone']}>
        <div className="sc-yours" data-rv="">
          <SectionHead id="sc-yours-title" eyebrow="Your part" title="Four habits that help." lede="Tick the ones you already do." />
          <Habits items={YOURS} />
        </div>
      </Section>

      <Section labelledBy="sc-who-title" motif={['network']}>
        <div className="sc-two">
          <div data-rv="">
            <SectionHead
              id="sc-who-title"
              eyebrow="Who looks after your data"
              title="The providers we trust."
              lede="Each one only gets the data it needs for its job, and must protect it under a written contract."
            />
            <div className="prose sc-providers">
              <div className="lg-table">
                <table>
                  <caption>Main service providers</caption>
                  <thead>
                    <tr>
                      <th scope="col">Provider</th>
                      <th scope="col">What for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PROVIDERS.map(([p, w]) => (
                      <tr key={p}>
                        <td>{p}</td>
                        <td>{w}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                <a className="link blue" href="/privacy#sharing">
                  The full list is in our privacy policy <Ico id="i-arrow" />
                </a>
              </p>
            </div>
          </div>
          <div data-rv="">
            <SectionHead id="sc-rights-title" eyebrow="Your data, your rights" title="It stays yours." />
            <ul className="sc-rights">
              <li>
                <strong>Get a copy</strong> of your data, in a format you can take elsewhere.
              </li>
              <li>
                <strong>Have it deleted</strong>, except accounting records the law says must be kept for at least six years.
              </li>
              <li>
                <strong>Disconnect</strong> a bank or email account at any time. Its connection keys are deleted as soon as you do.
              </li>
              <li>
                <strong>Ask us</strong> at <a href={`mailto:${email}`}>{email}</a>. We reply within one month.
              </li>
            </ul>
            <p>
              <a className="link blue" href="/privacy#your-rights">
                All your rights <Ico id="i-arrow" />
              </a>
            </p>
          </div>
        </div>
      </Section>

      <section className="sec sc-report has-deco" aria-labelledby="sc-report-title">
        <Motifs names={['lock']} ribbon />
        <div className="wrap sc-report-in" data-rv="">
          <div>
            <p className="eyebrow">Report a problem</p>
            <h2 className="h1" id="sc-report-title">
              Found a security problem?
            </h2>
            <p className="lead">Tell us and we’ll look into it. Please don’t look at other people’s data, or share the problem publicly until we have fixed it.</p>
            <a className="btn btn-light" href={`mailto:${email}`}>
              Email a security report <Ico id="i-arrow" />
            </a>
            <p className="sc-report-mail">
              Or write to <a href={`mailto:${email}`}>{email}</a> with “Security” in the subject.
            </p>
          </div>
          <ol>
            <li>
              <b>What you found</b>
              <span>A short description of the problem.</span>
            </li>
            <li>
              <b>The steps to see it</b>
              <span>So we can see it for ourselves.</span>
            </li>
            <li>
              <b>How to reach you</b>
              <span>So we can tell you when it’s fixed.</span>
            </li>
          </ol>
        </div>
      </section>

      <FaqSection faq={FAQ} title="Security questions, answered." />
      <RelatedPages hrefs={['/features/ai-bookkeeping', '/app', '/support']} />
      <CloseBand />
    </>
  );
}
