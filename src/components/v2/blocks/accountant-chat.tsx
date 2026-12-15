/*
 * AccountantChat (docs/PAGES_REDESIGN_PLAN_V2.md, Phase 1, group C): the home page's live shared entry.
 * An owner asks about one bank line, the accountant answers and changes the category, the audit line
 * records it, and the owner marks it resolved. Plays once when seen; Replay plays it again.
 * Always a sample: it carries a "Sample" label. Styles: v2.css (.fart, .share) and blocks-c.css (.bk-chat).
 * Tests: tests/site/blocks-c.test.mjs.
 */
import { CAccountantChat, type ChatScript } from './c-accountant-chat';

export type AccountantChatProps = {
  /** Section id, also used to label it. */
  id: string;
  /** The photo behind the chat card. Use an existing site image. */
  photo: { src: string; width: number; height: number; alt: string };
  /** The bank line both people are looking at. */
  entry: { label: string; amount: string; date?: string; account?: string };
  /** The question and the answer. `thanks` is the owner's quick reply. */
  messages: { question: string; answer: string; thanks?: string };
  /** The category before and after the accountant changes it. */
  from?: string;
  to: string;
  /** The owner's first name, used in "Signed in as …". Sample name. */
  owner?: string;
  /** Times shown on the two audit lines. */
  times?: { changed: string; resolved: string };
  /** Copy beside the card (eyebrow, heading, list). Without it the card fills the width it is given. */
  children?: React.ReactNode;
  /** Put the card on the right. */
  flip?: boolean;
  tone?: 'mist';
};

export function AccountantChat({
  id,
  photo,
  entry,
  messages,
  from = 'Needs a category',
  to,
  owner = 'Jordan',
  times = { changed: '10:42', resolved: '10:44' },
  children,
  flip = false,
  tone,
}: AccountantChatProps): React.JSX.Element {
  const script: ChatScript = {
    entry: { label: entry.label, amount: entry.amount, sub: [entry.date, entry.account].filter(Boolean).join(' · ') },
    question: messages.question,
    answer: messages.answer,
    thanks: messages.thanks ?? 'Thanks, all sorted',
    from,
    to,
    owner,
    times,
  };
  const card = (
    <div className="fart photo bk-chat-art" data-wipe="" data-clip="">
      <svg className="shape m-tick s-tick" aria-hidden="true" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" className="dash" />
        <circle cx="60" cy="60" r="42" />
        <path d="M40 61 L54 75 L82 46" className="bold" />
      </svg>
      <img className="bg" src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
      <span className="bk-sample">Sample</span>
      <CAccountantChat script={script} />
    </div>
  );
  return (
    <section id={id} className={`sec pg-sec bk-chat${tone === 'mist' ? ' sec-mist' : ''}`} aria-label={children ? undefined : 'Sample conversation with your accountant'}>
      <div className="wrap">
        {children ? (
          <div className={`frow${flip ? ' flip' : ''}`}>
            {card}
            <div className="fcopy">{children}</div>
          </div>
        ) : (
          card
        )}
      </div>
    </section>
  );
}
