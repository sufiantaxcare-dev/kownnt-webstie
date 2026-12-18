/*
 * The blog: every article, written or planned, with what the blog home and
 * the article pages need. An article's full text lives in content/articles/.
 *
 * Tax content rule: nothing goes live until a qualified accountant at Tax
 * Care Accountants has checked it against GOV.UK. Until then `reviewer` is
 * null and the article stays a draft.
 */
import type { PageStatus } from './pages';
import { SHOW_DRAFTS } from './pages';

export const TOPICS = ['Self Assessment', 'Making Tax Digital', 'VAT', 'Limited companies', 'Landlords'] as const;
export type Topic = (typeof TOPICS)[number];

export type Person = { name: string; role: string };

export type ArticleMeta = {
  slug: string;
  title: string;
  /** Meta description and card text, under 155 characters. */
  description: string;
  topic: Topic;
  status: PageStatus;
  readMinutes: number;
  published?: string;
  updated?: string;
  featured?: boolean;
  /** 1200x675 webp cover photo (Pexels, free licence) in public/images/blog/. */
  cover?: string;
  coverAlt?: string;
};

export const ARTICLES: ArticleMeta[] = [
  {
    slug: 'self-assessment-deadline',
    cover: '/images/blog/self-assessment-deadline.webp',
    coverAlt: 'A sticky note saying "Tax deadline" on a calendar',
    title: 'Self Assessment deadline: what to do before 31 January',
    description: 'The 31 January 2027 deadline for your 2025 to 2026 tax return: what to file, what to pay, the penalties and a checklist for the next few weeks.',
    topic: 'Self Assessment',
    status: 'draft',
    readMinutes: 7,
    published: '2026-12-08',
    updated: '2026-12-08',
    featured: true,
  },
  {
    slug: 'payments-on-account',
    cover: '/images/blog/payments-on-account.webp',
    coverAlt: 'A business owner working out figures with a calculator at his desk',
    title: 'Payments on account explained',
    description: 'Why your January tax bill can be bigger than you expect, how payments on account work, and how to work out yours.',
    topic: 'Self Assessment',
    status: 'draft',
    readMinutes: 6,
    published: '2026-12-17',
    updated: '2026-12-17',
  },
  {
    slug: 'sole-trader-expenses',
    cover: '/images/blog/sole-trader-expenses.webp',
    coverAlt: 'A business owner sorting paper receipts beside a laptop',
    title: 'What expenses can a sole trader claim?',
    description: 'The allowable business expenses that cut your tax bill, with the ones people most often miss.',
    topic: 'Self Assessment',
    status: 'planned',
    readMinutes: 8,
  },
  {
    slug: 'making-tax-digital-income-tax',
    cover: '/images/blog/making-tax-digital-income-tax.webp',
    coverAlt: 'A man going through his tax figures with a laptop and calculator',
    title: 'Making Tax Digital for Income Tax from April 2027',
    description: 'Who has to join in April 2027, what quarterly updates are, and how to get ready.',
    topic: 'Making Tax Digital',
    status: 'planned',
    readMinutes: 8,
  },
  {
    slug: 'making-tax-digital-landlords',
    cover: '/images/blog/making-tax-digital-landlords.webp',
    coverAlt: 'A set of house keys being handed over',
    title: 'Making Tax Digital for landlords',
    description: 'How Making Tax Digital for Income Tax works when you let property.',
    topic: 'Making Tax Digital',
    status: 'planned',
    readMinutes: 6,
  },
  {
    slug: 'register-for-vat',
    cover: '/images/blog/register-for-vat.webp',
    coverAlt: 'Two smiling café owners in their shop',
    title: 'When do I need to register for VAT?',
    description: 'The VAT registration threshold, how to check it, and when registering early makes sense.',
    topic: 'VAT',
    status: 'planned',
    readMinutes: 6,
  },
  {
    slug: 'directors-loan-account',
    cover: '/images/blog/directors-loan-account.webp',
    coverAlt: 'Three company directors smiling in a meeting',
    title: 'Director’s loan account explained',
    description: 'What a director’s loan account is, and the tax rules when you owe the company money.',
    topic: 'Limited companies',
    status: 'planned',
    readMinutes: 7,
  },
  {
    slug: 'salary-or-dividends',
    cover: '/images/blog/salary-or-dividends.webp',
    coverAlt: 'A business owner talking through figures with her accountant',
    title: 'Salary or dividends: paying yourself as a director',
    description: 'How company directors usually pay themselves, and what changes the answer.',
    topic: 'Limited companies',
    status: 'planned',
    readMinutes: 8,
  },
  {
    slug: 'bookkeeping-for-landlords',
    cover: '/images/blog/bookkeeping-for-landlords.webp',
    coverAlt: 'A landlord handing keys to a tenant',
    title: 'Bookkeeping for landlords',
    description: 'A simple way to keep rental records that are ready for your tax return.',
    topic: 'Landlords',
    status: 'planned',
    readMinutes: 6,
  },
  {
    slug: 'keeping-records',
    cover: '/images/blog/keeping-records.webp',
    coverAlt: 'A row of blue ring binders on a shelf',
    title: 'How long to keep business records',
    description: 'How long HMRC expects you to keep receipts, invoices and bank statements.',
    topic: 'Self Assessment',
    status: 'planned',
    readMinutes: 5,
  },
];

/** Articles that can be shown and linked now. Planned ones are shown greyed out while developing, to judge the layout. */
export function visibleArticles(): ArticleMeta[] {
  return ARTICLES.filter((a) => a.status === 'live' || (a.status === 'draft' && SHOW_DRAFTS));
}

export function plannedArticles(): ArticleMeta[] {
  return SHOW_DRAFTS ? ARTICLES.filter((a) => a.status === 'planned') : [];
}

export function articleMeta(slug: string): ArticleMeta | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
