# kownt.ai website: marketing pages plan

Written 7 December 2026. Status: Phase 0 built 8 December 2026 (uncommitted), waiting for the owner's review of the look.

### Phase 0 as built
- One list of every page, with its status, in `src/content/pages.ts`: `live`, `draft` or `planned`. The menu, footer, sitemap and "related pages" all read from it. Drafts show in the menu only under `npm run dev`. Each draft page is `noindex`, left out of the sitemap, and has a yellow "Draft for review" bar listing what to check before publishing.
- New menu with dropdowns (`main-nav.tsx`), fold-out groups on phones (`mobile-nav.tsx`), six-column footer.
- Templates in `src/components/templates/`, shared parts (breadcrumbs, header, FAQ, related pages, steps) in `src/components/page-parts.tsx`.
- Example pages: 1 `/sole-traders`, 2 `/features/ai-bookkeeping`, 3 `/compare/xero`, 4 `/switch`, 5 `/tools/mtd-checker`, 6 `/blog`, 7 `/blog/self-assessment-deadline`, 8 `/about`.
- Blog: article list in `src/content/blog.ts`, article text in `src/content/articles/` (add new ones to `articles/index.ts`). An article stays a draft until `reviewer` is filled in.
- To publish a page: change its status to `live` in `pages.ts` (or `blog.ts`) and remove `draft: true` from its `pageMetadata` and its `draftChecks`.

## Goal

Use kownt.ai for marketing: bring in visitors from Google and turn them into sign-ups. The site has the basic pages but almost nothing that attracts new visitors. It needs pages for each type of customer, comparison pages, a blog and free tools.

Timing matters:
- The Self Assessment deadline is 31 January.
- Making Tax Digital for Income Tax drops to £30,000 in April 2027, bringing roughly a million more sole traders and landlords into quarterly reporting (and £20,000 planned for April 2028).

## All pages (8 live + 32 new = 40)

### Main
| Page | Address | Status |
|---|---|---|
| Home | / | Live |
| Product | /product | Live |
| Pricing | /pricing | Live |
| Get the app | /app | Live |
| About us | /about | New |
| Security | /security | New |
| Support | /support | Live |
| Contact / Book a demo | /contact | New |

### Who it is for
| Page | Address | Status |
|---|---|---|
| For sole traders | /sole-traders | New |
| For limited companies | /limited-companies | New |
| For landlords | /landlords | New |
| For accountants and bookkeepers | /accountants | Live |

### Features
| Page | Address | Status |
|---|---|---|
| AI bookkeeping and bank feeds | /features/ai-bookkeeping | New |
| Receipt scanning | /features/receipts | New |
| Invoicing | /features/invoicing | New |
| VAT returns | /features/vat | New |
| Ask your AI accountant | /features/ai-accountant | New |
| Reports | /features/reports | New |

### Compare
| Page | Address | Status |
|---|---|---|
| kownt.ai vs Xero | /compare/xero | New |
| kownt.ai vs QuickBooks | /compare/quickbooks | New |
| kownt.ai vs FreeAgent | /compare/freeagent | New |
| kownt.ai vs Sage | /compare/sage | New |
| Switch to kownt.ai | /switch | New |

### Free tools
| Page | Address | Status |
|---|---|---|
| VAT deadline checker | /resources | Live |
| Making Tax Digital checker | /tools/mtd-checker | New |
| Sole trader tax calculator | /tools/tax-calculator | New |
| VAT calculator | /tools/vat-calculator | New |
| Free invoice template | /tools/invoice-template | New |

### Blog
| Page | Address | Status |
|---|---|---|
| Blog (all articles) | /blog | New |
| Self Assessment deadline: what to do before 31 January | /blog/self-assessment-deadline | New |
| Payments on account explained | /blog/payments-on-account | New |
| What expenses can a sole trader claim? | /blog/sole-trader-expenses | New |
| Making Tax Digital for Income Tax from April 2027 | /blog/making-tax-digital-income-tax | New |
| Making Tax Digital for landlords | /blog/making-tax-digital-landlords | New |
| When do I need to register for VAT? | /blog/register-for-vat | New |
| Director's loan account explained | /blog/directors-loan-account | New |
| Salary or dividends: paying yourself as a director | /blog/salary-or-dividends | New |
| Bookkeeping for landlords | /blog/bookkeeping-for-landlords | New |
| How long to keep business records | /blog/keeping-records | New |

### Legal
| Page | Address | Status |
|---|---|---|
| Privacy policy | /privacy | Live |
| Terms of service | /terms | Live |

Later: customer stories (only with real customers) and a glossary.

## Design research

### The current site (reuse it)
- Dark navy design (`--k-bg #050a1c`), Plus Jakarta Sans headings, Manrope body text, blue-to-cyan gradient, glowing cards, scroll-in animations. Tokens are at the top of `src/app/globals.css`.
- Building blocks that already exist: page header (`k-hero k-hero-sub`), picture-and-text rows (`k-row`, `k-ticks`), card grids (`k-three`, `k-bento`), FAQ, call-to-action band (`CtaBand`), legal layout with sticky contents (`LegalLayout`, `Toc`, `k-prose`), and real screenshot frames (`src/components/app-screens.tsx`: `BrowserFrame`, `PhoneFrame`, `PhoneGallery`).
- The top menu has only 3 links (Product, Solutions, Resources), so it cannot hold 32 more pages.

### Other sites
- Menus: 5 to 7 top items with grouped dropdowns; a simple tap-to-open list on phones; must work with a keyboard and screen readers.
- Comparison pages (G2, Capterra, Software Advice, SelectHub): short summary first, feature table grouped by topic, honest pros and cons, a "last checked" date.
- Tax articles: Google holds money and tax content to a higher standard. Each article needs a named writer, "Reviewed by [qualified accountant]" with a date, and links to GOV.UK.
- Calculators: few questions, instant result, no email before the result.

