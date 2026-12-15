/*
 * Block group C on /design/blocks: AccountantChat, TrustCards (all four, then two), PlanCards (full, then
 * short) and FaqExplorer. Sample content only; the FAQ uses the home page questions with page links.
 */
import { homeFaq } from '@/content/home-v2';
import { AccountantChat } from './accountant-chat';
import { TrustCards } from './trust-cards';
import { PlanCards } from './plan-cards';
import { FaqExplorer } from './faq-explorer';

/** The home questions point at home sections; here they point at the pages that cover the same thing. */
const PAGE_FOR: Record<string, string> = {
  '#product': '/features',
  '#app': '/app',
  '#security': '/privacy',
  '#who': '/accountants',
  '#pricing': '/pricing',
};

const Check = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <li>
    <svg className="ico" aria-hidden="true">
      <use href="#i-check" />
    </svg>
    {children}
  </li>
);

export function GalleryC(): React.JSX.Element {
  const faq = homeFaq(false).map((f) => ({ ...f, link: { href: PAGE_FOR[f.link.href] ?? '/', label: f.link.label } }));
  return (
    <>
      <AccountantChat
        id="bk-c-chat"
        photo={{ src: '/img/accountant.webp', width: 1200, height: 900, alt: 'An accountant and a business owner going through the books together' }}
        entry={{ label: 'Supplier Bill Run', amount: '−£120.00', date: '12 Oct 2026', account: 'Current account' }}
        messages={{ question: 'Is this materials or sundry?', answer: 'Sundry expenses. I’ve changed it for you.' }}
        to="Sundry Expenses"
      >
        <span className="eyebrow" data-rv="">
          Your accountant
        </span>
        <h2 className="h1" data-rv="">
          Work with your accountant. <span className="mute">In the same books.</span>
        </h2>
        <p className="lead" data-rv="">
          Questions sit on the entry they are about. Your accountant answers there, and every change is recorded.
        </p>
        <ul data-rv="">
          <Check>Free access for your accountant</Check>
          <Check>Ask about any line, right where it is</Check>
          <Check>Every change shows who made it and when</Check>
        </ul>
      </AccountantChat>

      <TrustCards id="bk-c-trust" />
      <TrustCards
        id="bk-c-trust-2"
        cards={['bank', 'audit']}
        tone="white"
        eyebrow="Two of the four"
        title={
          <>
            Read-only bank access. <span className="mute">Every change recorded.</span>
          </>
        }
      />

      <PlanCards id="bk-c-plans" />
      <PlanCards id="bk-c-plans-short" variant="short" tone="mist" eyebrow="Short version" title="One plan. Every feature." />

      <FaqExplorer
        id="bk-c-faq"
        items={faq}
        topics={[
          { id: 'books', label: 'Your books' },
          { id: 'security', label: 'Security' },
          { id: 'app', label: 'App and accountant' },
          { id: 'billing', label: 'Billing' },
        ]}
      />
    </>
  );
}
