/*
 * Block group A on /design/blocks (draft, noindex): every block with sample words. Figures on chips are the
 * demo books shown in the real screenshots (690 of 714 lines, 96%), not claims about customers.
 */
import { SCREENS } from '@/components/app-screens';
import { Ico } from '@/components/v2/page/parts';
import { NavyBand } from './navy-band';
import { PeopleSplit } from './people-split';
import { ProofStrip } from './proof-strip';
import { StageBar, StageChip, StageHero } from './stage-hero';

const PROOF = [
  { icon: 'i-briefcase', title: 'Made by accountants', note: 'Built inside a UK firm' },
  { icon: 'i-file', title: 'Making Tax Digital', note: 'Digital VAT records' },
  { icon: 'i-lock', title: 'Bank-level encryption', note: 'Read-only bank access' },
  { icon: 'i-phone', title: 'Web, iPhone and Android', note: 'Your books everywhere' },
] as const;

export function GalleryA(): React.JSX.Element {
  return (
    <div id="ga" data-gallery="a">
      <div id="ga-stage">
        <StageHero
          as="h2"
          id="ga-stage-title"
          eyebrow="Sample · StageHero"
          proofline="Built by Tax Care, a UK accounting firm"
          title="Sample page title that rises"
          highlight="with a second line in slate."
          lede={<p>Sample lede: one or two sentences about what this page is for, in plain words.</p>}
          ticks={['30-day free trial', 'No card needed', '£19 + VAT a month']}
          motif={['ledger']}
          web={SCREENS.webTransactions}
          phone={SCREENS.phoneHome}
          chips={[
            <StageChip key="a" icon="i-spark" tone="blue" title="Sorted by the AI" note="Each line’s category chosen" />,
            <StageBar key="b" title="In the books" value="96%" pct={96} note="690 of 714 lines (demo books)" />,
          ]}
        />
      </div>

      <div id="ga-proof">
        <ProofStrip items={PROOF} />
      </div>

      <section className="sec" aria-label="Sample PeopleSplit" style={{ padding: 'clamp(72px,9vw,120px) 0' }}>
        <div className="wrap" style={{ display: 'grid', gap: 'clamp(88px,10vw,140px)' }}>
          <div id="ga-people">
            <PeopleSplit
              photo={{ src: '/img/cafe.webp', width: 1200, height: 900, alt: 'A café owner working on a laptop at the counter' }}
              chip={<StageChip icon="i-receipt" title="Receipt matched" note="Sample chip on the photo" />}
              phone={SCREENS.phoneTransactions}
            >
              <p className="eyebrow">Sample · PeopleSplit</p>
              <h2>Sample heading about the people this page is for</h2>
              <p>Sample words beside the photo. The photo opens out as it comes into view, and the chip floats on its corner.</p>
              <ul className="ticks">
                <li>
                  <Ico id="i-check" />
                  Sample tick one
                </li>
                <li>
                  <Ico id="i-check" />
                  Sample tick two
                </li>
              </ul>
            </PeopleSplit>
          </div>
          <div id="ga-people-flip">
            <PeopleSplit
              flip
              photo={{ src: '/img/accountant.webp', width: 1200, height: 900, alt: 'An accountant meeting a client', focus: '70% 50%' }}
              chip={<StageChip icon="i-shield" tone="ok" title="Your accountant can see it" note="Sample chip, flipped side" />}
            >
              <p className="eyebrow">Sample · PeopleSplit flip</p>
              <h2>The same block with the photo on the right</h2>
              <p>Sample words. Use flip to alternate sides down a long page.</p>
            </PeopleSplit>
          </div>
        </div>
      </section>

      <div id="ga-band">
        <NavyBand
          eyebrow="Sample · NavyBand"
          title="Sample heading: your books in your pocket"
          text={<p>Sample words. Scroll and the phone swipes through each real screen; on a phone, tap a step.</p>}
          screens={[
            { shot: SCREENS.phoneHome, label: 'Home', note: 'Cash in the bank and what needs you today.' },
            { shot: SCREENS.phoneTransactions, label: 'Transactions', note: 'Sort new bank lines with a tap.' },
            { shot: SCREENS.phoneVat, label: 'VAT', note: 'Every return and what is due.' },
            { shot: SCREENS.phoneReports, label: 'Reports', note: 'Profit and loss whenever you need it.' },
          ]}
          cta={
            <a className="btn btn-primary" href="#ga">
              Sample button <Ico id="i-arrow" />
            </a>
          }
        />
      </div>
    </div>
  );
}