### Technical
- Static export (`output: 'export'`). Blog articles use `app/blog/[slug]/page.tsx` with `generateStaticParams()`; every article must be listed at build time. `params` is a Promise in this Next.js version (see `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-static-params.md`).
- `public/.htaccess` already maps `/blog/name` to `blog/name.html` on SiteGround.
- No server: contact uses email links, not forms.

## The 8 page templates

| Template | Used for | What is on it |
|---|---|---|
| 1. Audience page | Sole traders, Limited companies, Landlords | Header with real screenshot; "your problems, how kownt.ai helps"; key features; related guides; FAQ; call to action |
| 2. Feature page | 6 features | Header with real screenshot; 3 picture-and-text rows; 3 steps; other features; FAQ |
| 3. Comparison page | vs Xero, QuickBooks, FreeAgent, Sage | Summary cards; grouped comparison table with "last checked" date and sources; "where they are stronger" (honest); how to switch; FAQ. No made-up star ratings |
| 4. Switch page | Switch to kownt.ai | Step-by-step timeline; what moves over; help offer |
| 5. Tool page | 4 free tools | Tool at the top with an instant result; how it works; "estimate, not advice"; which tax year it uses; related guide |
| 6. Blog home | /blog | Featured article; topic buttons (Self Assessment, Making Tax Digital, VAT, Limited companies, Landlords); article cards |
| 7. Blog article | 10 articles | "In short" box; writer and reviewer with date; reading time; sticky contents; key-dates box; worked example; app screenshot card; FAQ; GOV.UK sources; related articles |
| 8. Company page | About, Security, Contact | Story; Tax Care Accountants; company details and address; security detail; email and demo links |

### Menu and footer
- Top menu: Product (6 features, app) · Solutions (3 audiences, accountants) · Compare · Resources (blog, tools, support) · Pricing.
- Footer: Product, Solutions, Compare, Resources, Company, Legal.

### On every page
Page title and description, breadcrumbs, Article and FAQ data for Google (JSON-LD), sitemap entry, links to related pages.

## Order of work

| Phase | What | Why |
|---|---|---|
| 0 ✅ | New menu and footer; the 8 templates with one example page each | Approve the look before building 32 pages |
| 1 (urgent) | Making Tax Digital checker, Self Assessment guide, blog home, About us, For sole traders, vs Xero | 31 January deadline and April 2027 Making Tax Digital change |
| 2 | Other audience pages, 6 feature pages, other comparisons, Switch page | Pages for buyers ready to choose |
| 3 | Other tools, remaining 8 articles, Security, Contact | Rounds out the site |

Before Phase 1: add Google Search Console and a simple analytics tool (the site has none).

## Needed from the owner
- Reviewer for tax content: name and qualification of the accountant at Tax Care Accountants who checks every article and tool. Nothing tax-related goes live unchecked.
- About us: a few lines on why kownt.ai exists; team photos if wanted.
- More app screenshots: invoicing and receipts need new shots. Rename demo customers with real-looking names ("Sufiyan", "Brother Shibli", "Tanmay") in the local test data first.
- Comparison facts: competitor prices and features gathered from their public pages with dates; owner confirms before publishing.

## Rules
- Do not say kownt.ai files Making Tax Digital for Income Tax: it is not built yet. VAT filing still needs HMRC production approval; product pages say "prepare".
- Every tax figure is checked against GOV.UK by a qualified accountant before publishing.
- No made-up reviews, ratings, customers or quotes.
- Build in `kownt-website` only, never `TaxCare AI/apps/site`.

## Sources
- [Arro Group: Making Tax Digital 2026 thresholds and dates](https://arrogroup.co.uk/news/making-tax-digital-2026-thresholds-dates/)
- [Companies Made Simple: Making Tax Digital for sole traders](https://www.companiesmadesimple.com/blogs/compliance-and-legal/making-tax-digital-for-sole-traders)
- [Wilkins Southworth: Making Tax Digital from April 2027](https://wilkinssouthworth.co.uk/making-tax-digital-from-april-2027/)
- [Sage: MTD for Income Tax for landlords](https://www.sage.com/en-gb/blog/mtd-income-tax-landlords-need-to-know/)
- [G2: FreeAgent vs Xero vs QuickBooks](https://www.g2.com/compare/freeagent-vs-xero-vs-quickbooks-online)
- [Capterra: Xero vs FreeAgent](https://www.capterra.com/compare/120109-122008/Xero-vs-FreeAgent)
- [Software Advice: Xero vs FreeAgent](https://www.softwareadvice.com/compare/2976-xero/vs/33386-FreeAgent/)
- [SelectHub: Xero vs FreeAgent](https://www.selecthub.com/accounting-software/xero-vs-freeagent/)
- [TripleDart: competitor comparison landing pages](https://www.tripledart.com/saas-seo/competitor-comparison-landing-pages)
- [SaaS Hero: SEO for accounting tech](https://www.saashero.net/strategy/seo-for-accounting-tech/)
- [Webstacks: SaaS navigation menu tips](https://webstacks.com/blog/saas-navigation-menu)
- [Parallel: what is a mega menu](https://www.parallelhq.com/blog/what-mega-menu)
- [Search Engine Journal: E-E-A-T and YMYL](https://www.searchenginejournal.com/on-page-seo/eat-ymyl/)
- [RightBlogger: author pages for E-E-A-T](https://rightblogger.com/blog/author-pages-eeat)
- [Calconic: web calculator best practices](https://www.calconic.com/blog/web-calculator-best-practices)
