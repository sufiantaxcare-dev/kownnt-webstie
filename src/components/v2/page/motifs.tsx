/*
 * Background motifs for inner pages (docs/PAGES_DESIGN_PLAN.md): the same bookkeeping line drawings as
 * the home page (receipt, £ coin, calendar, padlock, chart, people network, VAT boxes, ledger paper)
 * plus three new ones (phone with a notification, a moving path, a question bubble). Decorative only:
 * aria-hidden, no pointer events, and they only animate while on screen (PageMotion adds .run).
 */

export type MotifName =
  | 'receipt'
  | 'coins'
  | 'calendar'
  | 'lock'
  | 'chart'
  | 'network'
  | 'vatboxes'
  | 'ledger'
  | 'phone'
  | 'path'
  | 'bubble'
  | 'paper'
  | 'columns';

const Receipt = ({ c }: { c: string }) => (
  <svg className={`m-receipt ${c}`} viewBox="0 0 120 164">
    <path className="paper" d="M10 6 H110 V146 L100 154 L90 146 L80 154 L70 146 L60 154 L50 146 L40 154 L30 146 L20 154 L10 146 Z" />
    <path d="M28 26 H92" />
    <path d="M24 50 H66 M82 50 H96 M24 66 H58 M82 66 H96 M24 82 H70 M82 82 H96" />
    <path className="dash" d="M24 100 H96" />
    <path className="bold" d="M24 118 H54 M74 118 H96" />
  </svg>
);

const Coin = ({ c }: { c: string }) => (
  <svg className={`m-coin ${c}`} viewBox="0 0 80 80">
    <circle cx="40" cy="40" r="36" />
    <circle cx="40" cy="40" r="29" className="dash" />
    <text x="40" y="52" textAnchor="middle">
      £
    </text>
  </svg>
);

const Calendar = ({ c }: { c: string }) => {
  const cells = [];
  for (let r = 0; r < 5; r++)
    for (let k = 0; k < 7; k++) cells.push(<rect key={`${r}-${k}`} x={20 + k * 29} y={64 + r * 27} width="19" height="17" rx="4" className={r === 1 && k === 3 ? 'due' : undefined} />);
  return (
    <svg className={`m-calendar ${c}`} viewBox="0 0 230 210">
      <rect x="6" y="14" width="218" height="190" rx="18" />
      <path d="M6 52 H224" />
      <path className="bold" d="M56 4 V24 M174 4 V24" />
      {cells}
    </svg>
  );
};

const Lock = ({ c }: { c: string }) => (
  <svg className={`m-lock ${c}`} viewBox="0 0 200 240">
    <path className="shackle" d="M52 104 V70 A48 48 0 0 1 148 70 V104" />
    <rect x="24" y="104" width="152" height="124" rx="26" />
    <circle cx="100" cy="154" r="14" />
    <path d="M100 168 V194" className="bold" />
    <rect x="40" y="120" width="120" height="92" rx="16" className="dash" />
  </svg>
);

const Chart = ({ c }: { c: string }) => (
  <svg className={`m-chart ${c}`} viewBox="0 0 220 150">
    <path className="axis" d="M14 8 V136 H212" />
    <rect x="30" y="92" width="22" height="44" rx="5" />
    <rect x="66" y="74" width="22" height="62" rx="5" />
    <rect x="102" y="84" width="22" height="52" rx="5" />
    <rect x="138" y="52" width="22" height="84" rx="5" />
    <rect x="174" y="30" width="22" height="106" rx="5" />
    <path className="trend" d="M41 80 L77 62 L113 70 L149 40 L185 18" />
    <circle cx="185" cy="18" r="5" className="pt" />
  </svg>
);

const NODES: Array<[number, number]> = [
  [120, 70],
  [470, 60],
  [520, 220],
  [380, 280],
  [160, 250],
  [60, 170],
];
const Network = ({ c }: { c: string }) => (
  <svg className={`m-net ${c}`} viewBox="0 0 580 330">
    {NODES.map(([x, y]) => (
      <path key={`l${x}`} className="lk" d={`M300 150 L${x} ${y}`} />
    ))}
    <path className="lk2" d="M120 70 L60 170 L160 250 M470 60 L520 220 L380 280" />
    <circle className="hub" cx="300" cy="150" r="16" />
    <circle className="hub-ring" cx="300" cy="150" r="28" />
    {NODES.map(([x, y], i) => (
      <circle key={`n${x}`} className="nd" style={{ '--k': String(i + 1) } as React.CSSProperties} cx={x} cy={y} r="8" />
    ))}
  </svg>
);

const VatBoxes = ({ c }: { c: string }) => (
  <svg className={`m-vatboxes ${c}`} viewBox="0 0 200 150">
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((k) => {
        const n = r * 3 + k + 1;
        return (
          <g key={n}>
            <rect x={8 + k * 64} y={8 + r * 46} width="56" height="36" rx="7" className={n === 5 ? 'pm-box5' : undefined} />
            <text x={16 + k * 64} y={22 + r * 46}>
              {n}
            </text>
          </g>
        );
      }),
    )}
  </svg>
);

