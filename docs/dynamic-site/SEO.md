# SEO plan: the dynamic website

Part of the dynamic-site plan. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## 1. In plain words

- Google will see **the same fast, complete HTML pages** as today. Pages are built in advance and cached, not assembled in the browser, so nothing is hidden from search engines.
- **No address changes** in the move. Every current URL keeps working, and any future change of address creates a redirect automatically.
- Editors get **SEO fields and checks** on every page (title, description, share image), with warnings before publishing.
- Articles show **who wrote them and which accountant checked them**, with dates and GOV.UK sources. Google rewards this kind of trust signal for money and tax topics.
- The move from SiteGround is done with a checklist, so rankings are protected.

---

## 2. What must not get worse

| Today | Must stay |
|---|---|
| Every page is complete HTML on first load | Static generation with cached refresh (ISR). No page relies on browser JavaScript for its main content |
| Fast pages (static files on a CDN) | Same CDN delivery. Core Web Vitals targets in section 8 |
| Canonical address on every page (`src/lib/seo.ts`) | Generated from the page's published path |
| Drafts carry `noindex` and are left out of the sitemap | Same, plus preview pages and preview hosts are `noindex` |
| Clean addresses, no trailing slash | Same rule enforced by the API (lowercase, no trailing slash, no spaces) |
| JSON-LD structured data on the home page and articles | Generated per template from published content (section 5) |

---

## 3. Fields on every page and article

| Field | Rule checked before publishing |
|---|---|
| SEO title | 10 to 60 characters. Unique across the site. Defaults to the page title + " · kownt.ai" |
| Meta description | 50 to 160 characters. Unique |
| Address (path or slug) | Lowercase words and hyphens. Unique. Not the same as a redirect |
| Share image | Chosen image, or an automatic one (section 6) |
| Noindex | Off by default. Turning it on asks for a reason |
| Canonical | Itself by default. Can point elsewhere only for true duplicates (SUPER_ADMIN) |
| H1 | Exactly one per page, from the hero block. The editor warns if missing |
| Headings | No skipped levels in articles (H2 then H3, not H2 then H4) |
| Images | Alt text required unless marked decorative |
| Internal links | Must point to a published page. Checked on save and every night |

The editor shows a search-result preview (title, address, description) as you type.

---

## 4. Addresses and redirects

- **Automatic redirects**: changing a published page's address creates a permanent (301) redirect from the old one. Unpublishing a page asks where visitors should go and creates the redirect.
- **No chains**: if A redirects to B and B is then moved to C, A is updated to go straight to C.
- **No loops**: a redirect to an address that already redirects back is refused.
- **Old SiteGround rules**: the rules in today's `.htaccess` (for example `/support` → `support.html`) are copied in before the move (section 9).
- **Removed for good**: pages deleted with no sensible replacement return 410 Gone, so Google drops them quickly.
- **Hit counts**: each redirect records hits, so unused ones can be removed after a year.

---

## 5. Structured data (JSON-LD)

Built automatically from published content and settings, never typed by editors:

| Where | Types | Notes |
|---|---|---|
| Every page | `Organization` (kownt.ai, owned by Tax Care Certified Accountants Limited, company number, address, logo), `WebSite` | From site settings |
| Home, pricing, product | `SoftwareApplication` with `offers` | Price and currency read live from the `Plan` table, so the search result always shows the true price |
| Every page except home | `BreadcrumbList` | From the page path and menu labels |
| Articles | `Article` with `author`, `datePublished`, `dateModified`, `image`, and the reviewer shown on the page | Author and reviewer from `cms_person` |
| Pages with an FAQ block | `FAQPage` | Google now shows FAQ rich results mainly for government and health sites, so expect little visible change, but it does no harm and helps other search tools |
| Tool pages | `WebApplication` | For the MTD checker and VAT deadline tool |

Each template's output is tested with Google's Rich Results Test in Phase 7, and the JSON-LD is checked against the visible page (they must say the same thing).

---

## 6. Share images (Open Graph)

- Every page and article gets a 1200 × 630 share image.
- If the editor picks no image, one is generated automatically with Next.js `ImageResponse`: the kownt.ai logo, the page title and the site colours. A new image is generated when the title changes.
- `og:title`, `og:description`, `og:url`, `og:type` (website or article), `twitter:card` = `summary_large_image`.

