# Backend plan: content service, editor and website data layer

Part of the dynamic-site plan. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## 1. In plain words

Three pieces of code change:

1. **The kownt.ai API** (NestJS, `TaxCare AI/apps/api`) gets a new `content` module. It stores pages, articles, menus, settings and images, checks the publishing rules, and tells the website when something changed.
2. **The app's admin area** (`TaxCare AI/apps/web/src/app/admin`) gets a new **Website** section with the editor screens.
3. **The website** (`kownt-website`) stops reading code files for content and reads published content from the API instead, cached as plain pages.

---

## 2. The content module in the API

New folder `apps/api/src/content/`:

| File | Job |
|---|---|
| `content.module.ts` | Wires the module into `app.module.ts` |
| `pages.controller.ts` / `pages.service.ts` | Pages: create, edit draft, preview, publish, schedule, unpublish, versions, restore |
| `articles.controller.ts` / `articles.service.ts` | Blog articles, authors, review requests and sign-off |
| `menus.service.ts` | Top menu and footer groups |
| `settings.service.ts` | Site settings (contact, social, app store links, newsletter text) |
| `tax-facts.service.ts` | Tax figures with sources and accountant approval |
| `media.controller.ts` / `media.service.ts` | Image upload, resizing, alt text, usage |
| `redirects.service.ts` | Manual redirects and automatic ones on address change |
| `forms.controller.ts` / `forms.service.ts` | Newsletter, contact and demo requests |
| `public-content.controller.ts` | Read-only endpoints the website uses (published content only) |
| `publish-rules.ts` | The checks that run before anything goes live |
| `revalidate.client.ts` | Sends the signed "these pages changed" message to the website |
| `blocks/*.schema.ts` | One zod schema per block type (shared with the editor through `packages/contracts`) |
| `rich-text.schema.ts` | The allowed rich-text nodes and marks for articles |

It reuses what the API already has:

- **Login, 2FA, roles**: `auth`, `admin-access.ts` (`RequireStepUp`, `StepUpGuard`)
- **Audit**: `AuditLog` (every save, publish, restore and settings change is logged)
- **Storage**: the existing S3 driver (`config` `storage.s3.*`) for images
- **Email**: the existing Brevo/SMTP driver for form notifications and newsletter confirmations
- **Jobs**: Redis and BullMQ (`jobs`) for scheduled publishing and image processing
- **Prices**: `Plan` and the `BILLING_*` settings in `billing`

### 2.1 New roles

Added to the `Role` enum (see SECURITY.md for the full permission table):

| Role | Can do |
|---|---|
| `CONTENT_EDITOR` | Edit drafts, upload images, request review, publish non-tax pages |
| `CONTENT_REVIEWER` | Everything an editor can, plus approve tax content (named qualified accountants only) |
| `SUPER_ADMIN` (existing) | Everything, including settings, redirects, legal pages and roles |

`PLATFORM_VIEWER` (existing) can read drafts and history, nothing else.

### 2.2 Admin endpoints (logged-in staff only)

All under `/api/admin/content`, all audited, all behind the existing platform guard. Publishing endpoints also need a step-up code.

| Method and path | What it does | Step-up |
|---|---|---|
| `GET /pages` | List pages with status, last edit, who edited | |
| `POST /pages` | New page from a template (blank blocks) | |
| `GET /pages/:id` | Draft and live version side by side | |
| `PUT /pages/:id/draft` | Save the draft (validated against block schemas; creates a version) | |
| `POST /pages/:id/preview-token` | Short-lived signed link to preview the draft on the website | |
| `POST /pages/:id/publish` | Run publish rules, make the draft live, refresh the site | yes |
| `POST /pages/:id/schedule` | Publish at a set UK time | yes |
| `POST /pages/:id/unpublish` | Take a page down (offers a redirect) | yes |
| `GET /pages/:id/versions` and `POST /pages/:id/versions/:v/restore` | History and undo | restore: yes |
| `…/articles/…` | Same set for articles, plus `POST /articles/:id/request-review` and `POST /articles/:id/approve` (reviewer only) | approve: yes |
| `GET/PUT /menus/:key` | Top menu and footer | |
| `GET/PUT /settings` | Site settings | yes |
| `GET/POST/PUT /tax-facts` and `POST /tax-facts/:id/approve` | Tax figures | approve: yes |
| `POST /media/upload-url`, `POST /media/:id/complete`, `PUT /media/:id`, `DELETE /media/:id` | Images (delete blocked while in use) | |
| `GET/POST/DELETE /redirects` | Redirects | yes |
| `GET /forms/submissions`, `PUT /forms/submissions/:id` | Contact and demo inbox, mark handled | |
| `POST /revalidate-all` | Refresh the whole site (after a design release) | yes |

