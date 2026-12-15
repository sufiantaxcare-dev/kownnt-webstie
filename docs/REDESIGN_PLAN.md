# kownt.ai website redesign: research and UI/UX plan

Status: plan only, nothing built. Written 11 Dec 2026 for review.

## v2 (11 Dec 2026, replaces the direction below)

The calm and motion prototypes were both still called "not professional". After studying Xero, FreeAgent, Pilot, Ramp, Mercury, Revolut Business, Coconut and Stripe, plan v2 (full version on the plan web page) sets:

- **Diagnosis:** template hero (centred, "New" pill, blobs, grid), no proof near the headline, product too small and dark, no people, 13 same-looking card sections, gimmick motion (self-clicking cursor, hash scramble), no mobile app, timid type.
- **Rules:** one idea per screen; proof beside the promise (true facts only); big light real screenshots; real UK owners in photos; the app in hero, own section and final CTA; calm colour; scroll-led motion only, nothing autoplays or loops.
- **System:** Geist only; display 72px/600/-4%, two-tone headline; paper #FBFBF9, stone #F2F2EE, ink #0B1020, slate #6B7286, blue #0569D6, navy #0A1226 for two bands; 12-col 1200px grid; CSS laptop + iPhone frames; max two floating chips; official store badges; Lucide icons.
- **Home page (10 sections):** header; hero (proof line, two-tone headline, CTA + "Get the app", ticks, owner photo + laptop + iPhone + 2 chips); proof strip; pinned laptop product tour; 3 alternating feature rows (Ask box is visitor-started); **mobile app dark band** (pinned iPhone cycling phone-home/transactions/vat/reports with captions, store badges + QR on desktop; swipe row + single OS-detected badge on phones; "Coming soon" + email until approved); MTD section; who it's for photo cards; security in plain words; pricing + FAQ; final CTA with badges.
- **Motion:** Lenis (desktop), picture wipe + small zoom-out, headline line rise once, pinned laptop and phone, slight chip parallax, 2px hover lift; one easing, 600–900ms; reduced motion = no movement, no pinning.
- **Build order with sign-off:** 1 style sheet page → 2 hero + app section → 3 full prototype → 4 Next.js on redesign-2026, tests first → 5 other pages + /app → 6 Netlify preview, go live.
- **Open:** app store status/links, real proof (reviews, quotes), OK to name Tax Care Certified Accountants up top, VAT "file" vs "prepare".
- **Approved 11 Dec.** Prototype v2: `docs/prototype-v2/` (logic tests: `node --test docs/prototype-v2/logic.test.mjs`, 9 passing). App store state is one setting (`APP.status` 'soon' | 'live' plus the two store links) in the page script; the bottom-left switch is for review only. Web screenshots are dark; light-mode web shots would suit the light page better if the app has them.

### Building it into the real site (14 Dec 2026, stage 1 built)

- **Stage 1, home page:** the prototype becomes the real home page. Everything else stays as it is for now.
  - Two style families run side by side, with no clash. The site uses plain links, so every page is a full load. The app has one root layout (html, fonts) and two route groups:
    - `(classic)`: all current pages, with globals.css and the old header and footer.
    - `(v2)`: the new design, with v2.css and the new header and footer.
  - A page moves to the new design by moving its folder from `(classic)` to `(v2)` and restyling it.
  - The prototype markup is converted to React section components (src/components/v2/). Its script becomes one client module, with logic.js as src/lib/home-logic.ts. Lenis and the QR code come from npm instead of a CDN.
  - The hero is "Stage". The prototype switch bar is not part of the site.
  - App store status comes from content/site.ts (store URL set means live).
  - The film plays YouTube through the IFrame API. That keeps the scene progress, the pause chip and the end card. The ambient glow uses the current scene's still, because YouTube's picture can't be read.
  - Real links go in: Log in, Start free trial (sign-up), and footer routes.
  - Tests: the prototype tests are ported to tests/site/. They run against the static build (out/), served on a local port. YouTube is replaced by a stand-in player in tests.
  - Stage 1 result: `npm run build` passes (24 pages). `node --test --test-concurrency=1 tests/site/*.test.mjs`: 139 pass, 0 fail.
  - Draft pages stay out of the live build, as before. So the menu and footer show fewer links than the prototype: Solutions has only Accountants, and Resources has VAT deadline checker and Support. They fill in as drafts are approved. A test checks that every internal link on the home page opens a real page.
  - Kept from the old home page: the Business email section (Gmail / Microsoft 365, Google Limited Use statement), which Google's OAuth check needs. It sits after the FAQ.
  - Taken out because they would mislead: the FAQ "Was this helpful?" buttons (nothing was recorded). The MTD demo submit is labelled "Demo: nothing is sent". The "notify me" form really sends (newsletter form, or an email to us).
  - Regenerating: tools/port-v2.mjs (markup and CSS) and tools/make-home-motion.mjs (page script). Hand edits since then: header.tsx, footer.tsx, email.tsx, v2.css additions at the end, Start-trial links and the MTD demo label.