---

## 7. Sitemap, robots and indexing

- `sitemap.xml` is generated from published content: every published, indexable page and article, with `lastmod` from its last publish date. It refreshes whenever anything is published.
- `robots.txt` allows everything on kownt.ai except `/api/` and the preview route, and points to the sitemap.
- **Preview and test hosts are never indexed.** Any host other than kownt.ai (for example kownt-ai.netlify.app and Vercel preview addresses) sends `X-Robots-Tag: noindex` on every response and serves a `robots.txt` that blocks everything. Today the Netlify preview's canonical already points to kownt.ai, but it does not send `noindex`, so fix this in Phase 1, before draft pages appear there in more numbers.
- **Search Console**: set up a Domain property for kownt.ai (verified by a DNS record at SiteGround) and submit the sitemap. Add Bing Webmaster Tools too.
- **IndexNow** (optional): ping Bing and others when a page is published, so new pages are picked up within hours.

---

## 8. Speed (Core Web Vitals)

Targets for the 75th percentile of real visitors on phones:

| Measure | Target |
|---|---|
| Largest Contentful Paint | under 2.5 s |
| Interaction to Next Paint | under 200 ms |
| Cumulative Layout Shift | under 0.1 |

How the design keeps these:

- Pages are cached HTML on the CDN (the API is never on the visitor's path).
- Images go through Next.js image optimisation: right size for each screen, WebP or AVIF, width and height always set so nothing jumps, lazy loading below the fold, the hero image loaded first.
- Uploaded images are resized on upload (DATABASE.md section 3.5), so editors cannot put a 5 MB photo in a page.
- Blocks are server components wherever possible. Only interactive blocks (feature tabs, FAQ, tools, forms) send JavaScript.
- A performance budget in CI: fail the build if a page's JavaScript grows past a set size, and run Lighthouse on the home page, one template of each type and one article.

---

## 9. Moving kownt.ai from SiteGround (Phase 7)

**Before**

1. Crawl the live kownt.ai and save every address it serves, including `.html` versions and anything in `.htaccess`.
2. Make sure each one has the same address on the new site, or a 301 redirect. Test the full list against the new site on its preview address, and fix anything that is not 200 or a single 301.
3. Compare titles, descriptions, canonicals and structured data page by page (old against new).
4. Lower the DNS time-to-live for kownt.ai to 5 minutes, a day ahead.
5. Make sure Search Console is verified for the domain (DNS record), so data continues through the move.

**On the day**

6. Point kownt.ai (and www) at the new host. Keep `www` → `kownt.ai` as a permanent redirect.
7. Check HTTPS, the home page, five key pages, the sitemap, robots.txt and the redirects list on the live domain.
8. Submit the sitemap in Search Console and Bing.

**After**

9. Watch Search Console's page indexing and crawl errors daily for two weeks, then weekly for six weeks.
10. Keep the SiteGround copy untouched (but not served) for a month in case it needs comparing.

---

## 10. Content that ranks (what the editor makes easy)

- **Trust signals for tax topics**: every article shows author, "Checked by" with the accountant's name, qualification and date, "Last updated", and links to GOV.UK sources. These come from the review workflow, so they are always true.
- **Freshness**: tax facts have "applies from" dates. Before each tax year, the overview screen lists every page and article that uses a figure that is about to change, so they are reviewed together.
- **Internal links**: the related-pages block suggests pages in the same topic. Each article links to at least one product page and one other article. Each topic has a hub page listing its articles.
- **New page types from the plan** (MARKETING_PAGES_PLAN.md): audience pages, feature pages, comparison pages and free tools can be created from templates without a developer, each with its own SEO fields.
- **No thin pages**: a page with fewer than 300 words of text (articles: 800) shows a warning before publishing.

---

## 11. Checks after go-live

| Check | How often |
|---|---|
| Search Console: indexing errors, crawl errors, Core Web Vitals | Weekly |
| Broken internal links and redirect chains (automatic report in the editor) | Nightly |
| Pages with missing or duplicate titles and descriptions | On publish, plus a weekly report |
| Rich Results Test on one page of each template | After any design release |
| Rankings and clicks for the main search terms (Search Console performance report) | Monthly |