const Phone = ({ c }: { c: string }) => (
  <svg className={`pm-phone ${c}`} viewBox="0 0 150 250">
    <rect x="8" y="8" width="134" height="234" rx="26" />
    <rect x="18" y="18" width="114" height="214" rx="18" className="dash" />
    <path className="bold" d="M58 30 H92" />
    <g className="pm-note">
      <rect x="-10" y="70" width="170" height="44" rx="12" className="pm-note-bg" />
      <circle cx="12" cy="92" r="9" />
      <path d="M30 86 H120 M30 99 H92" />
    </g>
    <path d="M30 140 H120 M30 160 H100 M30 180 H112" />
  </svg>
);

const PathMotif = ({ c }: { c: string }) => (
  <svg className={`pm-path ${c}`} viewBox="0 0 320 160">
    <path className="pm-route dash" d="M20 120 C 80 120, 90 40, 160 40 S 250 110, 300 50" />
    <circle cx="20" cy="120" r="9" />
    <path className="pm-arrow bold" d="M286 42 L302 49 L292 63" />
    <rect x="140" y="26" width="40" height="28" rx="7" />
  </svg>
);

const Bubble = ({ c }: { c: string }) => (
  <svg className={`pm-bubble ${c}`} viewBox="0 0 160 140">
    <path d="M24 10 H136 A16 16 0 0 1 152 26 V86 A16 16 0 0 1 136 102 H70 L40 128 V102 H24 A16 16 0 0 1 8 86 V26 A16 16 0 0 1 24 10 Z" />
    <path className="bold" d="M64 44 A16 16 0 1 1 82 60 Q80 62 80 70" />
    <circle cx="80" cy="82" r="3" className="pt" />
  </svg>
);

const Paper = ({ c }: { c: string }) => (
  <svg className={`pm-paper ${c}`} viewBox="0 0 150 190">
    <path className="paper" d="M10 8 H106 L140 42 V182 H10 Z" />
    <path d="M106 8 V42 H140" />
    <path d="M30 70 H120 M30 88 H120 M30 106 H104 M30 124 H120 M30 142 H88" />
    <path className="bold" d="M30 50 H80" />
  </svg>
);

const Columns = ({ c }: { c: string }) => (
  <svg className={`pm-columns ${c}`} viewBox="0 0 220 170">
    <rect x="8" y="8" width="96" height="154" rx="14" />
    <rect x="116" y="8" width="96" height="154" rx="14" className="dash" />
    <path d="M26 40 H86 M26 64 H78 M26 88 H86 M26 112 H70 M134 40 H194 M134 64 H186 M134 88 H178 M134 112 H194" />
    <path className="pm-tick bold" d="M30 138 L42 148 L62 128" />
  </svg>
);

const RENDER: Record<MotifName, (side: 'l' | 'r', i: number) => React.ReactNode> = {
  receipt: (s, i) => <Receipt key={`receipt${i}`} c={`pm pm-${s}`} />,
  coins: (s, i) => [<Coin key={`c1${i}`} c={`pm pm-${s} pm-coin1`} />, <Coin key={`c2${i}`} c={`pm pm-${s} pm-coin2`} />],
  calendar: (s, i) => <Calendar key={`cal${i}`} c={`pm pm-${s}`} />,
  lock: (s, i) => <Lock key={`lock${i}`} c={`pm pm-${s}`} />,
  chart: (s, i) => <Chart key={`chart${i}`} c={`pm pm-${s}`} />,
  network: (s, i) => <Network key={`net${i}`} c={`pm pm-${s} pm-wide`} />,
  vatboxes: (s, i) => <VatBoxes key={`vat${i}`} c={`pm pm-${s}`} />,
  ledger: (_s, i) => (
    <div key={`led${i}`} className="m-ledger">
      <span className="rows" />
      <span className="cols" />
    </div>
  ),
  phone: (s, i) => <Phone key={`ph${i}`} c={`pm pm-${s}`} />,
  path: (s, i) => <PathMotif key={`pa${i}`} c={`pm pm-${s} pm-wide`} />,
  bubble: (s, i) => <Bubble key={`bu${i}`} c={`pm pm-${s}`} />,
  paper: (s, i) => <Paper key={`pp${i}`} c={`pm pm-${s}`} />,
  columns: (s, i) => <Columns key={`co${i}`} c={`pm pm-${s}`} />,
};

/**
 * The motif layer for a hero or section. The first motif sits on the left, the second on the right
 * (pass one for a single, quieter accent). Put it as the first child of a `.has-deco` element.
 */
export function Motifs({ names, ribbon = false }: { names: ReadonlyArray<MotifName>; ribbon?: boolean }): React.JSX.Element {
  return (
    <div className="deco pm-deco" aria-hidden="true">
      {ribbon ? (
        <svg className="ribbon pm-ribbon" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ribP" x1="0" x2="1">
              <stop offset="0" stopColor="#0569d6" />
              <stop offset=".55" stopColor="#5aa9ff" />
              <stop offset="1" stopColor="#22c3a6" />
            </linearGradient>
          </defs>
          <g className="rib-drift">
            <path className="rib-wide" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribP)" />
            <path className="rib-line" d="M-120 420 C 200 280, 420 560, 760 380 S 1260 160, 1580 240" stroke="url(#ribP)" />
            <path className="rib-flow" d="M-120 480 C 220 340, 440 620, 780 440 S 1280 220, 1580 300" stroke="url(#ribP)" />
          </g>
        </svg>
      ) : null}
      {names.map((n, i) => RENDER[n](names.length === 1 ? 'r' : i === 0 ? 'l' : 'r', i))}
    </div>
  );
}
