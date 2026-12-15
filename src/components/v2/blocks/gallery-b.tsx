/* Block group B on /design/blocks: ScrollStory (laptop and phone) and ReceiptSnap, with labelled sample content. */
import { SCREENS } from '@/components/app-screens';
import { ScrollStory, storyShot } from './scroll-story';
import { ReceiptSnap } from './receipt-snap';

function SuggestionLayer(): React.JSX.Element {
  return (
    <div className="bk-note" style={{ right: '4%', top: '20%' }}>
      <span className="bk-note-h">
        <span className="ci">
          <svg className="ico" aria-hidden="true">
            <use href="#i-spark" />
          </svg>
        </span>
        AI suggestion · Sample
      </span>
      <span>
        <b>Harbour View Cafe Ltd</b> goes to <b>Subsistence</b>.
      </span>
    </div>
  );
}

function VatLayer(): React.JSX.Element {
  return (
    <div className="bk-note" style={{ left: '4%', bottom: '14%' }}>
      <span className="bk-note-h">
        <span className="ci ok">
          <svg className="ico" aria-hidden="true">
            <use href="#i-check" />
          </svg>
        </span>
        Sample business
      </span>
      <span>Every box worked out from the books.</span>
    </div>
  );
}

export function GalleryB(): React.JSX.Element {
  return (
    <>
      <ScrollStory
        id="gal-story-laptop"
        tone="mist"
        eyebrow="Block: ScrollStory · laptop"
        title="One place for the whole job."
        lede="Sample content. Scroll, click a step, or use the arrow keys."
        frame="laptop"
        steps={[
          { title: 'Bank lines sort themselves', body: 'Every line gets a category. You check and approve.', shot: storyShot(SCREENS.webTransactions), layer: <SuggestionLayer /> },
          { title: 'VAT worked out each quarter', body: 'Every box of the return, from your own books.', shot: storyShot(SCREENS.webVat, true), layer: <VatLayer /> },
          { title: 'Reports you can read', body: 'Profit and loss, live, in plain words.', shot: storyShot(SCREENS.webReports, true) },
        ]}
      />

      <ScrollStory
        id="gal-story-phone"
        eyebrow="Block: ScrollStory · phone"
        title="Your books in your pocket."
        lede="The same block with a phone frame and four steps."
        frame="phone"
        steps={[
          { title: 'Home', body: 'Cash in the bank and what needs you today.', shot: storyShot(SCREENS.phoneHome) },
          { title: 'Transactions', body: 'Sort new bank lines with a tap.', shot: storyShot(SCREENS.phoneTransactions) },
          { title: 'VAT', body: 'Every return and when it is due.', shot: storyShot(SCREENS.phoneVat) },
          { title: 'Reports', body: 'Profit and loss whenever you need it.', shot: storyShot(SCREENS.phoneReports) },
        ]}
      />

      <section className="sec sec-mist" aria-labelledby="gal-snap-title">
        <div className="wrap bk-gal-grid">
          <div className="sec-head">
            <p className="eyebrow">Block: ReceiptSnap</p>
            <h2 className="h1" id="gal-snap-title">
              Snap a receipt. It finds its own bank line.
            </h2>
            <p className="lead">Plays once when seen. Use the step buttons, or play it again.</p>
          </div>
          <ReceiptSnap
            receipt={{ supplier: 'Harbour View Cafe Ltd', date: '24 Oct 2026', total: '£23.00', vat: '£3.83', category: 'Subsistence' }}
            bank={{ label: 'Harbour View Cafe Ltd', detail: '24 Oct 2026 · Cash', amount: '−£23.00' }}
          />
        </div>
      </section>
    </>
  );
}
