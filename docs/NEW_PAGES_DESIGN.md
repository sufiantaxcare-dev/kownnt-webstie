# Three new pages: UI/UX design (17 Dec 2026)

Pages:
1. **Sole trader tax calculator** at /tools/tax-calculator
2. **Payments on account explained** at /blog/payments-on-account
3. **Security** at /security

Why these three first: the Self Assessment deadline is 31 January 2027. People search for "how much tax will I pay" and "payments on account" in January. A Security page answers the main worry about an AI bookkeeper.

All three are built as **drafts**, as the other new pages were. They go live only after you approve them, and an accountant checks the tax figures and wording.

They reuse the look and parts that are already approved (PAGES_REDESIGN_PLAN_V2.md). Only the pieces marked **New** below are new designs.

---

## 1. Research: what we learned

### Tax calculators
Read on 17 Dec: GOV.UK's estimator, Tide, QuickBooks UK and The Accountancy Partnership.

| What they do | Who | Use it? |
|---|---|---|
| The tool sits **at the top**, not under marketing blocks | Accountancy Partnership (Tide hides it mid-page; GOV.UK sends you to another site) | **Yes.** Same as our MTD checker: the tool is in the hero |
| Tax year chosen first, with the current year as the default | Tide, Accountancy Partnership | **Yes**, but default to **2025 to 2026**, the year being filed by 31 January |
| Result shown as **steps from turnover to take-home** | Accountancy Partnership | **Yes**: the clearest result seen |
| **Payments on account shown as dated rows** | Accountancy Partnership | **Yes**: it's the part that surprises people |
| Assumptions listed right next to the tool | GOV.UK | **Yes**, beside the answer, not in the footer |
| Scotland mentioned in small print only | QuickBooks | **No.** We ask where you live, because Scottish rates differ |
| Needs a "Calculate" button, even though it's sold as "live" | Tide | **No.** Our answer updates as you type, like the MTD checker |
| Old tax year still showing (2023/24) | QuickBooks | **No.** Rates live in one data file with a "checked by" date |
| Sales form or "90% off" banner beside the tool | QuickBooks, Accountancy Partnership | **No.** One calm "Next steps" band after the tool |

NN/g's calculator research adds three points:
- The tool must show at once and not load late.
- Defaults must not mislead: start empty, not at a made-up income.
- Each field gets one short line of help, not a paragraph.

### Security pages
Read: Monzo and Stripe. FreeAgent and Starling blocked automated reading.

Guides read: Genesys Growth (trust-centre parts), SaaSFrame (security page gallery), DesignRevision (fintech pages).

| Pattern | Use it? |
|---|---|
| Name each protection in plain words, with one line on why it matters (Stripe) | **Yes** |
| **"We will never…"** statements, for example never asking for your password (Monzo) | **Yes**, only ones we can promise |
| Explain protections through situations people recognise, such as a fake email (Monzo) | **Yes**, in "Your part" |
| Each certificate links to proof (Stripe) | **We have no certificates.** We show none and invent none: no "bank-grade", no badges |
| A clear way to report a security problem (Stripe; missing on Monzo) | **Yes**: needs an email address from you |
| Calm layout, lots of white space, no alarm colours (SaaSFrame examples) | **Yes** |
| Long technical detail (TLS versions, SAML) | **No.** This is for small business owners. Keep it short and link to the privacy policy |

### Articles
- The article template already follows the right habits: an "In short" box, key dates, contents, sources and a reviewer line.
- For the new article, the research adds one thing: tax guides that **work out your own figure in the page** (Accountancy Partnership's payment rows, Which?'s worked examples) are more useful than text alone.

### Design rules used (ui-ux-pro-max)
- Every field has a visible label; no placeholder-only fields.
- Number fields use `inputmode="decimal"` and accept commas.
- Money is shown as £12,570, never 12570.
- The answer is one `role="status"` message ("About £4,210 to set aside"), not every number read out to screen readers.
- The layout reserves space for the answer, so nothing jumps when it appears.
- Reading width is 65–75 characters.
- Colour never carries meaning alone: every bar segment has a text label.

---

## 2. Sole trader tax calculator (/tools/tax-calculator)

Template: the MTD checker's tool page (`MtdToolPage`), already approved. **New:** the calculator and its answer panel.

### Desktop (1440px)

