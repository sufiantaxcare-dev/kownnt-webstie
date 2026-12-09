# Database plan: website content

Part of the dynamic-site plan. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## 1. In plain words

- The database is **PostgreSQL**. Website content goes into the **same PostgreSQL database** the app already uses, but in its **own section** (a PostgreSQL schema called `cms`). Website tables never mix with customers' accounting tables.
- Only the API talks to the database. The website never connects to it.
- Every save keeps the old version, so anything can be restored.
- Personal data from forms is kept to the minimum and deleted on a timetable.
- The content is small: a few hundred pages and articles and a few thousand images at most, well under 1 GB including history. Images themselves live in S3 storage, not the database.
- **Before any content goes in, the database must be on a plan with automatic backups** (see section 7).

---

## 2. PostgreSQL

### 2.1 Version and features used

- **PostgreSQL 16 or later.** Use the same server and version as the app, so there is one database to run, patch and back up.
- Only standard PostgreSQL features, so the plan works with any PostgreSQL host:

| Feature | Used for |
|---|---|
| Schemas | The separate `cms` section for website tables |
| `jsonb` | Page blocks, article rich text, SEO fields, menus, settings |
| `text[]` arrays | Cache tags on pages |
| `uuid` with `gen_random_uuid()` (built in) | Primary keys, as in the app's other tables |
| `timestamptz` | Every date, stored in UTC and shown in UK time |
| Partial and unique indexes | Fast lookups (section 4) |
| Full-text search (`tsvector`, GIN index) | Searching pages and articles in the editor |
| Transactions | Publishing and the publish outbox are saved together, or not at all |

