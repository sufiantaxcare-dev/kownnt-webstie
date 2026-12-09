# Making kownt.ai fully dynamic: architecture plan

Status: plan for review, 9 December 2026. Nothing here is built yet.

The plan is split across six files:

| File | What it covers |
|---|---|
| ARCHITECTURE.md (this file) | The goal, the options, the recommended design, the phases |
| [BACKEND.md](BACKEND.md) | The content service in the kownt.ai API, the editor screens, forms, publishing |
| [DATABASE.md](DATABASE.md) | PostgreSQL, tables, versions, migration of today's content, backups |
| [SECURITY.md](SECURITY.md) | Threats, logins and roles, safe content, forms, privacy law |
| [SEO.md](SEO.md) | Keeping and improving Google rankings through the change |
| [TESTING.md](TESTING.md) | Kinds of test, test environments and data, the tests each phase must pass, owner checklist |

---

## 1. In plain words

Today every word, price, photo and page on kownt.ai lives in code files. Changing a FAQ answer, a price or a blog post needs a developer, a build and an upload.

After this work:

- The team edits the whole website from **app.kownt.ai → Admin → Website**, with the same login and two-step sign-in they already use.
- Pages are built from ready-made design blocks (hero, feature tabs, FAQ, comparison table, closing panel and so on), so the site always looks right whatever is typed.
- Prices come straight from the same plan the app charges, so the site can never show a wrong price.
- Blog articles and tax figures cannot go live until a named accountant has approved them. The system enforces this, not a checklist.
- Changes go live in seconds, with a preview first, a full history, and one-click undo.
- The newsletter, contact and demo forms work properly, with consent records.
- The design itself (layouts, colours, animation) stays in code, so nobody can break the look by accident.

---

## 2. What "100% dynamic" means here

| Part of the site | Today | After |
|---|---|---|
| Page text, headings, images, page order | Code (`src/app/**/page.tsx`, `content/home.ts`) | Editor: page builder with blocks |
| New pages (features, comparisons, audiences) | Developer builds each one | Editor: pick a template, fill in blocks, publish |
| Blog articles | Code (`content/articles/*.tsx`) | Editor: rich text, with accountant sign-off |
| Top menu, footer, menu photos | Code (`content/pages.ts`) | Editor: menus screen, drag to reorder |
| Prices, trial length, partner discount | Copied by hand into `content/site.ts` | Read live from the API's `Plan` table and billing settings |
| Tax figures (thresholds, deadlines, rates) used by pages and tools | Typed into articles and tool code | "Tax facts" table, each with a GOV.UK source and accountant approval |
| Contact details, social links, app store links | Code (`content/site.ts`) | Editor: site settings |
| Privacy policy, terms | Code | Editor, with a dated version history kept for ever |
| SEO title, description, share image, noindex | Code | Editor fields on every page, with checks |
| Redirects | `.htaccess` on SiteGround | Editor: redirects screen, plus automatic redirects when a page address changes |
| Newsletter sign-up | Opens an email to info@ | Real double opt-in sign-up through Brevo |
| Contact and demo requests | `mailto:` links | Forms saved to the admin inbox and emailed to the team |
| Free tools (MTD checker, VAT deadlines) | Code | Logic stays in code; the figures they use come from tax facts |
| Design, layout, block types, animation | Code | Stays in code on purpose (see section 6) |

---

## 3. The options considered

### 3.1 Where the content lives

