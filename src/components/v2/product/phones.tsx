/*
 * Phone-app pieces for the new design: the store buttons and the gallery of real app screens.
 * Same content as components/app-screens.tsx (PhoneGallery) and the old /app store badges.
 */
import qrcode from 'qrcode-generator';
import { SCREENS } from '@/components/app-screens';
import { PhoneShot, delay } from '@/components/v2/page/parts';
import { Carousel } from './carousel';

/** A store button: a link once the store has approved the app, a quiet "Coming soon to" label until then. */
export function StoreButton({ store, url }: { store: 'App Store' | 'Google Play'; url: string | null }): React.JSX.Element {
  const label = store === 'App Store' ? 'Download on the App Store' : 'Get it on Google Play';
  const logo =
    store === 'App Store' ? (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"
        />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1zm11.2 8.8 2.7-2.8L5.3.9l9.5 9.7zm0 2.8-9.5 9.7 12.2-6.9-2.7-2.8zm5.6-4.4-2.4-1.4-3 3.1 3 3.1 2.4-1.4c.9-.5.9-2.9 0-3.4z" />
      </svg>
    );
  const words = (
    <>
      {logo}
      <span>
        <small>{url ? (store === 'App Store' ? 'Download on the' : 'Get it on') : 'Coming soon to'}</small>
        <b>{store}</b>
      </span>
    </>
  );
  return url ? (
    <a className="ap-store" href={url} rel="noopener" aria-label={label}>
      {words}
    </a>
  ) : (
    <span className="ap-store" aria-disabled="true">
      {words}
    </span>
  );
}

const GALLERY = [
  { shot: SCREENS.phoneHome, title: 'Home', body: 'Cash in the bank and what needs you today.' },
  { shot: SCREENS.phoneTransactions, title: 'Transactions', body: 'Sort new bank lines with a tap.' },
  { shot: SCREENS.phoneVat, title: 'VAT', body: 'Every return and what is due.' },
  { shot: SCREENS.phoneReports, title: 'Reports', body: 'Profit and loss whenever you need it.' },
];

/** Four phone screens in a row; a sideways scroll on small screens. */
export function PhoneGallery(): React.JSX.Element {
  return (
    <ul className="ap-gallery" data-clip="">
      {GALLERY.map((g, i) => (
        <li key={g.title} data-rv="" style={delay(i)}>
          <PhoneShot shot={g.shot} sizes="(max-width: 700px) 62vw, 240px" w="clamp(190px, 19vw, 250px)" />
          <h3 className="h2">{g.title}</h3>
          <p>{g.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** The four screens as a swipe carousel with arrows and dots (the app page). */
export function PhoneCarousel(): React.JSX.Element {
  return (
    <Carousel labels={GALLERY.map((g) => g.title)}>
      {GALLERY.map((g, i) => (
        <div className="ap-slide" key={g.title}>
          <PhoneShot shot={g.shot} sizes="(max-width: 700px) 62vw, 260px" priority={i === 0} w="clamp(200px, 20vw, 260px)" />
          <h3 className="h2">{g.title}</h3>
          <p>{g.body}</p>
        </div>
      ))}
    </Carousel>
  );
}

/** "Open this page on your phone": a QR code drawn on the server, shown on desktop only. */
export function AppQr({ url }: { url: string }): React.JSX.Element {
  const q = qrcode(0, 'M');
  q.addData(url);
  q.make();
  const svg = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  const shown = url.replace(/^https?:\/\//, '');
  return (
    <div className="ap-qr" data-glow="">
      <div className="ap-qr-code" role="img" aria-label={`QR code for ${shown}`} dangerouslySetInnerHTML={{ __html: svg }} />
      <div>
        <b>On your computer?</b>
        <p>Scan with your phone’s camera to open this page there.</p>
        <small>{shown}</small>
      </div>
    </div>
  );
}

/** Three phones fanned out, for the top of the app page. */
export function PhoneFan(): React.JSX.Element {
  return (
    <div className="ap-fan">
      <PhoneShot shot={SCREENS.phoneTransactions} sizes="200px" className="ap-fan-l" />
      <PhoneShot shot={SCREENS.phoneHome} sizes="240px" priority className="ap-fan-c" />
      <PhoneShot shot={SCREENS.phoneVat} sizes="200px" className="ap-fan-r" />
    </div>
  );
}