### 2.3 Public endpoints (the website only)

Under `/api/public/content`. Read-only, published content only, no personal data.

| Method and path | Returns |
|---|---|
| `GET /site` | Settings, menus, live prices (from `Plan`), approved tax facts |
| `GET /pages?path=/accountants` | One published page with its blocks and SEO fields |
| `GET /pages/paths` | Every published page address (for building and the sitemap) |
| `GET /articles` and `GET /articles/:slug` | Published articles and their content |
| `GET /redirects` | Active redirects |
| `GET /preview?token=…` | A draft, only with a valid preview token |

Rules for these endpoints:

- Each response carries an `ETag` and a content version, so the website can skip unchanged data.
- They are not called by visitors' browsers. Only the website server calls them, when a page is built or refreshed. A shared secret header (`X-Site-Key`) is required, and they have their own rate limit.
- Drafts, version history, editor names (other than article authors and reviewers), form submissions and anything else not published are never returned.

### 2.4 Form endpoints

`POST /api/public/forms/newsletter`, `/contact`, `/demo`. Called by the website's server routes, not directly by browsers (see section 4.4).

- Every request carries a Cloudflare Turnstile token, checked by the API.
- Rate limited per IP and per email address (existing `@nestjs/throttler`).
- **Newsletter**: saves a pending consent record, asks Brevo to send its double opt-in email, and marks the contact as confirmed when Brevo's webhook says they clicked. Unsubscribes come back the same way.
- **Contact and demo**: saved to `cms_form_submission`, emailed to info@kownt.ai, shown in Admin → Website → Inbox. Deleted automatically after 12 months (see DATABASE.md).

---

## 3. Publishing pipeline

```
Save draft ──▶ validate blocks (zod) ──▶ new version row
Publish ──▶ step-up code ──▶ publish rules ──▶ copy draft to live ──▶ audit entry
        ──▶ work out affected pages ──▶ signed webhook to website ──▶ site refreshes them
```

### 3.1 Publish rules (`publish-rules.ts`)

A publish is refused, with a clear message, if any rule fails:

1. **Schema**: every block matches its schema. Required fields are filled. Links are internal addresses that exist, or `https://` addresses.
2. **Images**: every image has alt text (or is marked decorative).
3. **SEO**: title 10 to 60 characters, description 50 to 160, unique address, no clash with another page or a redirect.
4. **Tax content**: any page or article marked "contains tax information", or using a tax fact, needs a current approval from a `CONTENT_REVIEWER`. Changing the text after approval removes the approval.
5. **Banned claims**: a list of phrases the site must not use, kept in settings. It starts with the rules from MARKETING_PAGES_PLAN.md, for example claims that kownt.ai files Making Tax Digital Income Tax updates, or "files VAT" without "prepare". Matching text blocks the publish.
6. **Testimonials**: a testimonial block needs a name, a written permission record and the date it was given. This stops made-up reviews.
7. **Legal pages**: privacy and terms need SUPER_ADMIN, and keep the old version on view at a dated address.

### 3.2 Which pages refresh

Each published item records what it touches. For example, publishing the home FAQ refreshes `/`. Changing a price refreshes every page tagged `prices`. Changing a menu refreshes every page. The webhook sends cache tags (`page:/accountants`, `prices`, `menus`, `articles`), not a full rebuild.

### 3.3 Scheduled publishing

A BullMQ delayed job per scheduled item. The API process runs the queue if no separate worker is running (the scaling notes say there is no worker yet). A check every 5 minutes catches any job missed during a restart. Times are stored in UTC and shown in UK time.

### 3.4 Preview

