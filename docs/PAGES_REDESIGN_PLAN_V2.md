# Every page as rich as the home page: research and plan (15 Dec 2026)

**Ask:** redesign every page so it feels like the home page and the pricing page.

**Where we are:**
- Every page already has the new style: header, footer, colours, line-drawing backgrounds, reveals, and one interactive piece.
- What they lack is the home page's *richness*: big product pictures, people, a story told by scrolling, and several things to try.

This plan closes that gap.

---

## 1. Audit: each page against the home page (measured 15 Dec, desktop 1440px)

| Page | Length (screens) | Real app screens | Photos | Controls to try | Gap vs home |
|---|---|---|---|---|---|
| **Home** | **19.5** | **14** | **21** | **62** | (reference) |
| Pricing | 6.3 | 1 | 1 | 3 tools | Good. The plan cards are plainer than the home pricing cards |
| Product tour | 6.2 | 3 | 1 | 10 | No laptop/phone "stage", no scroll-built story, no people |
| Get the app | 4.8 | 8 | 1 | 6 | Short. No scroll-driven phone (the home app band does this) |
| Accountants | 5.9 | 1 | 2 | 9 | No live accountant chat (home has it). Few product screens |
| Support | 4.3 | 0 | 0 | 9 | Fine for its job. No people, no topic tiles |
| Resources | 4.1 | 1 | 1 | 4 | Thin hub. Tools not previewed |
| Privacy / Terms | 11.3 / 5.1 | 0 | 0 | reading aids | Calm by design: keep. Add an "at a glance" layer |
| About | 6.1 | 1 | 3 | 0 | Nothing to try. Little proof of the firm |
| Sole traders | 8.1 | 3 | 3 | 6 | Good bones. No "your week" story |
| vs Xero | 7.6 | 2 | 1 | 1 | Only a table. No "choose us if / choose them if" |
| AI bookkeeping | 6.1 | 4 | 1 | demo | No stage hero, no step-by-step story |
| MTD checker | 4.8 | 1 | 1 | 6 | The tool sits below the fold |
| Blog | 2.9 | 1 | 1 | 6 | Empty until articles are approved. Needs an editorial look |
| Article | 7.4 | 2 | 2 | 1 | Fine. Could link to tools inside the text |
| Switch | 6.6 | 1 | 2 | 13 | Good. Could tailor to the software you're leaving |

**In one line:** the inner pages use the home page's *style* but not its *components*. The home page is built from about 10 rich parts, and almost none of them appear on other pages yet:
- laptop + phone stage;
- proof strip;
- pinned scroll story;
- live demo cards;
- people cards;
- navy app band;
- live security cards;
- FAQ with search;
- rich plan cards;
- film.

## 2. Research

What leading fintech and accounting sites do on these page types (sources at the end):

- **Show, don't tell.** The best fintech sites show the product working (real screens, live figures, calculators, short demos) rather than describing it [BlendB2B, Ramotion].
  - Ramp's product tour and Stripe's solution pages turn a complex product into something easy to explore, one job at a time.
  - **For us:** every product page leads with a real screen and has at least two things to try.
- **Proof near the top.** Fintech pages put hard, checkable facts early [DesignRevision].
  - **For us:** a proof strip of *true* facts only, such as made by a UK accounting firm, read-only bank access, £19 + VAT, 30-day trial, HMRC MTD. No invented user counts.
- **Partner pages lead with value to the practice** [Xero, FreshBooks, Sage]:
  - partner pricing;
  - all clients in one place;
  - tools grouped by job;
  - photos of accountants at work.
  - FreshBooks also says who the programme suits.
  - **For us:** /accountants opens with the practice, then shows the live accountant chat, then the money.
- **App pages have one job: get the app.** [Bitly, Unicorn Platform, Drift]
  - big store buttons above the fold;
  - a short "movie trailer" of the app;
  - features grouped simply.
  - **For us:** a store and QR block at the top, and the home page's scroll-driven phone as the trailer.
- **Honest comparison pages convert better.** [Unbounce, Powered by Search, TripleDart]
  - Say where the competitor wins.
  - Organise the table by what buyers care about.
  - Offer a switching guide.
  - **For us:** a "Choose kownt.ai if… / Choose Xero if…" block above the table, and a link to /switch.
- **Pricing:** one highlighted plan, a calculator, and what's included (from the first research round).
  - Already done on /pricing.
  - Next step: bring the richer home pricing cards across.
- **Legal and help:** a layered summary, contents that show where you are, plain language (NN/g, ICO/CNIL, first round).
  - Mostly done.
  - **Add:** an "at a glance" card row built only from the existing summary.

## 3. What makes home and pricing work: the rules for every page

