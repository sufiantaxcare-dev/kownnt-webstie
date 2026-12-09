# Security plan: the dynamic website

Part of the dynamic-site plan. Read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## 1. In plain words

Today the website is a folder of plain files. Nobody can change it without access to the code, so it is very hard to attack. Making it editable adds three new ways in: the editor login, the forms, and the link between the website and the API. This plan closes each one:

- **Editing** needs the existing staff login with two-step sign-in, plus a fresh authenticator code to publish. Every change is logged and can be undone in one click.
- **Content is data, not code.** Editors fill in fixed fields and approved formatting. Nobody can add scripts, so a stolen editor login still cannot turn the site against visitors.
- **Visitors never reach the API or the database.** They get cached pages from the CDN. Only the website server talks to the API, using a secret key.
- **Forms** have a spam guard, rate limits and size limits, store as little as possible, and delete it on a timetable.
- **Tax content** cannot be published without a named accountant's approval, enforced on the server.

---

## 2. What we are protecting

| What | Why it matters |
|---|---|
| Customer accounting data in the same database and API | By far the most valuable thing. The website work must not widen any path to it |
| Staff accounts (platform admins) | They reach customer data. Website editing must not weaken them |
| The website's honesty | A defaced page, a wrong price or a false tax claim damages trust in a finance product, and may break advertising and consumer rules |
| Visitors' browsers | Injected scripts could steal sign-in details on the way to app.kownt.ai |
| Form data (names, emails, messages) | Personal data under UK GDPR |
| Search ranking | Spam links or hidden pages injected into the site can get it penalised by Google |

---

## 3. Threats and controls

| Threat | Control | Where |
|---|---|---|
| Editor password stolen | Existing login with required 2FA for every platform role; new website roles get the same rule. Publishing, restoring, settings, redirects and legal pages need a fresh step-up code (`RequireStepUp`) | API auth, `admin-access.ts` |
| Editor goes rogue or makes a big mistake | Least-privilege roles (section 4). Every action in `AuditLog`. Email alert to SUPER_ADMINs on any publish of settings, legal pages, redirects, or more than 10 publishes in an hour. One-click restore | Content module, alerts service |
| Script injected through content (stored XSS) | No raw HTML anywhere. Blocks are typed fields. Rich text allows only listed nodes (paragraph, heading 2 to 4, lists, bold, italic, link, quote, table). Links must be relative paths, `https://`, or `mailto:`. React escapes all text. A strict Content Security Policy with per-request nonces blocks any script that slips through | Block schemas, `rich-text.tsx`, middleware |
| Malicious image upload | JPEG, PNG and WebP only (SVG banned: it can carry scripts). File type checked from the bytes, not the name. Max 10 MB and 8000 × 8000 pixels. Every image re-encoded to WebP with `sharp`, which strips hidden data and location tags. Random file names. Served from the CDN with `Content-Type` set and `nosniff` | Media service |
| Fake "page changed" messages to the website | Webhook signed with HMAC-SHA256 over the body and a timestamp. Rejected if older than 5 minutes or already seen. It can only refresh pages, never change them | `api/revalidate/route.ts` |
| Someone reading drafts | Drafts only through a preview token: signed, 30 minutes, one item, tied to the editor's session. Preview pages are `noindex` and never cached | Preview route, API |
| Scraping or overloading the API through the website | Public content endpoints need the site key, have their own rate limit, and return only published content. Visitors are served from the cache and never cause API calls | Public controller, throttler |
| Form spam and abuse | Cloudflare Turnstile on every form (checked on the server), a hidden honeypot field, rate limits per IP and per email, size limits on every field, links in messages counted and flagged | Website form route, API forms service |
| Email header injection through forms | Form values are never placed in email headers. Notifications are plain text, with the visitor's email only in the body and in `Reply-To` after strict validation | Forms service |
| Fetching attacker-chosen addresses (SSRF) | No "import image from a URL" feature. If one is added later, allow only `images.pexels.com` over HTTPS, with no redirects | Media service |
| Secrets leaking | Site key, webhook secret and Turnstile secret only in the host's environment settings, never in code or the browser. Rotated in Phase 8 and every 12 months. Separate values for preview and production | Deployment |
| Supply-chain attack (a bad npm package) | Exact versions in `package-lock.json`, `npm audit` in CI, updates reviewed weekly, the editor's rich-text library limited to the core packages we need | CI |
| Cache poisoning | Cache keys depend only on the path. Preview and draft mode bypass the cache entirely. Query strings are ignored for cached pages | Next.js config |
| Clickjacking | `frame-ancestors 'none'` (keeps today's `X-Frame-Options: DENY`) on the public site. Only the admin preview frame, from app.kownt.ai, may frame preview pages | Headers |
| Spam links or hidden pages added to the site | External links in content get `rel="nofollow"` unless on an allow list (GOV.UK, HMRC, Companies House). New pages cannot be published without a menu entry or an explicit "unlisted" tick. Audit alert on bulk link changes | Publish rules |
| Misleading claims | The banned-claims check and the accountant approval rule (BACKEND.md section 3.1). Testimonials need a permission record | Publish rules |

---

## 4. Roles and permissions

| Action | PLATFORM_VIEWER | CONTENT_EDITOR | CONTENT_REVIEWER | SUPER_ADMIN |
|---|---|---|---|---|
| View drafts, history, inbox | ✓ | ✓ | ✓ | ✓ |
| Edit drafts, upload images | | ✓ | ✓ | ✓ |
| Publish pages without tax content | | ✓ (step-up) | ✓ (step-up) | ✓ (step-up) |
| Approve tax content and tax facts | | | ✓ (step-up) | ✓ (step-up), only if also a named reviewer |
| Publish pages with tax content | | ✓ once approved | ✓ once approved | ✓ once approved |
| Menus | | ✓ | ✓ | ✓ |
| Site settings, banned claims, redirects | | | | ✓ (step-up) |
| Privacy policy and terms | | | | ✓ (step-up) |
| Give or remove website roles | | | | ✓ (step-up) |

Rules:

- A reviewer cannot approve their own edit. The approver must be a different person from the last editor.
- Website roles do **not** give any access to customer companies, firms, billing or other admin areas. They are checked separately from the existing platform roles.
- Staff who only edit the website should be given only website roles, not `PLATFORM_SUPPORT` or wider roles.

---

## 5. Security headers

Today's headers (`public/_headers`) move into the website's middleware and get stronger, because a server can now add a per-request nonce:

| Header | Value |
|---|---|
| Content-Security-Policy | `default-src 'self'; script-src 'self' 'nonce-{random}' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: {CDN}; frame-src https://challenges.cloudflare.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'; upgrade-insecure-requests` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` (as today) |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=()` |
| Cross-Origin-Opener-Policy | `same-origin` |

Start the CSP in report-only mode for a week to catch anything missed, then enforce it.

---

## 6. Privacy law (UK GDPR and PECR)

This section lists what has to be in place. It is not legal advice. The wording of the privacy policy changes needs the owner's (or an adviser's) approval.