- **Stage 2, other pages:** move them one by one to the new design. Order: page templates, pricing, product and features, solutions, resources, then legal.

### Your accountant: a live conversation (11 Dec 2026, built)

- The shared entry plays like a real chat when seen:
  1. Jordan types and sends.
  2. The message shows "Seen", and "Your accountant is here" comes online.
  3. The accountant types and replies.
  4. The category flips from "Needs a category" to Sundry Expenses.
  5. The audit line appears with a time.
- The chat sits in a fixed window. Older lines scroll up and fade, so the card never covers the faces.
- The three points beside it light up in step: online for free access, the reply for questions kept with the entry, and the audit line for every change recorded.
- "Thanks, all sorted" (owner view only) marks the entry Resolved and adds "Marked as resolved by Jordan".
- A replay button runs the chat again. The You / Your accountant switch changes who is shown as here.
- On scroll, the photo zooms slowly and the card drifts (desktop only).
- With reduced motion, the finished chat shows straight away.
- Tests: accountant.test.mjs.

### FAQ: search, topics, guided answers (11 Dec 2026, built)

- **Left column (stays in view on desktop):**
  - A search box that filters as you type, highlights matches, shows a count, and opens the first match.
  - Topic chips: All, Your books, Security, App and accountant, Billing.
  - A "Still have a question?" card linking to the team. It is hidden on phones.
- **Questions:**
  - Numbered 01–06, sliding in one after another. The first opens by itself when seen.
  - One open at a time. A blue side bar marks the open one, and the plus turns into a blue ×.
  - Each answer has a link to the relevant page section and a "Was this helpful?" Yes/No (thanks only, nothing is sent).
  - Arrow keys, Home and End move between questions.
- Tests: faq.test.mjs.

### Footer: same layout as the live site (11 Dec 2026, built)

- Copied from the live footer (src/components/footer.tsx), without the newsletter and social icons:
  - Brand and one-line pitch beside four columns: Product, Solutions, Resources, Company.
  - A rounded strip: "Questions? We're real people." with the email, and "Get the app" with two store buttons. The buttons say "Coming soon to" or "Download on the" / "Get it on", following the app switch.
  - Bottom bar: copyright, legal links, Back to top. Under it: company details and three green-dot trust points.
  - A giant faint "kownt.ai" wordmark behind, cut off by the bottom edge, and a blue glow at the top.
- Links that have no section in the prototype (vs Xero, Blog, About us, legal pages) are "#" for now. In Next.js they use the real routes from footerNav() and legalLinks().
- Tests: footer.test.mjs.

### Promo film section (14 Dec 2026, built)