| Option | How it works | For | Against |
|---|---|---|---|
| **A. Content service inside the kownt.ai API (recommended)** | New `content` module in the existing NestJS API, new tables in the existing PostgreSQL database, editor screens in the existing app admin | Reuses login, 2FA, step-up codes, roles, audit log, file storage, Brevo email, Redis jobs. Prices come from the real `Plan` table. One system to secure, back up and monitor. No new supplier to add to the privacy policy | We build the editor screens ourselves (about 3 to 4 weeks of the total) |
| B. Payload CMS inside the website | Payload 3 runs inside the Next.js site, with its own admin at kownt.ai/admin and its own database | Editor, drafts, versions, scheduled publishing and live preview come ready-made ([Payload website starter](https://vercel.com/templates/next.js/payload-website-starter)) | A second admin login with its own security to maintain (no built-in two-step sign-in), a second database to back up, prices still copied across, another dependency to keep patched |
| C. Hosted CMS (Sanity, Contentful, Storyblok) | Content stored by a third party, fetched by the site | Polished editor, nothing to host | Monthly fee per editor, another data processor, content held outside our systems, separate logins and roles |

**Recommendation: A.** kownt.ai is a finance product. Its biggest risk is security and trust, not the cost of building an editor. Option A adds no new login, no new supplier and no second database. It also fixes the price-copying problem for good.

**When to switch to B instead:** if the editor work in Phase 3 has to be ready in under two weeks, Payload is the fastest route. The rest of this plan (blocks, SEO, security rules, the content model) still applies.

### 3.2 How pages are produced

| Option | How it works | For | Against |
|---|---|---|---|
| 1. Static build, rebuilt on publish | Same as today (`output: 'export'`), but each publish triggers a new build through a deploy hook | Fastest and safest pages, no server on the website | Each change takes 1 to 3 minutes to appear. Preview of drafts needs a separate preview build |
| **2. Next.js server with cached pages, refreshed on publish (recommended)** | Pages are built once and cached as plain HTML. When something is published, the API tells the site to refresh only the pages that changed (on-demand revalidation) | Changes appear in seconds. Live preview of drafts. Visitors still get cached pages, so it is as fast as today. Image optimisation and a stronger security policy become possible | Needs a host that runs Next.js server features (Vercel or Netlify, not SiteGround shared hosting) |
| 3. Render every page on every visit | No caching | Always the latest | Slower, costs more, and if the API is down the website is down. Not suitable |

**Recommendation: 2.** It gives editors instant changes and true previews, while visitors still get static-speed pages. If the API is down, the site keeps serving the last good copy of every page.

### 3.3 Where the website runs

kownt.ai is uploaded by hand to SiteGround shared hosting today. SiteGround cannot run the Next.js server that option 2 needs, so kownt.ai moves to the same kind of host as the app.

| Host | Notes |
|---|---|
| **Vercel Pro (recommended)** | Built by the makers of Next.js, so on-demand revalidation, preview and image optimisation all work as documented. app.kownt.ai already runs on Vercel. Note: the Hobby (free) plan is for non-commercial use only ([Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines)), so app.kownt.ai should be on Pro anyway. One Pro team can host both. |
| Netlify | Already deploys the preview at kownt-ai.netlify.app and supports Next.js 16 ([Netlify changelog](https://www.netlify.com/changelog/next-js-16-deploy-on-netlify/)). Tag-based refresh must be tested in Phase 0 before relying on it: older Netlify runtimes did not support it ([Netlify docs](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/legacy-runtime/overview/)). |
| SiteGround | Keeps DNS and email for kownt.ai. Stops hosting the website files. |

---

## 4. The recommended design

```
                     ┌──────────────────────────────┐
  Team (browser) ───▶│ app.kownt.ai  Admin → Website │  editor screens (Next.js, existing app)
                     └──────────────┬───────────────┘
                                    │ HTTPS, existing login + 2FA + step-up
                                    ▼
                     ┌──────────────────────────────┐        ┌────────────────────┐
                     │ kownt.ai API (NestJS, Railway)│──────▶│ PostgreSQL          │
                     │  content module               │       │  "cms" schema       │
                     │   - admin endpoints           │       └────────────────────┘
                     │   - public read endpoints     │──────▶ S3 storage (images)
                     │   - form endpoints            │──────▶ Brevo (email, newsletter)
                     │   - publish jobs (Redis)      │
                     └──────┬───────────────▲────────┘
          "page X changed"  │               │ fetch published content
          (signed webhook)  ▼               │ (only when a page is rebuilt)
                     ┌──────────────────────┴───────┐
  Visitors ─────────▶│ kownt.ai website (Next.js)    │  cached HTML, served from the CDN
                     │ Vercel                        │
                     └──────────────────────────────┘
```

How a change goes live:

1. An editor changes the FAQ on the home page and clicks **Preview**. The site shows the draft in a preview window that only they can open.
2. They click **Publish** (or schedule it). The API checks the rules: required fields, banned claims, accountant approval for tax content.
3. The API saves a new version, writes an audit entry, and sends a signed "page changed" message to the website.
4. The website refreshes just the affected pages (home, plus any page that shows that FAQ) and the sitemap. Visitors see the change within seconds.

How a visitor is served:

- The page comes from the CDN cache as plain HTML. The API is not involved at all.
- If the API is slow or down, cached pages keep working. Only publishing waits.

How forms work:

- The newsletter, contact and demo forms post to the website's own server route. That route checks the spam guard and passes the request to the API, which saves it, emails the team and (for the newsletter) starts Brevo's double opt-in.

---

## 5. Key design rules

1. **Blocks, not free HTML.** Pages are a list of typed blocks (hero, feature grid, FAQ, comparison table, CTA panel, photo with text, steps, pricing card, article list, tool embed). Each block has a fixed shape checked on save. No editor can paste scripts or break the layout.
2. **One source for every fact.** Prices from `Plan`, contact details from site settings, tax figures from tax facts. Blocks refer to facts (`{{price.perBusiness}}`, `{{tax.mtdItsa.threshold2026}}`) instead of typing them, so one change updates every page.
3. **Rules live in the API, not in the editor screens.** The accountant sign-off, the banned-claims check and the publishing permissions are enforced server-side, so they cannot be skipped.
4. **The site still works without the API.** Every page is cached. A build also bundles the last published snapshot as a fallback.
5. **Everything is versioned.** Every save creates a version. Undo is "restore version N", which itself creates a new version.
6. **Design stays in code.** Block types, layouts, colours and motion are code. Adding a new kind of block is a developer job. Using blocks is an editor job. This keeps the site looking professional.

---

## 6. What stays in code, and why

- The design system (`globals.css`, components, block renderers): changing it needs testing on phones and desktops.
- The interactive tools' logic (MTD checker questions, VAT deadline maths): tax logic needs tests. The figures they use become editable tax facts.
- Legal wording that must match Google and Microsoft consent screens (app name, URLs, support email): editable, but behind step-up and with a warning.
- Security headers and redirects for old URLs that must never change.

---

## 7. Phases

Each phase ends with something working and reviewable. Times assume one developer working with Claude.

| Phase | What | Result | Time |
|---|---|---|---|
| 0. Decide and test | Agree this plan. Choose host (Vercel Pro or Netlify). Prove on-demand refresh and preview work on that host with a one-page test | Signed-off plan, host chosen | 2 days |
| 1. Foundations | `cms` tables, content module skeleton, public read endpoints, website reads from the API with the current files as fallback, import script that copies today's content into the database | Site looks identical but reads from the database | 1 week |
| 2. Settings, prices, menus, legal | Site settings, live prices from `Plan`, menus, privacy and terms with version history | First editor screens; no more price copying | 1 week |
| 3. Page builder | Block types for every section the site uses today, editor with preview, publish, schedule, version history | Any page editable; new pages without a developer | 2 to 3 weeks |
| 4. Blog and tax facts | Article editor (rich text), authors, accountant review workflow, tax facts table used by pages and tools | Blog run entirely from admin, review enforced | 1.5 weeks |
| 5. Forms | Newsletter (Brevo double opt-in), contact, demo request, admin inbox, retention | Working forms with consent records | 1 week |
| 6. Media library | Upload, automatic resizing to WebP, alt text required, usage tracking | Images managed in admin | 1 week |
| 7. SEO and go-live | Redirect manager, sitemap, structured data, share images, move kownt.ai DNS from SiteGround to the new host | kownt.ai live on the dynamic site | 1 week |
| 8. Hardening | Security tests, load test, monitoring, backup restore drill, editor guide | Ready to hand to the team | 1 week |

Total: about 10 to 12 weeks. Phases 1 and 2 already remove most day-to-day developer work (prices, contact details, menus, legal pages).

### 7.1 The rule: test first, then the next step

Owner's rule, 9 December 2026. No step starts until the step before it has been tested and has passed.

```
 write the tests ──▶ build ──▶ run the tests ──▶ all pass? ──yes──▶ owner signs off ──▶ next step
                                                     │
                                                     no
                                                     ▼
                                                 fix, test again
```

1. **Inside a phase**, each piece (a table, an endpoint, a block, a screen) has its tests written first, then is built, and must pass before the next piece is started.
2. **Between phases**, the phase's full test list in [TESTING.md](TESTING.md) section 5 must pass, plus every test from earlier phases (nothing that worked before may break).
3. **The owner signs off** each phase after seeing the results. Only then does the next phase begin.
4. **A failed test stops the work.** It is fixed and the tests run again. A test is never skipped or deleted to get past it. If a test turns out to be wrong, the change to the test is explained and agreed first.
5. **Nothing reaches kownt.ai** (or the Netlify preview) without passing its tests.

The phase times above include this testing.

---

## 8. Running costs (estimates, check before buying)

| Item | Why | Rough cost |
|---|---|---|
| Vercel Pro | Commercial use, server features for kownt.ai (and app.kownt.ai, which needs Pro anyway) | per member per month, see Vercel pricing |
| PostgreSQL hosting with backups | The database is PostgreSQL. Its host must take daily backups and never pause (DATABASE.md section 2.2). Today it is on Supabase's free plan, which pauses after a quiet week and lists no automatic backups ([Supabase pausing](https://supabase.com/docs/guides/platform/pausing-projects), [pricing](https://supabase.com/pricing)), so it moves to Supabase Pro or another managed PostgreSQL host. The app needs this anyway | depends on host |
| Brevo | Already used for app email. Newsletter contacts may need a paid tier past the free sending limit | free tier first |
| Cloudflare Turnstile | Spam guard for forms | free |
| SiteGround | DNS and mailboxes only | existing plan |

---

## 9. Decisions needed from the owner

1. Approve option A (our own content service) over Payload or a hosted CMS.
2. Choose the host: Vercel Pro (recommended) or Netlify after the Phase 0 test.
3. Where the PostgreSQL database is hosted: stay on Supabase and upgrade to Pro, or move to another managed PostgreSQL host. Either way, before content goes in, it must have automatic backups (DATABASE.md section 2.2).
4. Name the accountant or accountants who approve tax content, and who else may publish.
5. Agree whether the newsletter is run in Brevo (recommended, already a supplier) or another service.
6. Confirm the website may move off SiteGround hosting (DNS and email stay there).

---

## 10. Risks

| Risk | Effect | How we handle it |
|---|---|---|
| Editor screens take longer than planned | Phase 3 slips | Ship blocks in order of use (home and templates first). Payload is the fallback |
| API outage | Publishing stops | Visitors unaffected: pages are cached, plus a bundled snapshot |
| Someone publishes a wrong tax figure | Misleading content | Tax facts need accountant approval; the banned-claims check; full history and instant undo |
| Rankings drop during the move | Fewer visitors | Same URLs, same HTML, redirects tested before DNS switch (see SEO.md) |
| Editor account taken over | Site defaced | 2FA required, step-up code to publish, audit log, alerts, one-click restore (see SECURITY.md) |