```
┌ Header ──────────────────────────────────────────────────────────────────────┐
│ Home › Sole trader tax calculator                                            │
│ FREE TOOL                                                                    │
│ How much tax will I pay                  Enter your turnover and expenses to │
│ as a sole trader?                        see your Income Tax and National    │
│                                          Insurance, and when it's due.       │
│                                          ✓ Free  ✓ No sign-up  ✓ Updates as  │
│                                                                   you type   │
│ ┌ Work out your tax ────────────────────┐ ┌ ③ Your estimate ───────────────┐ │
│ │ ① Tax year                            │ │  Set aside about               │ │
│ │ [2025 to 2026 ✓][2026 to 2027]        │ │  £4,210        (£351 a month)  │ │
│ │  Filing by 31 January 2027? Use       │ │  ████████████░░░░ bar:         │ │
│ │  2025 to 2026.                        │ │  You keep £25,790 · Income Tax │ │
│ │ ② Where do you live?                  │ │  £2,486 · NI £1,724            │ │
│ │ [England, Wales or NI ✓][Scotland]    │ │ ─────────────────────────────  │ │
│ │ ③ Your business                       │ │  Turnover            £38,000   │ │
│ │  Turnover (money in)       [£      ]  │ │  − Expenses          £8,000    │ │
│ │  Allowable expenses        [£      ]  │ │  = Profit            £30,000   │ │
│ │  ☐ Use the £1,000 trading allowance   │ │  − Tax-free allowance £12,570  │ │
│ │    instead of expenses                │ │  Income Tax 20%      £3,486    │ │
│ │ ④ Other income (optional) ▸           │ │  Class 4 NI 6%       £1,046    │ │
│ │  Wages or pension         [£      ]   │ │  Total                £4,532   │ │
│ │                                       │ │ ─────────────────────────────  │ │
│ │                                       │ │  When you pay                  │ │
│ │                                       │ │  31 Jan 2027  £4,532 + £2,266  │ │
│ │                                       │ │  31 Jul 2027  £2,266           │ │
│ │                                       │ │  What are payments on account? │ │
│ └───────────────────────────────────────┘ └────────────────────────────────┘ │
│  An estimate, not advice. Assumes …  (see "How it's worked out" below)       │
└──────────────────────────────────────────────────────────────────────────────┘
  What to do next (3 cards) → How it's worked out (basis + rates table)
  → Related guides → FAQ → Close
```
(Figures in this sketch are placeholders. The real ones come from the rates file and the tests.)

### Phone (390px)
- The steps come first, then the answer card underneath.
- **New: a slim bar pinned to the bottom of the screen** ("Set aside about £4,210 · See breakdown ↓"). It appears once there is an answer, and tapping it scrolls to the answer. Without it, people on a phone type their figures and never see the result, the problem NN/g found.
- Choice buttons wrap to two lines. Money fields are full width. Tap targets are at least 44px.

### How it behaves
- **States:**
  - Empty: the answer card says "Enter your turnover to see your estimate". The layout is already the right size.
  - Typing: the answer updates on every change. No button and no spinner.
  - Expenses higher than turnover: shows "That's a loss. No Income Tax or Class 4 NI on this business this year" and a link to a guide on losses, if we have one later.
  - Very high income: the tax-free allowance goes down by £1 for every £2 over £100,000, and the steps say so.
- **Trading allowance:** if £1,000 is better than the expenses entered, a quiet hint appears: "Using the £1,000 trading allowance would save you £X." It never switches on by itself.
- **Other income:** this is folded away. When used, it moves your profit into the right tax band. The estimate shows only the **extra** tax on your business, assuming your employer took the right tax through PAYE. This keeps the result honest without asking for your payslip.
- **Payments on account rows:**
  - Shown only if the total is over £1,000. The 80% PAYE rule gets one plain sentence.
  - Rows show the real dates for the chosen year.
  - Links to the new article.
- **The bar** shows "You keep / Income Tax / NI" in three colours, each with its label and amount written out. Screen readers get the same as a sentence.
- **Wording:**
  - Always "estimate".
  - "Not included: student loan, Child Benefit charge, pension payments, losses from earlier years, savings and dividends, Class 2 NI (now voluntary)."
  - This list sits in the answer card as a small fold-out, "What this doesn't include", and again in "How it's worked out".

### Where the numbers live
- One file, `src/content/tax-rates.ts`, has a block per tax year (2025 to 2026 and 2026 to 2027) for the UK and Scotland.
- Each block holds the allowances, bands and NI rates, the GOV.UK source link, and `checkedBy: null` until the accountant signs it off.
- The page can't leave draft while `checkedBy` is null, the same rule articles use.
- The maths is one plain function, `estimateTax(input, rates)`, tested on its own.

### Tests first
1. Maths, written before the function:
   - worked examples at £0, £1,000, £12,570, £30,000, £50,270, £60,000, £100,000, £125,140 and £150,000 for both regions;
   - the trading allowance;
   - a loss;
   - other income moving the band;
   - payments-on-account dates and the £1,000 rule.

   **The accountant gives or checks the expected figures.**
2. Page: draft notice shown, noindex while draft, the tool is in the first screen at 1440 and 390, labels are present, the answer updates without a button, the status message is announced, the pinned bar appears on a phone only, no sideways scroll.

---

