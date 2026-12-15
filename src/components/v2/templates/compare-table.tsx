'use client';

/*
 * The comparison table (docs/PAGES_DESIGN_PLAN.md, vs Xero): grouped rows, a header that stays in
 * view while you scroll the page, and "Show only differences" to hide rows where both answers match.
 * Rows fade in one after another when the table comes into view (CSS, on the wrapper's "in").
 */
import { useState } from 'react';

/** true = yes, false = no, a string = the detail (a price, "Add-on", "Prepare only"). */
export type Cell = boolean | string;
export type CompareGroup = { group: string; rows: Array<{ feature: string; us: Cell; them: Cell }> };

function CellView({ value }: { value: Cell }): React.JSX.Element {
  if (value === true)
    return (
      <span className="tp-yes">
        <svg className="ico" aria-hidden="true">
          <use href="#i-check" />
        </svg>
        <span className="sr">Yes</span>
      </span>
    );
  if (value === false)
    return (
      <span className="tp-no">
        <span aria-hidden="true">–</span>
        <span className="sr">No</span>
      </span>
    );
  if (/to confirm/i.test(value)) return <span className="tp-warn">{value}</span>;
  return <span>{value}</span>;
}

const differs = (a: Cell, b: Cell): boolean => String(a).trim().toLowerCase() !== String(b).trim().toLowerCase();

export function CompareTable({ them, table }: { them: string; table: CompareGroup[] }): React.JSX.Element {
  const [only, setOnly] = useState(false);
  const total = table.reduce((n, g) => n + g.rows.length, 0);
  const different = table.reduce((n, g) => n + g.rows.filter((r) => differs(r.us, r.them)).length, 0);
  let k = 0;
  return (
    <div className="tp-compare-box">
      <div className="tp-compare-bar">
        <button type="button" id="tpDiffs" className="tp-toggle" aria-pressed={only} onClick={() => setOnly(!only)}>
          <span className="tp-toggle-track" aria-hidden="true">
            <i />
          </span>
          Show only differences
        </button>
        <p className="tp-compare-count" aria-live="polite">
          Showing <b className="num">{only ? different : total}</b> of {total} features
        </p>
      </div>
      <div className="pg-table-wrap tp-compare" data-rv="" data-only={only ? 'true' : 'false'}>
        <table className="pg-table">
          <caption className="sr">kownt.ai compared with {them}</caption>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col" className="tp-us-col">
                kownt.ai
              </th>
              <th scope="col">{them}</th>
            </tr>
          </thead>
          {table.map((g) => {
            const visible = g.rows.filter((r) => !only || differs(r.us, r.them));
            return (
              <tbody key={g.group} hidden={visible.length === 0}>
                <tr className="tp-group">
                  <th scope="colgroup" colSpan={3}>
                    {g.group}
                  </th>
                </tr>
                {g.rows.map((r) => {
                  const show = !only || differs(r.us, r.them);
                  return (
                    <tr key={r.feature} hidden={!show} style={{ '--i': k++ } as React.CSSProperties} data-diff={differs(r.us, r.them) ? 'true' : 'false'}>
                      <th scope="row">{r.feature}</th>
                      <td className="tp-us-col">
                        <CellView value={r.us} />
                      </td>
                      <td>
                        <CellView value={r.them} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </div>
    </div>
  );
}
