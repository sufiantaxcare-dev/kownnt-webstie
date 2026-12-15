/*
 * ReceiptSnap (docs/PAGES_REDESIGN_PLAN_V2.md §4): the home "snap a receipt, it finds its own bank line"
 * demo as a block. A phone scans the receipt, the fields it read appear one by one, then the bank line
 * it matched slides in. Always labelled (default "Demo · sample receipt"): nothing is read or saved.
 */
import { SnapDemo, type SnapBank, type SnapReceipt } from './b-snap';

export type { SnapBank, SnapReceipt };

export function ReceiptSnap({
  receipt,
  bank,
  image = '/img/phone-scan-600.webp',
  imageAlt = 'kownt.ai phone app scanning a paper receipt, with the receipt lined up inside the frame',
  label = 'Demo · sample receipt',
}: {
  receipt: SnapReceipt;
  bank: SnapBank;
  image?: string;
  imageAlt?: string;
  label?: string;
}): React.JSX.Element {
  return (
    <div className="bk-snap">
      <SnapDemo receipt={receipt} bank={bank} image={image} imageAlt={imageAlt} label={label} />
    </div>
  );
}
