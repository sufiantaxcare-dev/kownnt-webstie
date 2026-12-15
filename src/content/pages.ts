/**
 * Every page on the site, live or planned, in one list. The menu, the footer,
 * the sitemap and "related pages" all read from here, so a new page only has
 * to be added once.
 *
 * status:
 *  - live:    published. In the menu, footer and sitemap.
 *  - draft:   built, waiting for approval or an accountant's check. Shown in the
 *             menu only while running `npm run dev`; the page itself carries
 *             `noindex` and a "Draft" note, and is left out of the sitemap.
 *  - planned: not built yet. Never linked.
 */

import { site } from './site';

export type PageStatus = 'live' | 'draft' | 'planned';
export type PageGroup = 'main' | 'solutions' | 'features' | 'compare' | 'tools' | 'blog' | 'company' | 'legal';

export type SitePage = {
  href: string;
  label: string;
  /** One short line for menus and link cards. */
  blurb: string;
  group: PageGroup;
  status: PageStatus;
  /** For the sitemap. */
  updated?: string;
  /** A shorter name for the footer, where long names wrap. */
  short?: string;
  /** Square photo beside the link in the top menu: 160x160 webp from Pexels, in public/images/menu/. */
  image?: string;
};

export const PAGES: SitePage[] = [
  // Main
  { href: '/', label: 'Home', blurb: 'AI accounting for UK businesses.', group: 'main', status: 'live', updated: '2026-10-19' },
  { href: '/product', label: 'Product tour', blurb: 'Everything kownt.ai does, on one page.', group: 'main', status: 'live', updated: '2026-10-19' },
  { href: '/pricing', label: 'Pricing', blurb: 'One simple monthly price.', group: 'main', status: 'live', updated: '2026-11-23' },
  { href: '/app', image: '/images/menu/app.webp', label: 'Get the app', blurb: 'iPhone and Android.', group: 'main', status: 'live', updated: '2026-11-23' },
  { href: '/support', image: '/images/menu/support.webp', label: 'Support', blurb: 'Help with your account.', group: 'main', status: 'live', updated: '2026-12-03' },

  // Who it is for
  { href: '/sole-traders', image: '/images/menu/sole-traders.webp', label: 'Sole traders', blurb: 'Self Assessment and Making Tax Digital, sorted.', group: 'solutions', status: 'draft' },
  { href: '/limited-companies', label: 'Limited companies', blurb: 'Books, VAT and director’s loan in one place.', group: 'solutions', status: 'planned' },
  { href: '/landlords', label: 'Landlords', blurb: 'Rent, costs and each property’s profit.', group: 'solutions', status: 'planned' },
  { href: '/accountants', image: '/images/menu/accountants.webp', label: 'Accountants and bookkeepers', short: 'Accountants', blurb: 'Every client in one place, 25% off.', group: 'solutions', status: 'live', updated: '2026-11-23' },

  // Features
  { href: '/features/ai-bookkeeping', image: '/images/menu/ai-bookkeeping.webp', label: 'AI bookkeeping', blurb: 'Bank lines sorted for you to approve.', group: 'features', status: 'draft' },
  { href: '/features/receipts', image: '/images/menu/receipts.webp', label: 'Receipt scanning', blurb: 'Snap it, read it, match it.', group: 'features', status: 'planned' },
  { href: '/features/invoicing', label: 'Invoicing', blurb: 'Send invoices and get paid sooner.', group: 'features', status: 'planned' },
  { href: '/features/vat', label: 'VAT returns', blurb: 'The nine boxes worked out from your books.', group: 'features', status: 'planned' },
  { href: '/features/ai-accountant', label: 'Ask your AI accountant', blurb: 'Plain answers from your own numbers.', group: 'features', status: 'planned' },
  { href: '/features/reports', label: 'Reports', blurb: 'Profit and loss, balance sheet, cash flow.', group: 'features', status: 'planned' },

  // Compare
  { href: '/compare/xero', label: 'kownt.ai vs Xero', short: 'vs Xero', blurb: 'How the two compare, honestly.', group: 'compare', status: 'draft' },
  { href: '/compare/quickbooks', label: 'kownt.ai vs QuickBooks', blurb: 'How the two compare, honestly.', group: 'compare', status: 'planned' },
  { href: '/compare/freeagent', label: 'kownt.ai vs FreeAgent', blurb: 'How the two compare, honestly.', group: 'compare', status: 'planned' },
  { href: '/compare/sage', label: 'kownt.ai vs Sage', blurb: 'How the two compare, honestly.', group: 'compare', status: 'planned' },
  { href: '/switch', label: 'Switch to kownt.ai', short: 'Switch to us', blurb: 'Move your books over in an afternoon.', group: 'compare', status: 'draft' },

  // Free tools
  { href: '/tools/mtd-checker', image: '/images/menu/mtd-checker.webp', label: 'Making Tax Digital checker', short: 'MTD checker', blurb: 'Find out when MTD for Income Tax starts for you.', group: 'tools', status: 'draft' },
  { href: '/tools/tax-calculator', label: 'Sole trader tax calculator', blurb: 'Estimate your Income Tax and National Insurance.', group: 'tools', status: 'planned' },
  { href: '/tools/vat-calculator', label: 'VAT calculator', blurb: 'Add or remove VAT in a second.', group: 'tools', status: 'planned' },
  { href: '/tools/invoice-template', label: 'Free invoice template', blurb: 'A clean invoice you can fill in.', group: 'tools', status: 'planned' },
  { href: '/resources', image: '/images/menu/vat-deadlines.webp', label: 'VAT deadline checker', blurb: 'When your next VAT return is due.', group: 'tools', status: 'live', updated: '2026-10-19' },

  // Blog (articles themselves are listed in content/blog.ts)
  { href: '/blog', image: '/images/menu/blog.webp', label: 'Blog', blurb: 'Plain-English guides to UK tax and bookkeeping.', group: 'blog', status: 'draft' },

  // Company
  { href: '/about', label: 'About us', blurb: 'Who we are and why we built kownt.ai.', group: 'company', status: 'draft' },
  { href: '/security', label: 'Security', blurb: 'How we protect your data.', group: 'company', status: 'planned' },
  { href: '/contact', image: '/images/menu/contact.webp', label: 'Contact', blurb: 'Email us or book a demo.', group: 'company', status: 'draft' },

  // Legal
  { href: '/privacy', label: 'Privacy policy', blurb: 'What we collect and your rights.', group: 'legal', status: 'live', updated: '2026-12-03' },
  { href: '/terms', label: 'Terms of service', blurb: 'The terms that apply.', group: 'legal', status: 'live', updated: '2026-10-19' },
];