1. The editor clicks Preview. The API makes a signed token (valid 30 minutes, for that page or article only, tied to the editor's session).
2. The editor screen opens `https://kownt.ai/api/preview?token=…`. The website checks the token with the API, switches on Next.js draft mode for that browser only, and shows the draft with a "Preview" bar.
3. Preview pages are never cached, carry `noindex`, and draft mode ends after 30 minutes.

The editor shows the preview beside the form and reloads it on each save (live preview).

---

## 4. The website's data layer (`kownt-website`)

### 4.1 Changes to the build

- Remove `output: 'export'` from `next.config.ts`. Pages stay static by default. Only the API routes and preview run on the server.
- Switch `images.unoptimized` off, so Next.js serves resized images (see SEO.md).
- New `src/lib/content/` folder:

| File | Job |
|---|---|
| `client.ts` | Calls the public endpoints with the site key; every call tagged for refresh (`next: { tags: [...] }`) and a 1-hour fallback refresh |
| `fallback.ts` | If the API cannot be reached during a build, uses `snapshot.json` (the last published content, saved at the end of each successful build) |
| `blocks.tsx` | Maps each block type to its React component (the components that exist today: `FeatureTabs`, `FaqExplorer`, `CtaPanel`, the template parts) |
| `rich-text.tsx` | Renders article rich text from the allowed nodes only; no raw HTML |
| `facts.ts` | Fills `{{price.*}}` and `{{tax.*}}` placeholders from the site data |

### 4.2 Routes

| Route | Job |
|---|---|
| `src/app/[[...path]]/page.tsx` | One route for all builder pages. `generateStaticParams` uses `/pages/paths`. Unknown address → redirect if one exists, else 404 |
| `src/app/blog/[slug]/page.tsx` | Articles, same pattern |
| `src/app/api/revalidate/route.ts` | Receives the signed webhook, checks the signature and time, calls `revalidateTag` for each tag |
| `src/app/api/preview/route.ts` | Starts and ends draft mode |
| `src/app/api/forms/[form]/route.ts` | Receives form posts from the browser, checks Turnstile, forwards to the API with the site key |
| `src/app/sitemap.ts`, `robots.ts` | Built from published content (see SEO.md) |
| `middleware.ts` | Redirects (loaded from the API and cached), security headers with a per-request nonce |

### 4.3 Moving today's content across

A one-off script, `scripts/import-content.ts`, reads today's files (`content/site.ts`, `content/pages.ts`, `content/home.ts`, `content/blog.ts`, `content/articles/*`, each `page.tsx`) and writes them into the database as version 1 of each page, with the same addresses and statuses. Pages are moved over one by one: the route falls back to the old code file until a page exists in the database, so the site never has a gap.

### 4.4 Why forms go through the website server

The browser posts to `kownt.ai/api/forms/contact` (same site, so no CORS setup and no API address in the page). The website route adds the site key and forwards. The API address and key never reach the browser.

---

## 5. The editor screens (Admin → Website)

New pages under `apps/web/src/app/admin/website/`, built with the existing admin layout and components.

| Screen | Contents |
|---|---|
| Overview | Pages and articles by status, scheduled items, items waiting for accountant review, recent changes, form inbox count |
| Pages | List and search. Editor: blocks in order on the left (add, move, duplicate, hide, delete), block form in the middle, live preview on the right. SEO tab. History tab |
| Blog | List by topic and status. Rich-text editor (Tiptap, limited to the allowed nodes), author, topic, cover image, "in short" bullets, sources, FAQ. Review panel: request review, reviewer comments, approve |
| Tax facts | Table of figures (name, value, applies from and to, GOV.UK source link, approved by, approval date). Shows every page that uses each fact |
| Menus | Top menu groups and footer columns, drag to reorder, photo per link |
| Media | Upload, search, alt text, where each image is used |
| Redirects | From, to, permanent or temporary, hit count |
| Inbox | Contact and demo requests, mark handled, export, delete |
| Settings | Contact details, social links, app store links, newsletter wording, banned claims list |

The editor uses the same zod block schemas as the API (from `packages/contracts`), so errors show while typing, not only on save.

---

## 6. Block types for Phase 3

Built from the sections the site already has, so the design is unchanged:

`hero` · `hero-with-shot` · `trust-facts` · `before-after` · `feature-tabs` · `feature-grid` · `photo-text` · `steps` · `audience-cards` · `phone-gallery` · `comparison-table` · `vs-cards` · `pricing-card` · `faq` · `cta-panel` · `article-list` · `related-pages` · `tool-embed` (MTD checker, VAT deadlines) · `rich-text` · `sources` · `email-feature` · `security-grid` · `testimonial` (with permission record)

Each block has: a schema, a React renderer on the website, an editor form, and an example in the editor's "add block" picker.

---

## 7. Testing

- Unit tests for every block schema and every publish rule (including the tax approval and banned-claims rules).
- API tests for permissions: an editor cannot approve tax content, a viewer cannot save, nobody can publish without step-up.
- Website tests: each block renders from a sample, the fallback snapshot works with the API switched off, and the revalidate route rejects bad signatures and old timestamps.
- A visual check (screenshots at phone and desktop sizes) of every page before and after the import, which must match.
