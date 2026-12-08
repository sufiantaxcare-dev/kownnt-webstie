# Home page refresh (8 Dec)

Goal: a home page that looks more professional, is easier to scan, and is shorter.

| Section | Before | After |
|---|---|---|
| Hero | Slogan line under the buttons | Row of facts with ticks: free trial, price + VAT, cancel any time, made by UK accountants (from `site.pricing`) |
| Pain | Struck-through pills | "Without kownt.ai ✕ / With kownt.ai ✓" cards (`PAIN_POINTS` + `GAINS` in `content/home.ts`) |
| Features | Long bento of six cards with half-empty screens | One tabbed showcase (`components/feature-tabs.tsx`): 6 tabs with icons, words + ticks on the left, real screen or live demo on the right. Moves on every 7s while on screen, stops when a tab is picked or with reduced motion. Arrow keys work. |
| Who it is for | Cards without links | Link under each card, only when that page is live (`linkable`) |
| Security | Text grid | An icon on each point |
| Closing | `CtaBand` | `CtaPanel` (photo, trial facts) |
| Spacing | Two full section paddings stacked (~240px gaps) | `.k-home > .k-section` uses a smaller padding |

Also: the sticky header background is now 94% opaque so page text no longer shows through it.

CSS: section 18 at the end of `globals.css` (`.k-hero-facts`, `.k-ba*`, `.k-ft*`, `.k-who-link`, `.k-trust-icon`, `.k-home`).
The old `.k-bento` rules are kept: nothing on the home page uses them any more, so they can be removed later.
