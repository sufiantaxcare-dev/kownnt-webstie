/*
 * Privacy and terms: the "In short" summary as a row of cards above the text
 * (docs/PAGES_REDESIGN_PLAN_V2.md §5). The wording is the page's own summary, word for word;
 * only an icon is added to each line.
 */
import { Ico } from '@/components/v2/page/parts';

export function AtAGlance({ items }: { items: ReadonlyArray<{ icon: string; text: string }> }): React.JSX.Element {
  return (
    <section className="lg-glance" aria-labelledby="glance-title">
      <h2 id="glance-title">In short</h2>
      <ul>
        {items.map((it, i) => (
          <li key={it.text} data-rv="" style={{ '--d': `${0.1 + i * 0.08}s` } as React.CSSProperties}>
            <span className="lg-glance-ico">
              <Ico id={it.icon} />
            </span>
            <span>{it.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Support: six tiles that jump to the answers below. The search clears itself if it is hiding the answer. */
export function TopicTiles({ items }: { items: ReadonlyArray<{ href: string; icon: string; label: string }> }): React.JSX.Element {
  return (
    <nav className="r4-topics" aria-label="Help topics">
      <ul>
        {items.map((t, i) => (
          <li key={t.href} data-rv="" style={{ '--d': `${0.1 + i * 0.05}s` } as React.CSSProperties}>
            <a href={t.href}>
              <span className="r4-topics-ico">
                <Ico id={t.icon} />
              </span>
              <span>{t.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
