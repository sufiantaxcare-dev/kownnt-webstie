# Every page like the home page: design plan (14 Dec 2026)

Goal: every kownt.ai page looks, moves and responds like the home page. The current step only moves the pages over (content, layout, new header and footer). This plan adds the home page's three layers to each page:

1. **Backgrounds:** a page-specific motif in the hero, mist and white bands, and the navy close.
2. **Motion:** gentle reveals and the home page's signature moves.
3. **Interaction:** one real "try it" element per page.

## 1. Research

**The home page's system (the reference).** It works because of five things:

- **Surfaces:** white paper and Mist #ecf1f8, alternating. Navy is used only twice (the app band and the close).
- **Hero:** a blue radial wash with a faint dot grid.
- **Motifs:** bookkeeping line drawings (receipt, £ coins, ledger, VAT boxes, calendar, padlock, chart, people network). They float slowly and only animate while on screen.
- **Motion:**
  - Headings rise word by word.
  - Blocks fade up in a light stagger.
  - Photos open out with a "wipe".
  - Numbers count up.
  - The art drifts slightly with scroll.
- **Interaction:** every major section has one thing to try (approve a line, ask a question, submit a pretend VAT return, move a slider). Each is labelled honestly where nothing is real.

**Outside research, and what we take from it:**

- **Pricing pages:**
  - One highlighted plan, and one clear button per plan.
  - A calculator when the price depends on how much you use. Ours depends on the number of businesses and clients.
  - A comparison or "what's included" block under the cards.
  - On phones, stack the plans and make tables scroll sideways.
  - Sources: [SaaSFrame](https://www.saasframe.io/blog/10-ui-patterns-that-drive-pricing-pages-conversions-in-2026), [Baymard via CrazyEgg](https://www.crazyegg.com/blog/pricing-page/), [Stigg](https://www.stigg.io/blog-posts/7-great-saas-pricing-page-examples-and-why-they-work).
  - Not copied: an unsourced claim that "3+ interactive elements convert worse". We keep pricing to two tools anyway.
- **Legal pages:**
  - A plain-language summary first, then the full text ("layered").
  - A table of contents, real section headings, and links to each section.
  - A long contents list gets tedious, so highlight where you are.
  - Sources: [NN/g](https://www.nngroup.com/articles/privacy-policies-terms-use-pages/), [IAPP](https://iapp.org/news/a/2012-09-01-best-practices-in-drafting-plain-language-and-layered-privacy-po), [CNIL design](https://design.cnil.fr/en/?p=8189), [Smashing](https://smashingmagazine.com/2020/10/website-policy-disclosure-pages/).
- **Motion:**
  - Give motion a budget: every animation must have a job (guide the eye, show cause and effect, or confirm an action), or it goes.
  - Keep timings and easings as shared tokens so every page feels the same.
  - JavaScript motion must check the reduced-motion setting itself.
  - Anything that runs longer than 5 seconds must pause when off screen or on request.
  - Scroll-linked CSS is not supported everywhere, so it needs a still fallback.
  - Sources: [web.dev](https://web.dev/learn/accessibility/motion), [Primer](https://primer.style/accessibility/design-guidance/motion-and-animation), [JM Family DS](https://webgency.github.io/design-system/foundations/motion).
- **Articles:**
  - Designers disagree about reading-progress bars ([Digiday](https://digiday.com/media/designers-hate-article-progress-bar/feed/)).
  - We use a thin line under the header, plus "x min left". It is quiet, useful on long guides, and absent on short pages.

## 2. Shared system (built once, used everywhere)

| Layer | What | Rule |
|---|---|---|
| Hero background | Blue wash + dot grid + **one motif per page** (line art, 2–3 shapes, slow float) | The motif fits the page's subject. Animates only while on screen. |
| Bands | White and Mist alternate. Navy only for the close (and the app page's phone band). | Neighbouring bands must contrast clearly (home lesson). |
| Close | The home close (navy, ribbon, owner photo, phone, store badges) | Same on every page. Optional words from that page only. |
| Headings | Hero h1 rises word by word. Section h2s fade up. | No word animation below the hero; it would get tiring. |
| Reveals | Fade-up 28px, 0.9s, 0.08s stagger | Shared token (`--d`). Everything is shown at once with reduced motion. |
| Pictures | Screens and photos open with a wipe. Hero art drifts slightly with scroll. | No drift on phones or with reduced motion. |
| Numbers | Count up once when seen | Only real figures from site.ts or content. |
| Cards | Lift on hover, a soft cursor glow on desktop | No tilt on text-heavy cards. |
| Try it | One interactive element per page (see section 3) | Works with the keyboard, states its result in words, says "Demo" if nothing is saved or sent. |

Motifs available (reused from the home page, plus 3 new):

- From the home page: receipt, £ coins, ledger paper, VAT boxes, calendar, padlock, chart, people network, figures.
- New: **phone + notification** (app), **arrow path** (switch), **question bubble** (support/404).

## 3. Page by page

| Page | Hero motif | Motion | Try it |
|---|---|---|---|
| **Pricing** | £ coins + receipt | Count-up £19, animated border on the main plan | **Price calculator:** businesses 1–20 → monthly total with VAT. **Accountant slider:** clients → what the firm pays at £14.25 vs £19. **Trial timeline:** Today → reminder a week before → day 30. |
| **Product tour** | Ledger paper + chart | Sticky chips for the features (scroll-spy), screens wipe in | Jump chips. The **approve-a-line** demo and the **ask kownt.ai** demo from the home page, labelled Demo. |
| **Get the app** | Phone + notification | Phone rises and turns into view. Swipe gallery with a dot pager. | **Screen gallery:** swipe or arrows (Home, Transactions, VAT, Reports). **QR code** to open on your phone (desktop). |
| **Accountants** | People network | Client list rows stagger in | **Client switcher** (sample clients, labelled Sample). **Firm cost slider** (clients × partner price). |
| **Support** | Question bubble | Topic cards stagger | **Help search:** type and the topics and answers filter live. Contact cards. |
| **Resources** | Calendar | Calendar fills as you scroll | **VAT deadline checker** (existing logic), with an animated quarter timeline |
| **Privacy / Terms** | Padlock (privacy) and plain paper (terms), very faint | Summary cards fade up; nothing else moves | Sticky contents with "you are here", copy-link on each heading, reading line under the header, back to top |
| **404** | Lost receipt drifting | Receipt floats | Search the site's pages, popular links |
| **About** | People network | Timeline line draws as you scroll | None besides the story timeline (company facts from the page only) |
| **Sole traders** | Receipt + calendar | MTD dates timeline draws | **MTD start checker** (same logic as the tool), or a link to it |
| **vs Xero** | Two columns of figures | Table rows fade in | **"Show only differences"** toggle. Sticky table header. Sideways scroll on phones. |
| **AI bookkeeping** | Ledger + figures | Lines sort themselves | **Approve-a-line demo** (from the home page), labelled Demo |
| **MTD checker** | VAT boxes + calendar | Result timeline animates | The checker as step cards with a clear answer |
| **Blog** | Paper + figures | Cards stagger | **Topic chips** filter the list. Featured article card. |
| **Article** | none (reading first) | Reading line, contents highlight | Contents, copy link, "x min left", related articles |
| **Switch** | Arrow path | Steps line draws as you scroll | **Moving checklist:** tick items, see how much is left (kept on your device only) |

## 4. Honesty rules (unchanged)

- No invented numbers, reviews, customers or time-saved claims.
- Sample data is labelled Sample, and demos say "Demo: nothing is sent".
- Draft pages keep their draft note.

## 5. Build order (test first each time)

1. **Shared layer:**
   - the motif library;
   - hero motif slot;
   - word-rise heading;
   - wipe and drift;
   - count-up;
   - card glow;
   - run-only-when-visible;
   - reduced motion.
   Tests: motifs pause off screen, reduced motion shows everything, no layout shift.
2. **Live pages:** pricing, product, app, accountants, support, resources, privacy, terms, 404.
3. **Drafts:** about, sole traders, vs Xero, AI bookkeeping, MTD checker, blog, article, switch.
4. **Check:**
   - screenshots at 1440 and 390 for every page;
   - full test run;
   - keyboard pass on each "try it";
   - reduced-motion pass.

## 6. Status (15 Dec 2026)

- **Built:** every page in section 3.
- **Tests:** the full suite (`node --test --test-concurrency=1 tests/site/*.test.mjs` after `npm run build`) passes, 227 of 227.
  - New test files: motion, price-calc, pricing-page, product-pages, legal-pages, template-pages, content-pages.
- **Shared layer:** `components/v2/page/` (parts, motifs, motion, legal, toc), plus `app/(v2)/pages.css`.
- **Page-specific code:** `components/v2/{pricing,product,legal,templates,content}/`, plus `pages-*.css`.
- **To decide:**
  - The sample client names on /accountants: Riverside Joinery and Harbour View Café already appear in the site's screenshots; Northfield Plumbing and Willow Hair Studio are new.
  - Blog: no articles are approved yet, so it shows "No guides yet".