## 3. Payments on account explained (/blog/payments-on-account)

Template: the article page (`ArticlePage`), already approved: In short, key dates, contents, sections, worked example, app card, Try the tool card, FAQ, sources and the reviewer line.

**New:** a small in-article calculator, and a "first year" picture.

### Layout
```
Cover photo · Title "Payments on account: what they are and how much you'll pay"
Byline: written by … · Checked by (accountant, date)  ← required to publish
┌ In short ───────────────────────────────┐   Contents (sticky on desktop)
│ • Two advance payments towards next     │   1 What they are
│   year's bill, each half of last year's │   2 Who has to make them
│ • Due 31 January and 31 July            │   3 How much you pay
│ • Not if last bill under £1,000, or 80% │   4 Your first year: why January
│   was taken through PAYE                │     is a big bill
│ • You can ask HMRC to reduce them       │   5 Paying too much or too little
└─────────────────────────────────────────┘   6 If you can't pay
Key dates (2026 to 2027 payments): 31 Jan 2027 · 31 Jul 2027 · 31 Jan 2028
§1 … §3 → ┌ NEW: Work out your payments on account ──────────────┐
          │ Last year's Self Assessment bill (tax + Class 4 NI)  │
          │ [£        ]                                          │
          │ How much of your tax was taken through PAYE?         │
          │ (•) Less than 80%  ( ) 80% or more                   │
          │ → "You'll pay £1,250 on 31 Jan 2027 and £1,250 on    │
          │    31 Jul 2027." / "You don't need to make payments  │
          │    on account."                                      │
          └──────────────────────────────────────────────────────┘
§4 → NEW: "Your first January" picture:
     ┌ 31 Jan ──────────────────────┐┌ 31 Jul ────────┐
     │ ███████ last year's tax 100% ││ ███ 2nd payment│
     │ ███ 1st payment on account   ││     50%        │
     │     50%   = 150% in one day  ││                │
     └──────────────────────────────┘└────────────────┘
     (labels written out, figures from the worked example)
§5 … Worked example box · "Try the tax calculator" card · app card
FAQ · Sources (GOV.UK only) · Related
```

### Content rules
- Every date and rule links to GOV.UK.
- The interest rate on late payment is **not typed in**, because it changes. Link to GOV.UK's current rate.
- Reducing payments (form SA303) carries a plain warning: if you reduce them too far, HMRC charges interest on the difference.
- How kownt.ai helps:
  - Truthfully: it keeps your books up to date, so you can see your profit before January.
  - Not "kownt.ai files your return" or "pays HMRC".

### Tests first
- The mini calculator's maths: half each, nothing under £1,000, nothing at 80% PAYE, rounding to pence.
- The article stays draft while `reviewer` is null.
- The picture has a text version.
- The "Try the tool" card shows only once the calculator page is live (existing rule).

---

## 4. Security (/security)

Template: company page parts (PageHero, ProofStrip, Section, FaqExplorer, Close). **New:** the "at a glance" tiles and the "never" list.

**Every fact comes from the approved privacy policy (section "Security", "Bank data", "Service providers") or from what the app visibly does.** No new claims.

### Layout
```
Hero: "How we keep your books safe."
      Lede: "Your accounts hold your most private numbers. Here is exactly how we
      protect them, in plain English."  Art: real app screen of the audit trail
      (labelled Sample) with two chips: "Two-step sign-in on" · "Bank: read-only"
At a glance (6 tiles, 3×2 desktop, 1 column phone)
  🔒 Encrypted        In transit and at rest. Bank and email keys encrypted again.
  🇬🇧 Stored in London Your records and receipts are held in London (Supabase).
  🏦 Read-only bank   FCA-authorised Open Banking providers. We can never make a payment.
  🔑 Two-step sign-in Turn it on in Settings; we sign you out when you're away.
  📜 Audit trail      Every change recorded in a tamper-evident log you can read.
  🤖 Not used to train AI  Our AI provider, Anthropic, doesn't train on your data.
  (each tile: one line on why it matters + "Read more" → the privacy policy section)
What we will never do (Monzo pattern, short list, owner confirms each)
  • Ask for your password or sign-in code by email, phone or chat
  • Move money from your bank account
  • Use your data to train AI
  • Sell your data   ← only if you confirm
Your part (4 cards with icons): turn on two-step sign-in · use a password
  manager · how to tell an email is really from us (sender address) · sign out
  on shared computers
Who looks after your data: provider table (from the privacy policy, unchanged)
  → "Full list in our privacy policy"
Your data, your rights: copy · delete · how long we keep it (from privacy policy)
Report a security problem: email address + what to include + we reply within
  X working days (you choose) · /.well-known/security.txt
FAQ (5): Is my bank login shared with you? (No: you sign in at your bank.) ·
  Can kownt.ai staff see my books? · Where is my data? · What if you're hacked? ·
  Can I delete everything?
Close: Start free trial
```