- New section "The film" between the trust strip and the product tour: "See kownt.ai at work. In under two minutes."
- Poster: a clean frame of the bakery owner with her phone (img/film-poster.jpg, from the story clip shot-11, no burned-in subtitles). The same 4-second clip loops silently behind it while it is on screen (img/film-loop.mp4). Off under reduced motion.
- Play button and caption sit bottom-left so they don't cover her face. The frame grows from 82% to full size as it scrolls into view (desktop).
- Chapter chips jump to each scene: 0:00 Sound familiar?, 0:28 Snap a receipt, 0:36 Your bank, sorted, 0:44 Get paid, 0:52 VAT, ready, 1:05 Admin, handled, 1:25 Just ask (times from the film's Film.tsx). The current chapter lights up while the film plays.
- Player: on the real site (https) it is the YouTube video 9zWEuTOdCv8 in the youtube-nocookie player, loaded only on click. A local file and the artifact viewer cannot play YouTube (Error 153 / blocked frames), so there it plays a 720p copy of the same render (img/film.mp4, 6.8 MB). "Watch on YouTube" link always shown, following the chosen chapter.
- Next.js: use the YouTube player only; the local copy is not needed.
- Tests: film.test.mjs.
- **Cinematic pass (14 Dec):**
  - Lights dim: the section fades to near-black (with drifting blue bokeh like the film) as the player reaches the middle of the screen; the heading turns white and the header goes dark. While the film plays it stays fully dark.
  - Ambient glow: a 48×27 copy of the current picture (poster, loop or film) is drawn every 160 ms and blurred behind the frame.
  - Poster title "SOUND FAMILIAR?" types in letter by letter in the film's spaced lettering.
  - A round "Play" cursor follows the mouse over the poster (mouse only, off under reduced motion).
  - Scene strip: seven stills from the film with time, title and a progress bar that fills as each scene plays; the current scene glows.
  - Pause chip ("Paused at 0:31 · Snap a receipt" + Start free trial) and an end card (Start free trial / Watch again). Esc pauses; scrolling the player out of view pauses it.
  - YouTube mode: scene bars mark the chosen scene only (no progress without the YouTube API); no pause chip or end card.
  - Tests: film2.test.mjs.

### Security cards: a live demo in each (11 Dec 2026, built)

- **Encrypted:**
  - "Supplier Bill Run −£120.00" scrambles into stored ciphertext (dark, green text) once seen.
  - The button switches between "what is stored" and "what you see".
- **Read-only bank access:**
  - See transactions and See balances are ticked.
  - "Move money" is crossed out. "Try it" shakes the row and says it is blocked because access is read-only.
- **Two-step sign in:**
  - Six code boxes and a 30-second countdown ring.
  - "Send me a code" types a code in, digit by digit, then shows "Signed in".
- **Every change recorded:**
  - A new "Invoice sent" entry slides in when seen.
  - "Edit an old entry" turns the oldest entry red with "Flagged: changed after it was recorded". Undo clears it.
- **Every card:** tilts slightly toward the pointer with a soft glow. There is no tilt with reduced motion, and the demos still work instantly.
- Tests: security.test.mjs.

### Making Tax Digital: play, explain, submit (11 Dec 2026, built)

- **The three steps play in order when seen:**
  1. Records ticks.
  2. "Return worked out" is current while Boxes 1 to 7 arrive one by one and count up.
  3. "You check and submit" becomes the live step, and the declaration tick-box pulses.
- **Hovering or tabbing to a total shows its sum:** Box 3 marks Boxes 1 and 2 with "+". Box 5 marks Box 3 with "+" and Box 4 with "−".
- **Pretend submit:**
  - Tick "I've checked this return", then "Submit to HMRC".
  - It shows "Sending…", then "Sent to HMRC. Pay £39.19 by 7 November 2026."
  - Step 3 ticks, the label turns green "Submitted to HMRC", and the floating card reads "Return sent to HMRC".
  - "Start again" resets it.
- **Due-date card:** a quarter timeline runs from the quarter start, past the quarter end marker, to the due date, with a pulsing "today" dot. Switching the quarter-end months slides it, and the day count animates.
- **Background:** the calendar fills in day by day as the section scrolls up.
- New logic: quarterProgress in logic.js.
- Tests: mtd.test.mjs.

### Mobile app section: smooth scroll-driven swipes (11 Dec 2026, built)

- Screens sit side by side inside the phone like app tabs. Each holds for most of its step, then glides to the next over the last 30% of the scroll. Leaving screens shrink and dim slightly.
- The floating card for each screen slides and fades with it instead of popping in.
- The phone rises from below and turns to face you as the section arrives, then leans slightly into each swipe.
- Each step's white line fills as you scroll through it.
- A blue progress ring round the phone fills up, with a dot per step that lights when reached.
- Clicking a step still scrolls to it. Phones and reduced motion keep the swipe carousel.
- Tests: app.test.mjs.

### Scroll motion for the tour and pricing (11 Dec 2026, built)

- **Tour:**
  - The laptop lid opens and the screen brightens as the section arrives.
  - The camera pushes toward each step's focus, then eases out.
  - Screens slide up and blur as the next one rises in.
  - The VAT step ticks Boxes 1 to 7 before lighting Box 5.
- **Pricing:**
  - The cards swing in from each side and meet.
  - The £ coins and the glow drift.
  - The firm slider sweeps from 1 to 10 clients once.

### Pricing: work out your price (11 Dec 2026, built)

- **Business plan:** "Everything included" badge; a slow light runs round the card's border; £19 counts up when seen; a **Businesses − 1 +** counter (1 to 20) updates the price, the "for 3 businesses" line and the price including VAT; features tick in one by one; a two-step trial line under the button: *Today — start free, no card needed* → *Day 30 — £19 + VAT a month if you stay. Cancel any time.*
- **Firm plan:** a **clients slider** (1 to 50, starts at 10) showing what the firm pays at £14.25 + VAT per client and what it saves against £19 each (10 clients: £142.50, save £47.50).
- Sums in logic.js (`planTotal`, `firmSaving`, pence-exact) with unit tests; `pricing.test.mjs` (5).

### Who it's for: interactive cards on a tinted stage (11 Dec 2026, built)

- **Background:** the section stays white (band plan), but the cards sit on a large rounded panel with a soft blue gradient and a moving "people network" motif (a firm in the middle linked to its clients; links flow, client dots pulse, the hub sends out a ring).
- **"Show me" picker:** Everyone / Limited company / Sole trader / Accounting firm. Picking one rings that card in blue, opens its list and dims the others; on phones it also scrolls to the card.
- **Cards:** white cards with the photo inset, a product chip on each photo (VAT return ready £39.19; Receipt matched £23.00; Every client in one view), the price (£19 + VAT a month, or Free firm account · 25% partner discount), and a three-point "what you get" list that opens on hover or keyboard focus (always open on phones). Cards lift on hover with a soft light that follows the cursor.
- Tests: `who.test.mjs` (5).

### Product tour: scroll-built stories (11 Dec 2026, built)

Each of the three tour steps now builds a short story on the laptop screen as you scroll (layer `.tov`, stage `data-a` 0 to 3 from scroll progress within the step):
1. **Bank lines:** the Harbour View Cafe row lights up, an "AI suggestion" card says it goes to Subsistence with an **Approve** button the visitor can press (the bar at the bottom goes from 690 to 691 of 714, 24 to 23 to check, and the row turns green), then the "in the books" bar slides in.
2. **VAT:** a light sweeps down the boxes, Box 5 lights up, and a card beside it says "You pay HMRC £39.19 for July to September. Due by 7 November 2026".
3. **Reports:** the Gross profit row lights up and an "In plain words" card explains it: £28,936.54 gross profit on £34,273.74 revenue, 84p kept from every £1.

Callout text scales with the laptop screen, so it fits on short screens. Tabs can be reached and used with the keyboard. Phones and reduced motion keep the plain stacked screenshots. Tests: `tour.test.mjs` (5).

### Feature rows and MTD made interactive (11 Dec 2026, plan, then built)

The user asked for the Receipts, Ask your books, Your accountant and Making Tax Digital sections to be more professional, more interactive and easier to follow.

**What was wrong**
- Receipts: the phone showed the home screen, not a receipt; the "Receipt matched" card hid half the phone; nothing showed the snap → read → match story.
- Ask your books: an empty box with grey text; nothing happened until a visitor clicked; a chart shape peeked out from behind it.
- Your accountant: a stock photo plus a tick ring sitting on the woman's head; nothing showed what working together looks like.
- MTD: a flat screenshot with its bottom row hidden under a card; the calendar and VAT-box shapes cluttered it; the boxes weren't explained.

**Plan (one idea per panel, each panel shows the product doing its job)**
1. **Receipts: a 3-step live demo.** A phone in camera mode shows a real-looking paper receipt (Harbour View Cafe, 24 Oct 2026, £23.00 with £3.83 VAT, the same line as the laptop screenshot). Step 1 *Snap*: a scan line passes over it. Step 2 *Read*: a card shows supplier, date, total, VAT and category, field by field. Step 3 *Match*: the bank line −£23.00 slides in and turns "Matched". Step buttons under the panel; it plays once when scrolled into view, and a click takes over.
2. **Ask your books: the box answers a question on its own the first time it is seen.** "How much VAT do I owe?" is typed in, a "thinking" dot shows, the answer appears with its working rows. A greeting replaces the empty grey text. Suggestions and free typing still work; the chart shape stays low behind the box.

**Built 11 Dec:** all four done in prototype-v2 (features.test.mjs, 7 browser tests; vatInGross and vatReturn in logic.js with tests). 49 tests pass. Open: the Ask VAT answer (£4,241.46, 1 July onwards) and the MTD return (£39.19, Jul–Sep) cover different periods; consider making the Ask answer quote the same quarter.
3. **Your accountant: the photo plus a shared-entry card.** The card shows the Supplier Bill Run −£120.00 entry with a short thread (owner asks, accountant answers and recategorises to Sundry Expenses), then the audit line "Changed by your accountant". A "You / Your accountant" switch shows both people see the same entry. The tick moves off the faces to a corner.
4. **MTD: a live VAT return instead of a screenshot.** Boxes 1 to 7 are built in HTML from the real demo return (Jul–Sep 2026, £39.19 to pay). Figures count up once in view; each box can be opened for a one-line plain-English explanation; Box 5 is highlighted. A 3-step track above it: records kept digitally → return worked out → you check and submit. The card no longer covers any row. The VAT-box shape goes (the real boxes replace it).

**Rules kept:** real demo figures only; reduced motion shows the finished state with no typing or counting; nothing loops; each demo plays once and the visitor can replay or take over; works on phones.

**Note:** this relaxes "nothing autoplays" from v2 for these demos only (play once when seen, never loop), because the user asked for more interactive sections.

### Background shapes and motion (11 Dec 2026, built in prototype-v2)

The user said the backgrounds were too plain and asked for shapes and animation. The plan page is the claude.ai artifact "kownt.ai: background shapes and motion plan".

**Update, same day: bookkeeping motifs.** The user asked for shapes that fit the industry, so the generic rings, dots and arcs were replaced:

| Section | Motif |
|---|---|
| Hero | A receipt with a torn edge that sways gently, and a £ coin that floats |
| Product tour (Mist) | Ledger paper: blue rules drifting slowly, a red margin line and double money columns, shown only behind the laptop |
| Feature panels | A receipt (Receipts), a bar chart with a trend line (Ask your books), a sign-off tick (Your accountant) |
| Mobile app (navy) | Columns of real demo amounts that scroll slowly upwards |
| Making Tax Digital | A month calendar with the due date marked, and VAT return Boxes 1 to 9 |
| Security (Mist) | A padlock whose shackle lifts and closes |
| Pricing | Two £ coins |
| Close (navy) | A profit bar chart whose trend line draws in, plus the ribbon |

The rules stay the same: aria-hidden, can't be clicked, they move only while in view, and they stay still when reduced motion is on. shapes.test.mjs checks each section's motif.

- **Shape family:**
  - the ledger ribbon (blue #0569d6 to sky #5aa9ff to teal #22c3a6)
  - dashed rings and arcs
  - an arch
  - a rounded square
  - dot grids
  - guide lines
- **Where each shape goes:**
  - hero: ribbon, guides, ring and dot
  - tour: dots and arcs, sticky while pinned
  - feature panels: circle, square and arch
  - app: drifting lights and dots, sticky
  - MTD: quarter rings and dots
  - security: vault squares
  - pricing: glow and ring
  - close: ribbon and ring
- **Rules:**
  - Shapes sit on a `.deco` layer behind the content and are aria-hidden.
  - Loops are slow (8–120s).
  - Animations pause off screen (IntersectionObserver adds `.run`).
  - Shapes stay still when reduce motion is on.
  - The hero ribbon is masked away from the text.
- **Changed rule:** slow ambient loops are now allowed in backgrounds only.
- **Check:** `node --test docs/prototype-v2/shapes.test.mjs` (5 tests). All three test files give 25 passing results.

### Page backgrounds (11 Dec 2026, approved and built in prototype-v2)

Built with the recommended answers: Mist replaces the warm grey, the Stage hero is kept, and the tour is on Mist. The check is `node --test docs/prototype-v2/bands.test.mjs`: it runs headless Chrome and gives 6 passing results. The app pin is now 320vh. The user said the first build looked unchanged, because Mist #F3F5F9 on Paper #FBFBF9 was too faint. The page base is now pure white #FFFFFF, Mist is stronger at #ECF1F8, and the Stage hero has a visible blue-to-white wash. These values replace the colours listed below.

The full plan is on a web page (claude.ai artifact "kownt.ai: page background plan"). It is based on full home-page captures of Stripe, Brex, Ramp, Mercury, Wise Business, Blacklane, Pleo and FreeAgent.

- **Problem:** about 5,400px of one paper colour from the product tour through the feature rows, then about 4,200px of navy for the app. The warm grey appears once.
- **Surfaces (five only):** Paper #FBFBF9 (base), White #FFFFFF (cards, proof strip), Mist #F3F5F9 (new; the app's own background, for tinted bands and picture panels), Navy #0A1226 (two dark bands), Deep navy #070D1C (footer only). Remove the warm grey #F2F2EE. Grey text on Mist uses #5B6275, because #6B7286 is only 4.4:1 there.
- **Map:**
  - hero: paper + blue glow
  - proof: white
  - tour: mist
  - features: paper, each picture on a rounded mist panel
  - app: navy + ring glow (shorten the pinned scroll)
  - MTD: paper
  - who it's for: paper
  - security: mist
  - pricing and FAQ: paper
  - close: navy + glow
  - footer: deep navy
- **Rules:**
  - Change the surface every one or two sections.
  - Use navy twice, on purpose.
  - Keep straight edges.
  - Use the glow only at the top of the hero and the top of the close.
- **Decisions open:** Mist instead of the warm grey; which hero (if Dark, the app band becomes mist); tour on mist rather than navy.
- **Build:** test first. A band check that measures backgrounds down the page must match the map; it fails on the current page.

## 0. Decisions so far (11 Dec 2026)

1. **Colour:** dark and light sections together. Dark for the hero, story and closing; light "paper" sections in between.
2. **Scope:** build every interaction marked Must and Should in section 4.1 (items 1 to 9 and 11). Items 10 and 12 (Could) wait for review.
3. **Revised after the first prototype (11 Dec):** the first prototype looked unprofessional (too playful, muddy photo hero, every headline at full weight, demos that looked like forms). New direction: **calm fintech** in the style of Stripe, Mercury and Ramp. That means white and soft grey with navy only for the product story and the closing band, a crisp product screenshot as the hero, weight-600 headlines, a strict grid and one accent colour.
4. **Motion: subtle and useful.** Keep the product demos (review bank lines, match a receipt, ask, audit trail) restyled as real product UI in one tabbed window. Keep the pinned product story, gentle reveals and the hero screenshot settling on scroll. Dropped: magnetic buttons, the tilted chore pile, pointer-tilt hero, counters, pulsing button and the time-saved slider. Added: a pricing section.

Prototype: `docs/prototype/` (logic tests: `node --test docs/prototype/logic.test.mjs`, 13 passing).

Still open, with the default I will use unless you say otherwise:

| Question | Default until answered |
|---|---|
| Real quotes, logos, numbers | None shown. No invented testimonials |
| Mobile app live? | Quiet "notify me" instead of store badges |
| Pexels images | Existing `who-*.webp` photos and plain placeholders until photos are chosen |
| VAT wording | Keep today's home wording ("prepared; submission is a separate step you approve") |
| Time-saved slider rate | Slider ships with an editable, visible assumption; the default rate needs your sign-off before launch, or the slider is hidden |

### What the code already has, and what is new

Read from `kownt-website` on 11 Dec. Branch `redesign-2026` has been created from `main`; no code has changed yet.

| Plan item | Already in the site | To build |
|---|---|---|
| 1 Depth hero | `.k-tilt` dashboard following the pointer, `.k-floaters` cards | Floating cards at different depths (pointer variables already exist); touch fallback tied to scroll |
| 2 Magnetic buttons | none | Small pointer handler for `.k-btn-primary`, desktop only |
| 3 Tidy the pile | Static before/after cards (`.k-ba`) | New scatter-to-list component with a "Sort it" button |
| 4 Approve the lines | `ApproveDemo` (one line), `AutoSort` (auto-playing) | New three-line queue with a live progress bar |
| 5 Snap the receipt | Scan animation only | New drag-and-drop with tap alternative |
| 6 Ask the AI accountant | `AskDemo` auto-plays three questions | Add question chips so the visitor chooses |
| 7 Time-saved slider | none | New component and a small calculation module |
| 8 Try to tamper | none | New component and a small audit-chain module |
| 9 Expanding audience cards | `.k-who` cards with a notification | Expand on hover or tap |
| 11 Micro-interactions | Reveals, progress bar, ticker | Counters, card lift, smooth FAQ, success ticks |
| Light sections | Dark tokens only (`--k-*`) | A `.k-light` scope that remaps the tokens; then fix any hard-coded dark colours inside components |
| Pinned storytelling | Tabs (`FeatureTabs`) | Sticky scroll story; tabs stay as the mobile layout |

### How it will be tested

The site has no test runner, only `tsc`. To follow the test-first rule without adding a dependency, the logic of each interaction goes into a small pure module in `src/lib/` (savings estimate, approval queue, receipt-to-line match, audit chain check), with tests written first and run by Node's built-in runner (`node --test`). The look and feel is checked in the browser on desktop and phone width, with reduced motion on and off. Each step must pass before the next starts.

## 1. Research findings

### 1.1 Current site (kownt-ai.netlify.app): keep, fix, drop

Keep (the best parts):
- One clear offer: £19 + VAT a month, 30-day trial, no card, cancel any time.
- Real product screenshots (web and phone) and the live "books sort themselves" demo.
- The "nothing counts until you approve it" message. It is the strongest trust line for accounting.
- Before/after ("Still spending hours on bookkeeping?"), the 5-step "How it works", six security cards, FAQ.
- Plain UK English, "Made by UK accountants".
- Dark navy base (#050a1c) with blue/cyan accent, Plus Jakarta Sans + Manrope. Already built as tokens in `src/app/globals.css`.

Problems found:
1. About 14 sections on the home page. Too long before a visitor reaches a sign-up.
2. No social proof at all (no reviews, logos, customer numbers).
3. Hero shows no product above the fold on desktop (to be confirmed in a browser).
4. The same CTA block repeats; the hero has no price link.
5. "Coming soon" app badges sit next to a nav that promotes the app.
6. `/features/ai-bookkeeping` shows an internal "Draft for review" checklist publicly. Remove before launch.
7. Copy mismatch: home says VAT is "prepared, submission is a separate step you approve"; pricing says "VAT returns filed with HMRC". Pick one wording. This is a compliance point, not only design.
8. Some images have empty alt text.

### 1.2 Blacklane (blacklane.com/en): what is verified and what is not

Verified from the page content: a single-purpose hero ("Your chauffeur awaits.") with the booking form inside it; then short, calm sections, each with a two-line headline, one idea, and large photo cards ("Arrive at your best.", "We move with you.", "Step in. Breathe out.", "Expect excellence."); a numbers/proof row (64 countries, 500+ cities); an app section; a big footer. Copy is short and emotional, and every section has one job.

Not verified: the animation itself. My fetch returned text only, so I could not read the scripts, and web search found no write-up of their implementation. I will not claim they use GSAP or any particular library.

Before building, someone needs to open blacklane.com in Chrome, scroll it with DevTools open (Performance and Elements panels), and note: header behaviour, whether any section pins, how images move, how text appears. I can do this with the browser tools if you want. Until then the plan below uses the general pattern of this style of site (cinematic full-bleed sections, reveal on scroll, restrained motion), not a copy of their code.

### 1.3 Technical guidance gathered

- Animate only `transform` and `opacity` (Webflow). Provide a fallback and honour `prefers-reduced-motion` (Chrome developer guidance on scroll-driven animation).
- CSS scroll-driven animations (`animation-timeline: view()`/`scroll()`) cover most effects with no JavaScript.
- GSAP ScrollTrigger plus Lenis is the usual heavier option. Known traps: sync Lenis with ScrollTrigger, never animate the pinned element itself, and on mobile prefer scrub without pin (GSAP forum guidance).

## 2. Design direction

Goal: feel calm, premium and trustworthy, like a good accountant's office, but modern. Fewer sections, bigger pictures, one idea per screen.

- Keep dark navy as the hero/closing colour. Add a light "paper" section colour (#f6f7fb) for the middle of the page so the long scroll has rhythm, and so photos and screenshots breathe. Dark-only for 14 sections is tiring.
- Keep the blue/cyan gradient only for the primary button and key numbers.
- Type: keep Plus Jakarta Sans for headlines (larger: clamp 44 to 88px, tight tracking), Manrope body 17 to 18px.
- Photography: real people running small businesses (café, workshop, landlord, accountant), warm light, full-bleed with a dark gradient for text. Product screenshots stay in device frames and always labelled "sample data".
- Spacing: 120 to 160px between sections on desktop; text column max 560px.

## 3. New home page structure (14 sections down to 8)

| # | Section | Job | Scroll behaviour |
|---|---------|-----|------------------|
| 1 | Hero: "Cut hours of accounting work down to minutes." Price line, two CTAs (Start free trial / See how it works), full-bleed photo of a business owner, dashboard screenshot rising over it | Promise + price + proof above the fold | Photo slowly scales 1.0 to 1.08 and fades to navy as you scroll; screenshot parallaxes up |
| 2 | Pain to relief: "Still spending hours on bookkeeping?" | Name the problem | Pinned panel: 5 chores fade out one by one, replaced by the "with kownt.ai" list |
| 3 | Product story: bank lines, receipts, checks, ask, reports, VAT | Show it working | Pinned phone/laptop in the centre; screenshots swap and a caption changes as you scroll (replaces today's tabs). On mobile: stacked cards, no pin |
| 4 | Numbers strip: e.g. 2 minutes to set up, 30 days free, read-only bank access, £19 + VAT | Quick proof | Counters tick up once when seen |
| 5 | Who it is for: sole traders, landlords, accountants | Self-select | Three tall photo cards slide in with a stagger; hover lifts and reveals the link |
| 6 | Trust: "Your books, your approval." Six security points plus tamper-evident audit trail | Remove fear | Cards fade up; shield icon draws itself (SVG stroke) |
| 7 | Social proof + FAQ | Remove doubt | Quotes carousel (only once real ones exist, see open questions); FAQ accordion |
| 8 | Closing CTA on dark photo: "Spend less time on your books." Trial + demo | Convert | Parallax photo; button pulses once |

Moved off the home page into their own pages: the business-email section (to the product page), the newsletter (into the footer), the app section (shown only when the app is live, otherwise a quiet "notify me").

Header: transparent over the hero, turns solid navy with blur after about 80px. Hides on scroll down, returns on scroll up. Keep the mega-menu structure that exists today. "Get started" stays visible always. Mobile: bottom sticky "Start free trial" bar.

## 4. Motion system

Rules: every motion explains something (sequence, depth, or progress), nothing loops, nothing blocks reading.

| Pattern | Used for | How |
|---|---|---|
| Fade-up reveal (24px, 600ms, ease-out) | Headings, cards | Existing `data-reveal` + IntersectionObserver in `site-motion.tsx` |
| Image scale/parallax | Hero, closing CTA | CSS `animation-timeline: view()`, transform only |
| Pinned storytelling | Sections 2 and 3 | CSS `position: sticky` with a tall wrapper and scroll progress mapped to steps; no library needed first |
| Counters | Section 4 | Small JS, runs once |
| Header state | All pages | Existing scroll handler |
| Progress bar | Top of page | Already exists (`.k-progress`) |

Accessibility and performance rules:
- `prefers-reduced-motion`: everything shows in its final state, no pinning.
- No hidden content without JavaScript (existing `k-js` approach stays).
- Mobile (under 768px): no pinning, simple reveals only.
- Images: AVIF/WebP, responsive sizes, `loading="lazy"` except the hero. Target LCP under 2.5s and no layout shift.
- Decision: start with sticky + CSS scroll-driven animation. Add GSAP ScrollTrigger only if section 3 cannot be done smoothly without it. This avoids a new dependency and its mobile pinning bugs.

### 4.1 Interactive animation plan (things visitors can play with)

Aim: a visitor should enjoy the page and learn the product by touching it, not only by scrolling. Principle: each interaction shows a real kownt.ai behaviour (sort, match, approve, ask), so it is delight with a point. Maximum one hands-on demo per section, always with sample data labelled as such.

| # | Interaction | Where | What the visitor does and sees | Priority |
|---|---|---|---|---|
| 1 | Depth hero | Hero | Dashboard tilts a few degrees toward the pointer; floating cards ("Stripe payout", "Receipt matched", "Possible duplicate") drift at different depths. Builds on the existing `.k-tilt` and pointer variables. Touch: tilts with scroll instead | Must |
| 2 | Magnetic buttons | All primary CTAs | Button leans 6 to 8px toward the cursor, arrow slides, soft press-down on click. Desktop only | Must |
| 3 | Tidy the pile | Section 2 | Chores (receipts, duplicates, mistakes) lie scattered; scrolling or pressing "Sort it" snaps them into one tidy list with a tick each | Must |
| 4 | Approve the lines | Section 3 | Three sample bank lines with an AI suggestion. Visitor taps Approve or Change; the line slides away, a progress bar fills ("142 of 180 sorted"). Reuses `auto-sort.tsx` and `approve-demo.tsx` | Must |
| 5 | Snap the receipt | Section 3 | Drag a receipt onto a bank line (or tap "Match"); it snaps in and a "Matched" stamp lands. Reuses the product's real idea of receipt matching | Should |
| 6 | Ask your AI accountant | Section 3 | Visitor picks a question chip ("How much VAT do I owe?"); a scripted answer types out with a small chart. No live AI call, labelled sample. Reuses `ask-demo.tsx` | Should |
| 7 | Time-saved slider | Section 4 | Visitor drags "hours a week on bookkeeping" (1 to 20); the figure for hours saved a year rolls up. The assumptions (percentage saved, working weeks) are shown and editable, and the result is labelled an estimate. We must agree the saving rate with you first, so we do not publish an invented claim | Should |
| 8 | Try to tamper | Section 6 | A row of linked audit entries. Visitor presses "Change an entry"; the chain turns amber from that point on and says it was detected. Mirrors the real tamper-evident audit trail | Should |
| 9 | Expanding audience cards | Section 5 | Cards grow on hover or tap and reveal a sample notification for that audience | Should |
| 10 | Checker teasers | Section 7 | Compact "When is my VAT due?" box using the existing `vat-deadlines.tsx` and MTD checker, with an animated result | Could |
| 11 | Micro-interactions | Everywhere | Counters, card lift, smooth FAQ open, focus rings, input success ticks, "copied" confirmations | Must |
| 12 | Soft cursor follower | Desktop only | Small ring grows over interactive items. Optional, drop if it feels gimmicky in review | Could |

Rules:
- Every interaction works with keyboard (Enter/Space, arrow keys) and touch, has a visible focus state, and has a plain button alternative to dragging.
- Reduced motion: demos still work, but jump to the result instead of animating.
- Each demo is a self-contained component, loaded only when near the viewport, so it costs nothing before it is seen. Extra JavaScript budget: under 40 KB gzipped in total.
- Each effect runs on transform and opacity at 60fps on a mid-range phone; check with the Performance panel before moving on.
- After the first play, a demo shows its end state and a "Replay" button. Nothing blocks scrolling.
- No fake numbers: sample data is labelled, and claims such as time saved use agreed assumptions.

Build order inside Phase 2 (each with tests first): micro-interactions and magnetic buttons, depth hero, tidy the pile, approve the lines, then the "Should" items, then the "Could" items only if time allows.

## 5. Pexels imagery

Free to use commercially, no attribution required, but not to be used to imply endorsement or in a way that shows identifiable people in a misleading context. Check each photo's page at download time. Pexels has no open download without the site or an API key, so I will need you to confirm whether to use the site manually or provide a free API key.

Search terms by slot:
- Hero: "small business owner laptop cafe", "bakery owner counter"
- Sole traders: "joiner workshop tablet", "freelancer home office"
- Landlords: "landlord keys house", "terraced houses UK"
- Accountants: "accountant client meeting", "two people desk laptop"
- Closing CTA: "shop owner smiling open sign"
- Trust section: abstract, e.g. "blue light abstract" (optional)

Selection rules: natural light, diverse real-looking people, no obvious US-only signage or currency, space on one side for text, landscape 3840px or wider for the hero. Save as `public/images/home/*.webp` with proper alt text and note the Pexels photographer and URL in `docs/IMAGE_CREDITS.md`.

## 6. Pages beyond the home page

Same system applied in order: Pricing, Product tour, Sole traders, Accountants, Compare/Switch, Blog, then legal pages (calm, no motion). The existing `page-parts.tsx` and `cta-band.tsx` become the shared section components.

## 7. Build phases (test first, then the next step)

1. Phase 0: browser capture of Blacklane (30 min), write the final motion spec. Clean up draft/internal text and the VAT wording.
2. Phase 1: design tokens (light "paper" surface, bigger type scale), header behaviour, motion utilities, with tests.
3. Phase 2: new home page (sections 1 to 8) with placeholder then real Pexels images.
4. Phase 3: pricing, product, audience pages.
5. Phase 4: performance and accessibility pass: Lighthouse, keyboard, reduced motion, real phones.
6. Phase 5: review, then `main` deploy to Netlify preview.

Work happens on a branch in `kownt-website`, not on `main`.

## 8. Open questions for you

1. Dark only, or dark plus light sections as proposed?
2. Are there real customer quotes, logos or numbers we may show? If not, section 7 ships without them (no invented testimonials).
3. Is the mobile app live yet? That decides whether section "app" appears.
4. Pexels: manual download, or will you give a free API key?
5. VAT wording: "prepared and submitted after your approval" or "prepared only"?
