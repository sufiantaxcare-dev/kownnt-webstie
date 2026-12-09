# Testing plan: the dynamic website

Part of the dynamic-site plan. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## 1. In plain words

- **The rule: test first, then go to the next step** (ARCHITECTURE.md section 7.1). Each piece of work has its tests written first, and must pass them before the next piece starts. Each phase must pass its whole list in section 5, plus every earlier phase's tests, and be signed off by the owner before the next phase starts. A failing test stops the work until it is fixed; tests are never skipped to get past them.
- Most tests run automatically on every change, so a mistake is caught before it reaches kownt.ai.
- The most important tests protect the things that would hurt most if they broke: **customer data stays untouchable, tax content cannot skip the accountant, wrong prices cannot appear, and the site stays up if the API goes down.**
- Tests never use real customer data. They run against a separate test PostgreSQL database filled with made-up content.
- Before go-live you (the owner) test the editor yourself with a short checklist (section 8).

---

## 2. Kinds of test

| Kind | What it checks | Tool | Where it lives |
|---|---|---|---|
| Unit | Single pieces: block schemas, publish rules, banned-claims check, redirect logic, placeholder filling (`{{price.*}}`), rich-text renderer | Vitest (already used by the app) | Next to the code: `apps/api/src/content/*.test.ts`, `kownt-website/src/**/*.test.ts` |
| API integration | Real endpoints against a real test PostgreSQL database: permissions, step-up, versions, publishing, forms | Vitest + the app's existing `tests/helpers/test-server` | `TaxCare AI/tests/content-*.test.ts` |
| Website components | Each block renders correctly from sample data, including empty and long values | Vitest + React Testing Library (new for the website) | `kownt-website/src/lib/content/*.test.tsx` |
| End to end | The whole journey in a real browser: log in, edit, preview, publish, see it on the site | Playwright (new) | `kownt-website/e2e/*.spec.ts` |
| Visual | Screenshots of every page at phone (360, 390) and desktop (1440) widths, compared with approved ones | Playwright screenshots | `kownt-website/e2e/visual/` |
| Accessibility | Headings, labels, contrast, keyboard use on every template | axe-core inside Playwright | `kownt-website/e2e/a11y.spec.ts` |
| SEO | Titles, descriptions, canonicals, `noindex` where needed, sitemap, robots, redirects, structured data | Playwright + a small crawler script | `kownt-website/e2e/seo.spec.ts`, `scripts/crawl-check.ts` |
| Speed | Core Web Vitals budgets (SEO.md section 8) | Lighthouse CI | `kownt-website/lighthouserc.json` |
| Security | The checklist in SECURITY.md section 9, automated where possible | Vitest (API) + Playwright (site) | `tests/content-security.test.ts`, `e2e/security.spec.ts` |
| Load | Forms and public endpoints under heavy traffic; the cache keeps the API out of visitors' path | k6 | `kownt-website/load/*.js` |
| Restore drill | Backups can actually be restored and the site rebuilt from them | Manual, written steps | DATABASE.md section 7 |
| Owner acceptance | The editor makes sense to the people who will use it | Manual checklist | Section 8 |

---

## 3. Where tests run

| Environment | Database | Used for |
|---|---|---|
| Local | PostgreSQL in Docker (`docker-compose.yml` in TaxCare AI) | Developer runs unit and integration tests |
| CI (GitHub Actions) | Fresh PostgreSQL service container for each run, migrations applied, test data loaded | Every push and pull request |
| Staging | Its own PostgreSQL database and API, the website on a preview address that sends `noindex` | End-to-end, visual, speed and load tests; owner testing |
| Production | Live PostgreSQL | Only quick read-only "smoke" checks after each release. Never test data, never load tests |

Rules:

- Staging never holds a copy of production customer data.
- Load tests never run against production.
- Each CI run gets a new empty database, so tests cannot affect each other.

---

## 4. Test data

