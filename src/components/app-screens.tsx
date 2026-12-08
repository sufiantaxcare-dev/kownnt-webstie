/*
 * Real screens from the kownt.ai web and phone apps, taken with the sample
 * business "Riverside Joinery" (not a real customer). Files live in
 * public/screens as WebP at two widths: NAME-LARGE.webp and NAME-SMALL.webp.
 */

export type Shot = { src: string; large: number; small: number; width: number; height: number; alt: string };

export const SCREENS = {
  webTransactions: {
    src: 'web-transactions',
    large: 2080,
    small: 1040,
    width: 2080,
    height: 1135,
    alt: 'kownt.ai Transactions page: 690 of 714 bank lines in the books, with each line’s category chosen by the AI.',
  },
  webAi: {
    src: 'web-ai',
    large: 1400,
    small: 760,
    width: 1400,
    height: 575,
    alt: 'Ask kownt.ai: “What is my profit so far this year, and how much VAT do I owe?” answered with figures from the books.',
  },
  webReports: {
    src: 'web-reports',
    large: 1100,
    small: 640,
    width: 1100,
    height: 726,
    alt: 'Profit and loss report in kownt.ai showing revenue, cost of sales and gross profit by account.',
  },
  webVat: {
    src: 'web-vat',
    large: 1074,
    small: 640,
    width: 1074,
    height: 919,
    alt: 'A VAT return in kownt.ai with the nine-box figures worked out from the books.',
  },
  phoneHome: {
    src: 'phone-home',
    large: 600,
    small: 330,
    width: 600,
    height: 1301,
    alt: 'kownt.ai phone app home screen: cash in the bank, 96% of lines in the books and a to-do list.',
  },
  phoneTransactions: {
    src: 'phone-transactions',
    large: 600,
    small: 330,
    width: 600,
    height: 1301,
    alt: 'Transactions on the kownt.ai phone app, with bank accounts and lines waiting for review.',
  },
  phoneVat: {
    src: 'phone-vat',
    large: 600,
    small: 330,
    width: 600,
    height: 1301,
    alt: 'VAT returns on the kownt.ai phone app, with amounts due and status for each quarter.',
  },
  phoneReports: {
    src: 'phone-reports',
    large: 600,
    small: 330,
    width: 600,
    height: 1301,
    alt: 'Profit and loss report on the kownt.ai phone app.',
  },
} satisfies Record<string, Shot>;

type ImgProps = { shot: Shot; sizes: string; priority?: boolean; className?: string; decorative?: boolean };

/** A screenshot with both widths offered, so phones download the small one. */
export function Screen({ shot, sizes, priority = false, className, decorative = false }: ImgProps): React.JSX.Element {
  return (
    <img
      className={className}
      src={`/screens/${shot.src}-${shot.small}.webp`}
      srcSet={`/screens/${shot.src}-${shot.small}.webp ${shot.small}w, /screens/${shot.src}-${shot.large}.webp ${shot.large}w`}
      sizes={sizes}
      width={shot.width}
      height={shot.height}
      alt={decorative ? '' : shot.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}

/** Web app screen inside a simple browser window. */
export function BrowserFrame({ shot, sizes, priority, address = 'app.kownt.ai' }: Omit<ImgProps, 'className'> & { address?: string }) {
  return (
    <figure className="k-browser">
      <div className="k-browser-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span>{address}</span>
      </div>
      <Screen shot={shot} sizes={sizes} priority={priority} className="k-browser-img" />
    </figure>
  );
}

/** Phone app screen inside a phone outline. */
export function PhoneFrame({ shot, sizes, priority, className }: ImgProps) {
  return (
    <figure className={`k-phone${className ? ` ${className}` : ''}`}>
      <div className="k-phone-screen">
        {/* Status bar and camera cut-out, so the screen reads as a real phone. */}
        <div className="k-phone-status" aria-hidden>
          <span>9:41</span>
          <i className="k-phone-island" />
          <span className="k-phone-icons">
            <i className="k-phone-signal" />
            <i className="k-phone-battery" />
          </span>
        </div>
        <Screen shot={shot} sizes={sizes} priority={priority} className="k-phone-img" />
        <i className="k-phone-home" aria-hidden />
      </div>
    </figure>
  );
}

const GALLERY = [
  { shot: SCREENS.phoneHome, title: 'Home', body: 'Cash in the bank and what needs you today.' },
  { shot: SCREENS.phoneTransactions, title: 'Transactions', body: 'Sort new bank lines with a tap.' },
  { shot: SCREENS.phoneVat, title: 'VAT', body: 'Every return and what is due.' },
  { shot: SCREENS.phoneReports, title: 'Reports', body: 'Profit and loss whenever you need it.' },
];

/** Four phone screens in a row (scrolls sideways on small screens). */
export function PhoneGallery(): React.JSX.Element {
  return (
    <ul className="k-phone-gallery">
      {GALLERY.map((g, i) => (
        <li key={g.title} data-reveal style={{ '--d': i } as React.CSSProperties}>
          <PhoneFrame shot={g.shot} sizes="(max-width: 700px) 62vw, 240px" />
          <h3>{g.title}</h3>
          <p>{g.body}</p>
        </li>
      ))}
    </ul>
  );
}