1. **One story per page, told in 7–10 bands.** Hero with product → proof → how it works (scroll story) → try it → people → trust → questions → close.
2. **Product pictures are big and real.** Every product page uses the laptop + phone stage or a large screen. No page goes more than two bands without a real screen or a photo.
3. **People on every page.** At least one real-looking photo of the people the page is for (owners, accountants, the team).
4. **Contrast in the middle, not just at the end.** One navy band mid-page on the longer product pages (like the home app band), so long pages have rhythm.
5. **Two to four things to try per product page.** Each is labelled Demo or Sample when nothing real happens.
6. **Motion has a job.** Reveals, the scroll story, counters and drawings only while on screen, all turned off with "reduce motion". (Unchanged.)
7. **Truth only.**
   - No invented customers, numbers, reviews or time-saved claims.
   - Sample data is labelled.
   - Legal and help pages stay calm.

## 4. Reusable parts to lift out of the home page

Built once, used on many pages. This is most of the work.

| Part | From | Used on |
|---|---|---|
| **StageHero**: laptop + phone + two floating chips, any screens | Home hero | Product, AI bookkeeping, Sole traders, Accountants, App |
| **ProofStrip**: a row of true facts with icons | Home proof | Product, Accountants, Sole traders, About, App |
| **ScrollStory**: a pinned screen that changes per step, with layers | Home tour | Product, AI bookkeeping, Sole traders ("your week"), Accountants ("a client's month") |
| **AccountantChat**: the live shared-entry chat | Home features | Accountants, Product, Sole traders |
| **ReceiptSnap**: snap → read → match | Home features | Product, App, AI bookkeeping |
| **NavyBand**: dark band with phone and ribbon | Home app band | Product, Sole traders, Accountants |
| **TrustCards**: live security demos | Home security | Product, Accountants, Privacy (light version) |
| **PlanCards**: rich cards with stepper and animated border | Home pricing | Pricing, Sole traders and Accountants (short version) |
| **FaqExplorer**: search, topic chips, numbered | Home FAQ | Pricing, Product, App, Accountants, Support |
| **PeopleSplit**: a photo with a floating app chip on it | Home who/close | Every product page |

## 5. Page blueprints

The length target for main product pages is 9–12 screens. Legal and help pages stay short.

**Pricing** (polish):
- Swap the two plain plan cards for the home **PlanCards**, with the stepper inside the business card.
- Keep the calculator, slider, trial timeline and FAQ.
- Change the FAQ to **FaqExplorer**.

**Product tour** (rebuild into a story):
1. **StageHero**: transactions laptop and home phone, with chips "690 of 714 in the books" and "Box 5 ready".
2. **ProofStrip**.
3. **ScrollStory**: bank lines → receipts → VAT → reports, with jump chips kept.
4. Try it: the approve demo and **ReceiptSnap**.
5. **NavyBand**: "Your books on your phone" → /app.
6. Ask in plain English (the existing demo).
7. **AccountantChat**: "Your accountant, in the same books".
8. **TrustCards** (three of them).
9. **FaqExplorer**.
10. Close.

**Get the app:**
1. Navy hero with a phone fan, big store buttons and the QR code. Stores say "Coming soon" until approved.
2. Scroll-driven phone (the home app band component): Home, Transactions, VAT, Reports.
3. **ReceiptSnap** on a phone.
4. **PeopleSplit**: an owner using the phone.
5. Short FAQ (app-specific answers from existing content).
6. Close.

**Accountants:**
1. Hero with an accountant photo and floating client-list chips.
2. **ProofStrip**: free for the firm, 25% partner price, every client in one place.
3. **ScrollStory**, "A client's month": the client snaps a receipt → AI sorts → the accountant reviews in the shared entry → VAT ready.
4. **AccountantChat**.
5. Choose who pays (built), plus the firm slider (built).
6. Three steps to start.
7. **FaqExplorer**.
8. Navy close for practices.

**Sole traders:**
1. **StageHero** with the sole-trader photo and a phone.
2. Pains → answers.
3. **ScrollStory**, "Your week": Monday receipts → Wednesday invoice → Friday "what do I owe?".
4. MTD timeline and checker (built).
5. **NavyBand**: the phone app.
6. Short **PlanCards**.
7. FAQ.
8. Close.

**AI bookkeeping:**
1. **StageHero**: transactions.
2. Live demo (built).
3. **ScrollStory**: how a line is sorted (bank feed → suggestion → you approve → in the books, with an audit line).
4. You stay in charge: **TrustCards**.
5. Related features.
6. FAQ.
7. Close.

**vs Xero:**
1. Hero with a "kownt.ai | Xero" split visual.
2. **New "Choose kownt.ai if… / Choose Xero if…"**: two honest cards, wording to be checked by you.
3. Table with "show only differences" (built), grouped by what buyers care about.
4. Switching in an afternoon → /switch.
5. FAQ.
6. Close.

**About:**
1. Team photo hero with a wipe.
2. **ProofStrip** of firm facts, true and public: Tax Care Certified Accountants Ltd, company number, Birmingham.
3. Story timeline (built).
4. Values cards with photos.
5. **PeopleSplit**: made by accountants.
6. Close.

**MTD checker:**
1. The tool moves into the hero (above the fold) on the left, with the result timeline on the right.
2. "What to do next" cards.
3. Related guides.
4. Close.

**Resources:**
1. Hub hero.
2. Two large tool cards with live mini-previews (VAT checker, MTD checker).
3. Guides grid (blog, once articles are approved).
4. Help links.
5. Close.

