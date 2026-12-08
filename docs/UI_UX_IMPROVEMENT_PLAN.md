# New pages: UI/UX improvement plan

Status: plan written and first pass built 8 December 2026 (uncommitted). Covers the eight Phase 0 draft pages: /blog, /blog/self-assessment-deadline, /sole-traders, /features/ai-bookkeeping, /compare/xero, /switch, /tools/mtd-checker and /about.

## What is wrong now (owner review and full-page screenshots)

1. **No people and no photos.** Every section is dark text on a dark card, so the pages feel like a spreadsheet.
2. **Blog cards have no pictures.** The blog home is a heading, one text card and some faded "coming soon" boxes. Filtering by a topic with nothing published leaves one grey box on an empty page.
3. **Rows of cards are half empty.** "Read next", "Guides and free tools" and similar lists put 2 or 3 small cards in a 4-column grid, leaving a gap on the right.
4. **Uneven gaps.** Some sections sit 200 px apart with nothing between them, while others are cramped. Sections run into each other with only a hairline between them.
5. **Every page ends the same way.** A huge, mostly empty "Ready to make accounting easier?" box, followed straight away by the newsletter box in the footer, so two big boxes stack up.
6. **Small, low-contrast text in cards.** Grey 13 px text on navy is hard to read.
7. **Odd details.** The "Sound familiar?" problems are struck through, which reads like an error. Two columns of FAQ boxes make the questions hard to scan.

## What good sites do

- **Blog home pages** (Powered by Search: best SaaS blog index pages; Webstacks: SaaS blog design examples) put a big featured article with a cover image at the top, show topics as chips everyone can see, and lay articles out as image cards with the topic, title, a one-line summary and the reading time.
- **Hierarchy and grouping** (Interaction Design Foundation: visual hierarchy; the grouping principle): related things sit close together, unrelated things further apart, and spacing grows with the level of the heading. The most important card is the biggest. Whitespace is planned, not left over.
- **FAQ:** one column of questions is easier to scan than two. Put the heading and an "ask us" link beside them.
- **Calls to action:** a compact band with a real person in it does better than a large empty box. It should say what happens next (free trial, price, cancel any time).

## The plan

### A. Shared building blocks (every new page gets these)

1. **Photos.** Use Pexels photos (free licence) of real small businesses: 16:9 article covers in `public/images/blog/`, and page photos in `public/images/pages/`. They have rounded corners, a thin border and webp files under about 90 KB.
2. **"Read next" cards.** Each card shows a picture (the article cover, or the page's menu photo), the title, one line of text and an arrow. The grid stretches to fill the row, so it is never half empty.
3. **FAQ.** Two columns: the heading and a "Still got a question? Email us" box on the left, and a single column of questions on the right, separated by lines.
4. **New closing call to action.** A compact panel with the text, the two buttons and "30-day free trial · £19 + VAT a month · Cancel any time" on the left, and a photo of a business owner on the right. It replaces the large empty box on the new pages. Live pages keep theirs until this is approved.
5. **Spacing.** One section rhythm: 96 px between sections on desktop and 64 px on phones. Every second section gets a slightly lighter band, so sections are separated by colour rather than empty space.
6. **Card text.** 15–16 px body text with brighter grey, and a lift and brighter border on hover.

### B. Blog home

1. **Header.** The title and intro on the left. The featured article on the right as a large card with its cover image.
2. **Topic chips** with a count of articles under each.
3. **Article grid.** Three columns of image cards: cover, topic label, title, summary, and the reading time with "Checked by an accountant". Planned articles are shown only while developing, as the same card with a "Coming soon" label (not faded).
4. **Empty topic.** A friendly box: "No guides on VAT yet", with a link to the newsletter.

### C. Article page

1. A full-width cover image under the title and byline.
2. "Read next" cards with pictures (A2).

### D. Audience page (sole traders, later landlords and limited companies)

1. **"Sound familiar?"** A photo of a sole trader at work on the left. On the right, each worry is a card: the worry in grey with a small cross, then how kownt.ai helps in white with a tick. No strike-through.
2. **Guides and FAQ** use the shared blocks (A2, A3).

### E. About page

1. **Header.** Text on the left, a team photo on the right.
2. **Contact cards** use the same card style as the rest of the site.

### F. Switch page

"Want a hand?" becomes a photo card with a smiling support person and the email button.

### G. Feature, compare and tool pages

These keep their layout. They pick up A2–A6: picture cards, the new FAQ, the new call to action and the even spacing.

## Later (not in this pass)

- Real photos of the Tax Care team for About, instead of stock photos.
- Icons for the feature cards.
- Search on the blog once there are more than about 12 articles.