/**
 * Drafts show in the menus while developing, and in a preview build with NEXT_PUBLIC_SHOW_DRAFTS=1
 * (set in netlify.toml for kownt-ai.netlify.app). A plain production build (the kownt.ai upload) hides them.
 * Drafts stay noindex and out of the sitemap either way.
 */
export const SHOW_DRAFTS = process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_SHOW_DRAFTS === '1';

export function isVisible(p: SitePage): boolean {
  return p.status === 'live' || (p.status === 'draft' && SHOW_DRAFTS);
}

export function pagesIn(group: PageGroup): SitePage[] {
  return PAGES.filter((p) => p.group === group && isVisible(p));
}

export function page(href: string): SitePage | undefined {
  return PAGES.find((p) => p.href === href);
}

/** The listed pages that can be linked to right now, in the order given. */
export function linkable(hrefs: string[]): SitePage[] {
  return hrefs.map(page).filter((p): p is SitePage => p !== undefined && isVisible(p));
}

/** `image` is the photo shown with the link in the top menu; links without one get a plain tile. */
export type NavItem = { href: string; label: string; blurb?: string; image?: string };
export type NavGroup = { label: string; href?: string; items: NavItem[]; footer?: NavItem };

/** The top menu: Product · Solutions · Resources · Pricing. Empty groups are dropped. Comparison pages are linked from the footer only. */
export function mainNav(): NavGroup[] {
  const groups: NavGroup[] = [
    {
      label: 'Product',
      items: [...pagesIn('features'), ...linkable(['/app'])],
      footer: { href: '/product', label: 'See the whole product tour' },
    },
    { label: 'Solutions', items: pagesIn('solutions') },
    { label: 'Resources', items: [...pagesIn('blog'), ...pagesIn('tools'), ...linkable(['/support', '/contact'])] },
    { label: 'Pricing', href: '/pricing', items: [] },
  ];
  return groups.filter((g) => g.href || g.items.length > 0);
}

/** The footer's four link columns, kept to about four links each so they line up. */
export function footerNav(): NavGroup[] {
  const short = (ps: SitePage[]): NavItem[] => ps.map((p) => ({ href: p.href, label: p.short ?? p.label }));
  return [
    { label: 'Product', items: short([...linkable(['/product']), ...pagesIn('features'), ...linkable(['/pricing', '/app'])]) },
    { label: 'Solutions', items: short([...pagesIn('solutions'), ...pagesIn('compare')]) },
    { label: 'Resources', items: short([...pagesIn('blog'), ...pagesIn('tools'), ...linkable(['/support'])]) },
    {
      label: 'Company',
      items: [
        ...short(pagesIn('company')),
        // The contact page replaces the plain email link once it is published.
        ...(linkable(['/contact']).length ? [] : [{ href: `mailto:${site.email}`, label: 'Contact us' }]),
        { href: site.demoUrl, label: 'Book a demo' },
        { href: site.owner.website, label: site.owner.tradingName },
      ],
    },
  ].filter((g) => g.items.length > 0);
}

/** The small links in the footer's bottom bar. */
export function legalLinks(): NavItem[] {
  return [...pagesIn('legal'), { href: '/privacy#google-microsoft', label: 'How we use your email' }, { href: '/#security', label: 'Security' }];
}