- **Seed script** (`scripts/seed-test-content.ts`): a home page, one page of each template, three articles (one live, one draft, one waiting for review), tax facts (approved and draft), menus, settings, ten images, sample form submissions.
- **Test accounts**, one per role: viewer, content editor, content reviewer (accountant), a second reviewer, super admin, and an ordinary customer user who must be refused everything. Each has a test 2FA secret so tests can make step-up codes (the app's `freshCode` helper already does this).
- **Nasty inputs** kept in one file and reused everywhere: `<script>` tags, `javascript:` links, `onerror=` attributes, SVG files, 10,000-character titles, emoji, right-to-left text, empty strings, header-injection strings (`\r\nBcc:`), SQL-looking text.
- **Made-up names and companies only.** No real customer, accountant or supplier details in test data.

---

## 5. Tests for each phase

A phase is finished only when every item in its list passes.

### Phase 0: decide and test

The one-page proof on the chosen host:

- [ ] A test page shows text read from the API.
- [ ] Change the text in the database and send the signed webhook: the live page shows the new text within 10 seconds, without a rebuild.
- [ ] A preview link shows an unpublished draft to the editor only; the same address in a private window shows the published text.
- [ ] Switch the API off: the page still loads from cache. Rebuild with the API off: the build uses the snapshot and succeeds.
- [ ] A webhook with a wrong signature is refused.
- [ ] The preview host sends `X-Robots-Tag: noindex`.
- [ ] Database backup: one test restore of the PostgreSQL backup into a scratch database works.

### Phase 1: foundations

- [ ] Migrations create every `cms` table in the `cms` schema; none has a foreign key to customer tables (automatic check that reads the database catalogue).
- [ ] The import script copies today's content; running it twice creates no duplicates.
- [ ] **Before and after match**: screenshots of every live and draft page at 360, 390 and 1440 wide are the same as the current site, apart from approved differences.
- [ ] Every current URL returns the same status code as before (crawl list from the live site).
- [ ] Public endpoints: without the site key → refused; with it → published content only; drafts, editor emails and form data never appear in any response (checked by searching every response for test editor emails and draft text).
- [ ] The website falls back to the old code files for any page not yet in the database.

### Phase 2: settings, prices, menus, legal

- [ ] Change the plan price in Admin → Billing: every page showing the price, the `SoftwareApplication` structured data and the pricing page all update after publish. No page shows the old price.
- [ ] Prices on the site and in the app's checkout are read from the same `Plan` row (unit test compares them).
- [ ] Settings changes need step-up; an editor (not super admin) is refused.
- [ ] Menu reorder appears on every page; a menu link to an unpublished page is refused.
- [ ] Publishing a new privacy policy keeps the old one at its dated address and in history.

### Phase 3: page builder

- [ ] Every block type: schema accepts a full valid sample, rejects each nasty input, and renders on the website without errors (one generated test per block type, so a new block cannot be added without tests).
- [ ] Save, preview, publish, schedule, unpublish, restore: each works and writes an `AuditLog` entry.
- [ ] Publishing without step-up → refused. As a viewer → refused. As a customer user → refused.
- [ ] Scheduled publish happens within 5 minutes of the set UK time, including across a restart of the API, and across the clocks changing (last Sunday of March and October).
- [ ] Two editors saving the same page at once: the second is told the page changed and nothing is lost.
- [ ] Changing a page address creates a 301 redirect; moving it again updates the old redirect (no chains); a loop is refused.
- [ ] Banned-claims check: each phrase in the list blocks publishing, in any capitalisation, split across lines, or inside a heading.
- [ ] Only the pages that use a changed item are refreshed (check the webhook tags).

### Phase 4: blog and tax facts

- [ ] An article marked as tax content cannot be published without an approval: refused in the editor **and** when calling the API directly.
- [ ] The author cannot approve their own edit.
- [ ] Editing after approval removes the approval (content hash changes).
- [ ] "Checked by" shows on an article only when it has a current approval (this guards against the earlier mistake of showing it on drafts).
- [ ] A tax fact with a future "applies from" date is used only from that date (test with a fixed clock on the day before, the day, and the day after).
- [ ] Changing an approved tax fact lists every page and article that uses it, and those pages refresh after the new value is approved.
- [ ] Rich text: only allowed nodes survive saving; links with `javascript:` or `data:` are refused; external links get `nofollow` unless on the allow list.

### Phase 5: forms

- [ ] Each form: valid submission saved, emailed to the team, shown in the inbox.
- [ ] Missing or fake Turnstile token → refused. Honeypot filled → silently dropped as spam.
- [ ] Rate limit: the 11th request a minute from one IP is refused.
- [ ] Header-injection strings in name or email never reach email headers.
- [ ] Newsletter: sign-up creates a `PENDING` record and calls Brevo (Brevo mocked in CI, real in staging); the confirm webhook sets `CONFIRMED`; unsubscribe sets `UNSUBSCRIBED`. The consent text and version are saved.
- [ ] API down: the form shows "Please email info@kownt.ai" and nothing is lost silently.
- [ ] The retention job deletes 12-month-old submissions and keeps newer ones (fixed clock).
- [ ] The GDPR tools find, export and erase a test person's submissions and consent record.

### Phase 6: media library

- [ ] JPEG, PNG and WebP upload, resize into every width, and come out as WebP.
- [ ] SVG, PDF, a renamed `.php` file, a file over 10 MB and a 9000 × 9000 image are refused.
- [ ] GPS and camera data are removed (read the output file's metadata).
- [ ] The same image uploaded twice is stored once.
- [ ] An image in use cannot be deleted; the usage list shows where it is used.
- [ ] Publishing with an image that has no alt text (and is not marked decorative) is refused.

### Phase 7: SEO and go-live

- [ ] Crawl of staging: every page has one H1, a unique title and description, a canonical to kownt.ai, no broken internal links, no redirect chains.
- [ ] Sitemap lists every published, indexable page and article, and nothing else (no drafts, previews or noindex pages).
- [ ] `robots.txt` correct on kownt.ai; preview hosts block everything and send `noindex`.
- [ ] Rich Results Test passes for one page of each template.
- [ ] Every URL on today's live site (crawl list, including `.html` versions and `.htaccess` rules) returns 200 or one 301 on the new site.
- [ ] Lighthouse on phone settings meets the budgets in SEO.md section 8 for the home page, one page of each template and one article.
- [ ] After the DNS switch: smoke checks on the live domain (HTTPS, home, five key pages, sitemap, robots, three redirects).

### Phase 8: hardening

- [ ] Every item in SECURITY.md section 9 passes.
- [ ] Content Security Policy in report-only mode for a week shows no unexpected reports, then is enforced, and an injected inline script is blocked in a test build.
- [ ] Load test: 200 visitors a second on cached pages for 10 minutes with no errors and no rise in API calls; form endpoints rate-limit cleanly under 50 requests a second.
- [ ] Restore drill done and timed (DATABASE.md section 7).
- [ ] Secrets rotated and the site still works.
- [ ] Owner acceptance checklist signed off (section 8).

---

## 6. Things that broke before, now tested for ever

Mistakes already made while building this site become permanent tests, so they cannot come back:

| What happened | Test |
|---|---|
| A new class name (`k-bento`) clashed with an existing one and broke the home page cards | Visual test of every page after any CSS change |
| The header pushed 6px past the edge on 360px phones, so pages wobbled sideways | Automatic check at 360 and 390 wide: no element wider than the screen on any page |
| A CSS change stopped the sticky header sticking, hiding the phone menu's close button | Playwright: scroll halfway down, open the phone menu, the close button is visible and closes it |
| "Checked by an accountant" could show on draft articles | Phase 4 test above |
| A live page linked to a draft page that would not exist on kownt.ai | Crawl of the production build: no link points to an unpublished page |
| The phone mockup clipped the app screen at small sizes | Visual test of the hero at phone and desktop widths |

---

## 7. Automatic runs

| When | What runs | Must pass to |
|---|---|---|
| Every push | Unit tests, type checks, website build | Merge |
| Every pull request | The above plus API integration tests against a fresh PostgreSQL, and component tests | Merge |
| After merge, on staging | End to end, visual, accessibility, SEO crawl, Lighthouse | Release to production |
| Every night (staging) | Full crawl, broken links, redirect chains, visual comparison of every page | Raises an alert if failing |
| Every week | `npm audit` on both projects, dependency update review | Raises an alert |
| After every production release | Read-only smoke checks on kownt.ai | Automatic rollback alert if failing |

A failing visual test shows the before and after images side by side. If the change was intended, the new screenshot is approved and becomes the new reference.

---

## 8. Owner acceptance checklist

Done by you (and the accountant who will review tax content) on staging, before go-live. Each should be possible without help:

- [ ] Log in to Admin → Website with your normal login and 2FA.
- [ ] Change a sentence on the home page, preview it, publish it, and see it live.
- [ ] Undo that change with the history tab.
- [ ] Create a new feature page from a template, add three blocks, reorder them, publish.
- [ ] Upload a photo, give it alt text, use it on that page.
- [ ] Write a short draft article and send it for review.
- [ ] As the accountant: read it, ask for a change, then approve it.
- [ ] Schedule the article for tomorrow 9am and see it appear on time.
- [ ] Change a tax fact and see which pages use it.
- [ ] Reorder the top menu.
- [ ] Answer a contact form submission from the inbox and mark it handled.
- [ ] Try to publish a page containing a banned claim and read the message.
- [ ] Note anything that was confusing, so it is fixed before go-live.

---

## 9. Who signs off

| Item | Signed off by |
|---|---|
| Each phase's test list | Developer, recorded in the pull request |
| Visual changes | Owner |
| Tax content rules (Phase 4) | The named accountant reviewer |
| Security checklist (Phase 8) | Owner, plus an external tester if budget allows |
| Go-live | Owner |