### Deliberately left out
- No certificate badges (we have none), and no "bank-grade" or "military-grade".
- **No "backed up nightly".** In November the live database plan had no automatic backups (see the scaling notes). We add it only once backups are really in place.
- No numbers like uptime, because we don't publish them.

### Phone
- Tiles go to one column, with the icon on the left and the text on the right.
- The provider table becomes stacked cards (the legal pages already do this).

### Tests first
- Each of the 6 tiles has matching wording in the privacy policy file (a test reads both, so the two can't drift apart).
- No banned words: bank-grade, military-grade, nightly backup, SOC, ISO.
- `security.txt` is served with a contact address and an expiry date.
- Draft and noindex until approved; no sideways scroll at 390.

---

## 5. Shared checks for all three
- Keyboard: every control reachable, with a visible focus ring.
- With "reduce motion" on, reveals and counters are off.
- Screenshots at 1440 and 390 are compared before and after.
- Lighthouse accessibility score of 100. No layout shift when the answer appears.
- The drafts appear in the menu only as drafts. Live pages never link to them (existing rule).

## 6. Decisions (answered 17 Dec)

- Tax years: 2025 to 2026 and 2026 to 2027.
- Scotland: **included**.
- Security reports: **info@kownt.ai**.
- "We never sell your data": **yes**, on the never list.
- Accountant: **to be named later**; pages stay drafts until then.

### The questions as asked
1. **Tax years in the calculator:** 2025 to 2026 (for this January's return) and 2026 to 2027. OK?
2. **Scotland:** include Scottish rates? (Recommended. It's a choice button, and the accountant checks the bands.)
3. **Security contact:** which email takes security reports (for example security@kownt.ai, or info@kownt.ai), and how fast do we promise to reply?
4. **"We never sell your data":** can we promise this? It's not in the privacy policy word for word.
5. **Accountant:** who checks the calculator figures and the article, so their name goes in "Checked by"?

## Sources
- [GOV.UK: estimate your Self Assessment tax bill](https://www.gov.uk/self-employed-tax-calculator)
- [Tide: self-employed tax calculator](https://www.tide.co/self-employed-tax-calculator/)
- [QuickBooks UK: income tax calculator](https://quickbooks.intuit.com/uk/self-employed/income-tax-calculator)
- [The Accountancy Partnership: self-employed tax calculator](https://www.theaccountancy.co.uk/calculators/self-employed-tax-calculator)
- [NN/g: recommendations calculator](https://www.nngroup.com/articles/recommendations-calculator/)
- [GOV.UK: payments on account](https://www.gov.uk/understand-self-assessment-bill/payments-on-account)
- [Monzo: security](https://monzo.com/security)
- [Stripe: security](https://docs.stripe.com/security)
- [Genesys Growth: trust centre components](https://genesysgrowth.com/blog/components-trust-center-pages)
- [SaaSFrame: security page examples](https://www.saasframe.io/categories/security-page)
- [DesignRevision: fintech SaaS landing pages](https://designrevision.com/blog/fintech-saas-landing-pages.md)

## 7. Build notes (17 Dec)

All three pages are built as drafts (noindex, not linked from live pages), tests first.

| Page | Files | Tests |
|---|---|---|
| /tools/tax-calculator | `src/lib/tax-estimate.ts` (rates and sums), `src/components/v2/content/tax-calculator.tsx`, `src/app/(v2)/tools/tax-calculator/page.tsx` | `tax-estimate.test.mjs` 15, `tax-calculator.test.mjs` 10 |
| /blog/payments-on-account | `src/content/articles/payments-on-account.tsx`, `src/components/v2/content/payments-on-account.tsx` | `payments-on-account.test.mjs` 9 |
| /security | `src/app/(v2)/security/page.tsx`, `public/.well-known/security.txt` | `security-page.test.mjs` 10 (the older `security.test.mjs` is the home page's cards) |

- The tax rates live in `src/lib/tax-estimate.ts`, not `content/tax-rates.ts`: the tests load the file directly, so it can't import other files. Each year lists its GOV.UK sources and has `checkedBy: null` until the accountant signs it off.
- Styles for all three are in `src/app/(v2)/new-pages.css` (tx-*, poa-*, sc-*).
- The Security page has 5 glance tiles, not 6: two-step sign-in and the audit trail are shown by the live trust cards just below them.
- No reply time is promised for security reports yet. `security.txt` expires 16 Dec 2027 and must be renewed before then.

### Before these go live
- Accountant checks the calculator figures and the article, and their name goes in "Checked by". Edge cases to settle: a bill of exactly £1,000, and "80% or more" versus "more than 80%" taken at source.
- Owner confirms each line of "What we will never do" on the Security page.