**Support:**
1. Big search (built).
2. Six topic tiles with icons that jump to the answers.
3. Answers (built).
4. **PeopleSplit**: "Real accountants answer", with the team photo and the email.
5. No sales close (kept as now).

**Privacy and Terms:**
- Add an "At a glance" card row above the text, built only from the existing "In short" summary (no new wording).
- Everything else stays as built.

**Blog and article:**
- **Blog:** an editorial hero, a large featured card with photo, topic chips, and an image grid. It shows "No guides yet" until approval.
- **Article:**
  - a cover photo;
  - inline "Try the tool" cards where the text mentions a tool;
  - reading line and contents (built);
  - an author box only if it's true who checked it.

**Switch:**
- Optional new **"I'm moving from…"** chips (Xero, QuickBooks, FreeAgent, Sage, spreadsheet) that tailor the export step.
- This needs new export wording per software, checked by an accountant. Without that, keep the page as built.

**404:** keep as built.

## 6. Pictures

- **Already have:**
  - owner, café, joiner, accountant, team;
  - about-team, about-accountant, sole-trader, switch-help, cta-owner;
  - real web and phone screens.
- **Needed:** about 8 more people photos (Pexels is allowed):
  - an accountant with a client at a desk;
  - a bookkeeper at two monitors;
  - a hairdresser and a tradesperson using a phone;
  - a landlord with keys;
  - a small-shop owner;
  - someone scanning a receipt;
  - a team meeting.
  - This needs either a Pexels API key, or you pick and download them. I'll list candidate searches.
- **Retake:** the transactions screenshot at 16:10 (open since 11 Dec), and a UK receipt for the scan screen (the current one is not UK).

## 7. Build order (tests first at each step)

1. **Parts library** (section 4): extract from the home page into `components/v2/blocks/`, with the home page switched to use them so nothing is duplicated. The home tests must still pass. This is the biggest step.
2. **Live pages:** product, accountants, app, pricing polish, support, resources, privacy/terms glance.
3. **Drafts:** sole traders, AI bookkeeping, vs Xero, about, MTD checker, blog/article, switch.
4. **Checks:**
   - full test suite;
   - screenshots at 1440 and 390 for every page;
   - keyboard and reduce-motion passes;
   - page weight: images lazy, no layout shift.

Rough size: step 1 is about half the effort, and steps 2 and 3 can run in parallel groups again.

## 8. Decisions for you

1. **Length:** main product pages at 9–12 screens (like a shorter home page), or keep them short?
2. **Navy band mid-page** on product, accountants and sole traders: yes or no?
3. **Photos:** a Pexels API key, or will you pick about 8 photos?
4. **vs Xero honesty block:** happy to say where Xero is the better choice? You or an accountant checks the wording.
5. **Switch page per-software steps:** write them (needs accountant check), or leave as is?
6. **Accountants sample names** (from before): Riverside Joinery, Harbour View Café, Northfield Plumbing, Willow Hair Studio. OK?

## Sources

- [BlendB2B: best fintech websites 2026](https://www.blendb2b.com/blog/best-fintech-website-examples)
- [Ramotion: fintech website examples](https://www.ramotion.com/blog/fintech-website-design-examples/)
- [DesignRevision: fintech SaaS landing pages](https://designrevision.com/blog/fintech-saas-landing-pages.md)
- [Webstacks: fintech websites](https://webstacks.com/blog/fintech-websites)
- [Xero: why accountants](https://www.xero.com/us/partner-programs/partners/why-accountants)
- [FreshBooks: accounting partner program](https://www.freshbooks.com/hub/accountants-bookkeepers/accounting-partner-program)
- [Sage: accountants](https://www.sage.com/us/accountant)
- [Bitly: app install landing pages](https://bitly.com/blog/app-install-landing-page-best-practices)
- [Unicorn Platform: app landing pages 2026](https://unicornplatform.com/blog/app-landing-pages-for-mobile-products-in-2026/)
- [Drift: mobile app landing page](https://www.drift.com/learn/landing-page/mobile-app-landing-page/)
- [Unbounce: SaaS comparison pages](https://unbounce.com/landing-page-examples/saas-comparison-pages/)
- [Powered by Search: best SaaS comparison pages](https://www.poweredbysearch.com/learn/best-saas-comparison-pages/)
- [TripleDart: competitor comparison pages](https://www.tripledart.com/saas-seo/competitor-comparison-landing-pages)
- [Webstacks: comparison table examples](https://webstacks.com/blog/product-and-feature-comparison-table-design-examples)
- First round (pricing, legal, motion, reading): see docs/PAGES_DESIGN_PLAN.md

## Status (15 Dec)
- Step 1 (blocks) and step 2 (pages rebuilt with blocks) done. Full suite 308/308, build and typecheck clean. Uncommitted.
- Still needed: UK receipt photo, invoice screenshot, photo of someone using the phone app, accountant check of the "Choose kownt.ai if / Choose Xero if" cards and the demo receipt VAT figure, decision on support wording ("Real accountants answer").
