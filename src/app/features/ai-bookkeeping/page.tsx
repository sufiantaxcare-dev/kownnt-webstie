import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { SCREENS, Screen } from '@/components/app-screens';
import { FeaturePage } from '@/components/templates/feature-page';

const PATH = '/features/ai-bookkeeping';

export const metadata: Metadata = pageMetadata({
  title: 'AI bookkeeping and bank feeds',
  description:
    'Connect your bank with Open Banking and let kownt.ai suggest a category for every transaction. Approve in a tap, catch duplicates and keep your books matched to the bank.',
  path: PATH,
  draft: true,
});

export default function AiBookkeepingPage(): React.JSX.Element {
  return (
    <FeaturePage
      path={PATH}
      draftChecks={['Confirm the screenshots and claims match the app today.']}
      hero={{
        trail: [
          { name: 'Product', path: '/product' },
          { name: 'AI bookkeeping', path: PATH },
        ],
        eyebrow: 'AI bookkeeping',
        title: 'Your bank lines,',
        highlight: 'sorted before you look.',
        lede: (
          <p>
            Connect your bank and kownt.ai suggests a category for every transaction. You approve them in a tap, and
            nothing counts until you do.
          </p>
        ),
        shot: { web: SCREENS.webTransactions, phone: SCREENS.phoneTransactions },
      }}
      rows={[
        {
          eyebrow: 'Bank feeds',
          title: 'Every payment, in by itself.',
          body: 'Connect your business bank through Open Banking and new transactions arrive on their own. No downloads, no typing.',
          ticks: ['Read-only access through Open Banking', 'Import a statement file from any bank', 'Several accounts in one place'],
          visual: (
            <div className="k-card-shot k-card-shot-short">
              <Screen shot={SCREENS.webTransactions} sizes="(max-width: 860px) 92vw, 560px" decorative />
            </div>
          ),
        },
        {
          eyebrow: 'Suggestions you approve',
          title: 'The AI suggests. You decide.',
          body: 'kownt.ai learns how your business works and suggests the right category, with VAT. Lines it is unsure about are flagged, never guessed.',
          ticks: ['A suggested category on every line', 'Approve one, or many at once', 'Rules for payments that repeat'],
          visual: (
            <div className="k-card k-panel">
              <ul className="k-dash-rows k-rows-static">
                <li>
                  <span className="k-dash-who">Screwfix</span>
                  <span className="k-chip-tag k-chip-ok">Materials</span>
                  <span className="k-dash-amt">£84.20</span>
                </li>
                <li>
                  <span className="k-dash-who">Adobe</span>
                  <span className="k-chip-tag k-chip-ok">Software</span>
                  <span className="k-dash-amt">£19.97</span>
                </li>
                <li data-focus="true">
                  <span className="k-dash-who">Transfer to J Smith</span>
                  <span className="k-chip-tag k-chip-warn">Needs you</span>
                  <span className="k-dash-amt">£500.00</span>
                </li>
              </ul>
            </div>
          ),
        },
        {
          eyebrow: 'Checks',
          title: 'Books that match the bank.',
          body: 'kownt.ai compares your bank balance with your books, spots possible duplicates and shows exactly where anything is off.',
          ticks: ['Possible duplicates flagged', 'Bank balance against your books', 'Missing receipts highlighted'],
          visual: (
            <div className="k-card k-panel">
              <dl className="k-kv k-kv-lg">
                <div>
                  <dt>Bank balance</dt>
                  <dd>£18,240.10</dd>
                </div>
                <div>
                  <dt>In your books</dt>
                  <dd>£18,240.10</dd>
                </div>
                <div>
                  <dt>Difference</dt>
                  <dd>
                    <span className="k-chip-tag k-chip-ok">£0.00 · Matched</span>
                  </dd>
                </div>
                <div>
                  <dt>Duplicates</dt>
                  <dd>
                    <span className="k-chip-tag k-chip-warn">1 to check</span>
                  </dd>
                </div>
              </dl>
            </div>
          ),
        },
      ]}
      steps={{
        title: 'Up and running in minutes.',
        items: [
          { title: 'Connect your bank', body: 'Choose your bank and approve read-only access. It takes about two minutes.' },
          { title: 'Check the suggestions', body: 'Go through the suggested categories and approve them, or change any that are wrong.' },
          { title: 'Keep it up', body: 'New lines are sorted as they arrive. A few taps a week keeps the books up to date.' },
        ],
      }}
      faq={[
        {
          q: 'Does the AI post anything without me?',
          a: 'No. Every suggestion waits for your approval. You can set rules for payments that repeat, and you can change anything later.',
        },
        {
          q: 'Can kownt.ai move money from my bank?',
          a: 'No. Open Banking access is read-only: kownt.ai can see transactions and balances, nothing else.',
        },
        {
          q: 'What if my bank isn’t supported?',
          a: 'You can import a statement file (CSV) from any bank, and kownt.ai checks it for lines you already have.',
        },
        {
          q: 'How does it know which category to use?',
          a: 'It looks at who you paid, the amount and how you sorted similar lines before. The more you approve, the better it gets.',
        },
      ]}
    />
  );
}
