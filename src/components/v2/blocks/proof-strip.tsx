/*
 * ProofStrip (docs/PAGES_REDESIGN_PLAN_V2.md §4): the home page's row of facts under the hero.
 * True, checkable facts only; each page passes its own. Two to five items; two across on phones.
 */
import { Ico } from '@/components/v2/page/parts';

export type ProofItem = { icon: string; title: string; note: string };

export function ProofStrip({ items, label = 'Why you can trust kownt.ai' }: { items: ReadonlyArray<ProofItem>; label?: string }): React.JSX.Element {
  return (
    <section className="proof bk-proof" data-block="proof-strip" aria-label={label}>
      <ul style={{ '--n': items.length } as React.CSSProperties}>
        {items.map((it, i) => (
          <li key={it.title} data-rv="" style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
            <Ico id={it.icon} />
            <p>
              <b>{it.title}</b>
              <span>{it.note}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