- No extensions beyond what ships with PostgreSQL are needed.
- Access is through Prisma (the app's existing database library), which supports all of the above.

### 2.2 What the PostgreSQL host must provide

The app's database is hosted on Supabase today, which is a managed PostgreSQL service. Any managed PostgreSQL host can be used (Supabase, Railway PostgreSQL, Neon, AWS RDS, Azure Database for PostgreSQL, or a self-managed server), as long as it provides:

| Requirement | Why |
|---|---|
| Automatic daily backups, kept at least 7 days | Recovery from mistakes or failure |
| Point-in-time recovery (recommended) | Restore to the minute before a mistake |
| Encryption at rest and TLS connections | Customer and personal data protection |
| UK or EU region | Keeps personal data in the UK/EU, simplest under UK GDPR |
| No pausing when quiet | The site and app must always reach it (the Supabase free plan pauses after a quiet week) |
| Connection pooling | The API opens many short connections |
| Monitoring and alerts (storage, connections, slow queries) | Spot problems early |

If a self-managed PostgreSQL server is chosen instead of a managed service, these become our job: backups and testing them, security patches, failover, disk monitoring and TLS certificates.

### 2.3 Where the tables live

- Defined in the API's existing Prisma schema (`TaxCare AI/apps/api/prisma/schema.prisma`) using Prisma's multi-schema support, with every model marked `@@schema("cms")`.
- Created through the normal migration process (`prisma/migrations`), the same way as every other table.
- Table names start with `cms_` as well, so they are obvious in any tool.
- They link to existing tables only where needed: `User` (who edited or approved) and `AuditLog` (history of actions). No `cms` table links to companies, transactions or any customer data.

---

## 3. Tables

### 3.1 Pages

**`cms_page`**: one row per page address.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| path | text, unique | `/`, `/accountants`, `/compare/xero`. Lowercase, no trailing slash |
| template | text | `home`, `audience`, `feature`, `compare`, `tool`, `company`, `legal`, `blank` |
| status | enum | `DRAFT`, `SCHEDULED`, `PUBLISHED`, `ARCHIVED` |
| liveVersionId | uuid, null | The version visitors see |
| draftVersionId | uuid | The version being edited |
| containsTax | boolean | Turns on the accountant approval rule |
| tags | text[] | Cache tags this page depends on (`prices`, `menus`, `tax:mtd-threshold`) |
| publishAt | timestamptz, null | For scheduled publishing (UTC) |
| createdById, updatedById | uuid → User | |
| createdAt, updatedAt, publishedAt | timestamptz | |

**`cms_page_version`**: every save.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| pageId | uuid → cms_page | |
| number | int | 1, 2, 3… unique per page |
| blocks | jsonb | Ordered list of blocks, each `{ id, type, props }`, checked against the block schemas before saving |
| seo | jsonb | Title, description, share image id, noindex, canonical |
| title | text | For lists and the menu |
| contentHash | text | SHA-256 of blocks + seo; approvals are tied to it |
| note | text, null | "Updated FAQ", optional |
| createdById | uuid → User | |
| createdAt | timestamptz | |

Why blocks are stored as JSON: the page is always loaded and saved as a whole, the shape is checked by zod on every save, and PostgreSQL `jsonb` handles it well. Splitting every block into its own table would add joins without any benefit.

### 3.2 Blog

**`cms_article`** and **`cms_article_version`**: the same pattern as pages.

- `cms_article`: id, slug (unique), topic, status, featured, authorId, liveVersionId, draftVersionId, publishAt, publishedAt, updatedAt.
- `cms_article_version`: title, description, `body` (rich text as jsonb, allowed nodes only), inShort (jsonb), keyDates (jsonb), faq (jsonb), sources (jsonb: label + URL), coverMediaId, coverAlt, readMinutes, contentHash, createdById, createdAt.

**`cms_person`**: public profiles of authors and reviewers.

| Column | Notes |
|---|---|
| id, name, role, qualification (e.g. "FCCA"), shortBio, photoMediaId | Shown on articles |
| userId (→ User, null) | Links a reviewer to their staff login, so only they can approve |

**`cms_review`**: accountant sign-off.

| Column | Notes |
|---|---|
| id, itemType (`PAGE`, `ARTICLE`, `TAX_FACT`), itemId, versionId | What was reviewed |
| contentHash | Must equal the version's hash at publish time, so any later edit needs a new review |
| reviewerId (→ User), status (`REQUESTED`, `APPROVED`, `CHANGES_REQUESTED`), comment | |
| requestedById, requestedAt, decidedAt | |

### 3.3 Tax facts

**`cms_tax_fact`** and **`cms_tax_fact_version`**

| Column | Example |
|---|---|
| key (unique) | `mtd_itsa.threshold.2026` |
| label | "Making Tax Digital for Income Tax: income threshold from April 2026" |
| valueType, value | `money`, `{ "pence": 5000000 }` |
| appliesFrom, appliesTo | 2026-04-06, null |
| sourceUrl | A GOV.UK page |
| approvedById, approvedAt, contentHash | From `cms_review` |
| status | `DRAFT`, `APPROVED`, `RETIRED` |

Pages and tools read only approved facts. A fact with a later `appliesFrom` can be prepared and approved in advance, and switches over by itself on the date.

### 3.4 Site structure and settings

| Table | Contents |
|---|---|
| `cms_menu` | key (`main`, `footer`), items (jsonb: groups, links to page ids or URLs, photos), version, updatedById, updatedAt. Old versions kept in `cms_menu_version` |
| `cms_setting` | key, value (jsonb), updatedById, updatedAt. Contact email, social links, app store links, newsletter wording, banned claims list. Changes kept in `AuditLog` with old and new values |
| `cms_redirect` | id, fromPath (unique), toPath, permanent (boolean), source (`MANUAL`, `AUTO`), hits, lastHitAt, createdById, createdAt |

Prices are **not** stored here. They are read from the existing `Plan` table and billing settings, so the site and the app can never disagree.

### 3.5 Images

**`cms_media`**

| Column | Notes |
|---|---|
| id, storageKey | Path in the S3 bucket under `site-media/` |
| originalName, mime, bytes, width, height, sha256 | `sha256` stops the same image being uploaded twice |
| alt, decorative | Alt text is required unless decorative |
| credit, licence, sourceUrl | For example "Pexels, free licence" with the photo page link |
| variants | jsonb: the resized WebP files (e.g. 160, 480, 960, 1600 wide) |
| uploadedById, createdAt, deletedAt | Soft delete; files removed after 30 days |

**`cms_media_usage`**: mediaId, itemType, itemId. Kept up to date on each save, so the media screen can show where an image is used and block deleting it while in use.

### 3.6 Forms and newsletter

**`cms_form_submission`**: contact and demo requests.

| Column | Notes |
|---|---|
| id, form (`CONTACT`, `DEMO`) | |
| name, email, company, phone (optional), message | Only what the form asks for |
| sourcePath | Which page it came from |
| ipHash | SHA-256 of the IP with a secret salt, for abuse checks only; the raw IP is never stored |
| status (`NEW`, `HANDLED`, `SPAM`), handledById, handledAt | |
| createdAt, deleteAfter | `deleteAfter` = created + 12 months |

**`cms_newsletter_consent`**: the proof of consent the law expects (see SECURITY.md).

| Column | Notes |
|---|---|
| id, email | |
| status | `PENDING`, `CONFIRMED`, `UNSUBSCRIBED` |
| consentText, consentVersion | The exact wording shown beside the form when they signed up |
| sourcePath, ipHash | |
| createdAt, confirmedAt, unsubscribedAt | |
| brevoContactId | The contact in Brevo |

The mailing list itself lives in Brevo. This table only holds the consent record.

### 3.7 Publishing outbox

**`cms_publish_event`**: tags to refresh on the website, status (`PENDING`, `SENT`, `FAILED`), attempts, lastError, createdAt. Written in the same database transaction as the publish, then sent by a job that retries. A publish can never be lost because the website was briefly unreachable.

---

## 4. Indexes

- `cms_page(path)` unique; `cms_page(status)`; `cms_page(publishAt)` where status = `SCHEDULED`.
- `cms_page_version(pageId, number)` unique.
- `cms_article(slug)` unique; `cms_article(status, publishedAt desc)`.
- `cms_redirect(fromPath)` unique.
- `cms_media(sha256)` unique; `cms_media_usage(mediaId)`.
- `cms_form_submission(status, createdAt)`; `cms_form_submission(deleteAfter)`.
- `cms_newsletter_consent(email)`.
- `cms_publish_event(status, createdAt)`.

---

## 5. Keeping data only as long as needed

A daily job (the same pattern as the app's existing retention jobs):

| Data | Kept for | Then |
|---|---|---|
| Contact and demo requests | 12 months | Deleted |
| Spam submissions | 30 days | Deleted |
| Newsletter consent records | While subscribed, plus 2 years after unsubscribing (proof of consent and of the opt-out) | Email removed, record anonymised |
| Page and article versions | Kept | Old drafts (never published) older than 2 years can be pruned |
| Privacy policy and terms versions | Kept permanently | |
| Deleted images | 30 days | File and row removed |

Form data is included in the app's existing GDPR tools (Admin → GDPR), so a person's contact requests and consent record can be found, exported or erased with the rest of their data.

---

## 6. Moving today's content in

The import script (BACKEND.md section 4.3) creates:

- version 1 of every page that exists today, with its current status (live or draft)
- every article in `content/blog.ts`, with its body converted from the `.tsx` files to rich-text JSON (checked by hand afterwards)
- menus from `content/pages.ts`
- settings from `content/site.ts`
- tax facts for every figure currently typed into pages, articles and tools, marked `DRAFT` so an accountant approves each one
- every image in `public/images` as a media row, with its current alt text

It is safe to run more than once: it matches by path, slug and image hash, and skips anything already imported.

---

## 7. Backups and recovery

The app's notes say its PostgreSQL database is on Supabase's Free plan with no automatic backups. That must change before website content (or more customer data) depends on it.

1. **Host backups**: the PostgreSQL host must take daily backups kept at least 7 days, and should offer point-in-time recovery (section 2.2). On Supabase this means the Pro plan, which also stops pausing after a quiet week ([Supabase pricing](https://supabase.com/pricing), [pausing](https://supabase.com/docs/guides/platform/pausing-projects)). Other managed PostgreSQL hosts include backups in their paid plans.
2. **Our own copy**: keep the existing backup script running nightly (`pg_dump` in custom format), stored outside the PostgreSQL host, so a problem with the host cannot take the backups with it.
3. **Website snapshot**: every successful website build saves the published content as `snapshot.json`, so the site can be rebuilt even if the database is down.
4. **Restore drill** in Phase 8: restore a backup into a test database and rebuild the site from it. Write down the steps and the time taken.
5. **One-item undo** needs no backup: restoring a version does it.

---

## 8. Database access

- The API keeps its single database login. The website has no database access at all.
- The `cms` schema has no foreign keys into customer tables, so a mistake in content code cannot touch accounting data through relations.
- Connections use TLS (`sslmode=require` or stricter).
- No other tool or service reads these tables directly. If the host offers its own automatic data API (Supabase does), it is not used for the `cms` schema: either the schema is left out of that API, or row-level security is switched on for every `cms` table with no public policies, so nothing is readable through it.