### 6.1 Forms

- **Lawful basis**: contact and demo requests use legitimate interests (replying to someone who asked). The form says what happens to the data and links to the privacy policy.
- **Collect only what is needed**: name, email, optional company and message. Phone number optional.
- **Retention**: 12 months, then deleted automatically (DATABASE.md section 5).
- **Rights**: form data is included in the app's GDPR tools for access, export and erasure requests.

### 6.2 Newsletter

- Marketing emails to individuals need their consent under PECR. Business addresses of sole traders count as individuals.
- The form has an unticked choice or a clear "Sign up" button with wording that says what they will get and how often. That wording and its version are saved with the consent record.
- **Double opt-in** through Brevo: nothing is sent until they confirm. This proves the address belongs to them.
- Every email has a one-click unsubscribe. Unsubscribes are synced back from Brevo.

### 6.3 Cookies and analytics

- The site sets no non-essential cookies today. Keep it that way where possible.
- Preview mode sets a cookie only for logged-in editors (essential for the service they asked for).
- Turnstile is used for security, which counts as strictly necessary.
- If visitor analytics are added, prefer a cookieless, privacy-first tool, so no consent banner is needed. If a cookie-based tool is ever used, a consent banner must come first. Check the ICO's current cookie guidance at that time, as the rules for analytics have been changing.

### 6.4 Suppliers

The privacy policy and the records of processing must list any new supplier that handles personal data, with a data processing agreement and the basis for any transfer outside the UK:

| Supplier | Data | Status |
|---|---|---|
| Brevo | Newsletter contacts, form notification emails | Already a supplier for app email; add the newsletter purpose |
| Cloudflare (Turnstile) | Visitor IP and browser signals during the spam check | New |
| Vercel or Netlify | Visitor IP in request logs | New for kownt.ai (Vercel already hosts app.kownt.ai) |
| PostgreSQL host (Supabase today), S3 provider | Form data, consent records, images | Existing |

---

## 7. Monitoring and alerts

- Website and form errors go to the existing Admin → Errors monitoring.
- Alerts by email to SUPER_ADMINs for:
  - publishing of settings, legal pages, redirects, or role changes
  - more than 10 publishes, or 3 failed step-up codes, by one person in an hour
  - webhook failures to the website for more than 15 minutes (pages not refreshing)
  - form spam over a set level (Turnstile failures per hour)
- A daily check that the live site's home page, prices and menu match the published content.

---

## 8. If something goes wrong

**Website defaced or wrong content published**

1. Restore the previous version of the page (one click, step-up code). It is live within seconds.
2. If the editor's account is suspect: revoke their sessions in Admin → Sessions, remove their website role, reset their password and 2FA.
3. Check the audit log for everything that account did, and restore each item.
4. Rotate the site key and webhook secret if there is any chance they leaked.
5. Record what happened. If personal data was involved, decide within 72 hours whether the ICO must be told.

**API down**

Visitors keep seeing cached pages. Publishing waits. Forms show "Please email info@kownt.ai" instead of failing silently.

---

## 9. Security tests before go-live (Phase 8)

- [ ] Try to save a block with a `<script>`, a `javascript:` link, an `onerror` attribute and an SVG image: all rejected.
- [ ] Try to publish without a step-up code, and as a viewer: refused.
- [ ] Try to approve your own tax edit: refused. Edit after approval: approval removed.
- [ ] Send the revalidate route a bad signature, an old timestamp and a replayed message: all refused.
- [ ] Call the public endpoints without the site key, and ask for a draft without a token: refused, nothing leaked.
- [ ] Submit forms with no Turnstile token, oversized fields, header-injection strings and 100 requests a minute: refused or rate-limited.
- [ ] Upload a renamed PHP file, an oversized image, and an image with GPS data: rejected, or stored with the data stripped.
- [ ] Check the CSP blocks an injected inline script in a test build.
- [ ] Confirm form data is found and erased by the GDPR tools.
- [ ] Restore drill (DATABASE.md section 7).
- [ ] External penetration test of the editor and forms, if the budget allows.
