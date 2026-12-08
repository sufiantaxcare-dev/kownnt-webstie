/**
 * Every fact the site states about itself, in one place. The name, URLs and
 * support email must match the Google and Microsoft consent screens exactly,
 * so change them here and nowhere else.
 */
export const site = {
  name: 'kownt.ai',
  url: 'https://kownt.ai',
  /** Where every "Get started" button goes. */
  getStartedUrl: 'https://app.kownt.ai',
  logInUrl: 'https://app.kownt.ai/login',
  signInUrl: 'https://app.kownt.ai/login',
  /** Sign-up for an accounting firm: the accountant option already chosen. */
  practiceSignUpUrl: 'https://app.kownt.ai/login?mode=register&kind=accountant',
  /**
   * What kownt.ai costs - the same figures the app charges (plan in Admin, VAT
   * and partner discount in the API's BILLING_* settings). Change both together.
   */
  pricing: {
    perBusinessPence: 1900,
    vatPercent: 20,
    trialDays: 30,
    partnerDiscountPercent: 25,
    handoverDays: 14,
  },
  /** The phone apps' store pages. Null until each store has approved the app: the badge then says "Coming soon". */
  appStoreUrl: null as string | null,
  playStoreUrl: null as string | null,
  /**
   * kownt.ai's social profiles. Null until the profile exists: a null one is
   * not shown on the live site (only greyed out while developing).
   */
  social: {
    linkedin: null as string | null,
    x: null as string | null,
    facebook: null as string | null,
    instagram: null as string | null,
    youtube: null as string | null,
  },
  /**
   * Footer email sign-up. Set `action` to the form address from your email
   * service (Brevo, Mailchimp...) and `field` to the name it expects for the
   * email address. While `action` is null, signing up opens an email to us.
   */
  newsletter: {
    action: null as string | null,
    field: 'email',
  },
  demoUrl: 'mailto:info@kownt.ai?subject=Book%20a%20kownt.ai%20demo',
  tagline: 'Your accounts. Your tax. Just ask.',
  description:
    'Meet your AI accountant. kownt.ai automates bookkeeping, organises transactions and turns your financial data into clear business insights for UK businesses, landlords and accountants.',
  /** The one contact address used everywhere on the site (support, privacy, practices). */
  email: 'info@kownt.ai',
  owner: {
    legalName: 'Tax Care Certified Accountants Limited',
    tradingName: 'Tax Care Accountants',
    companyNumber: '11409294',
    jurisdiction: 'England and Wales',
    address: ['21st Floor, Alpha Tower', 'Suffolk Street Queensway', 'Birmingham', 'B1 1TT'],
    website: 'https://taxcare.org.uk',
  },
  homeLastUpdated: '2026-10-19',
  privacyLastUpdated: '2026-12-03',
  termsLastUpdated: '2026-10-19',
  supportLastUpdated: '2026-12-03',
} as const;

/** "£19", "£14.25" - whole pounds without pence. */
export function pounds(pence: number): string {
  return `£${pence % 100 ? (pence / 100).toFixed(2) : pence / 100}`;
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** The prices the site quotes, worked out from `site.pricing`. */
export const prices = {
  perBusiness: pounds(site.pricing.perBusinessPence),
  withVat: pounds(Math.round((site.pricing.perBusinessPence * (100 + site.pricing.vatPercent)) / 100)),
  perClient: pounds(Math.round((site.pricing.perBusinessPence * (100 - site.pricing.partnerDiscountPercent)) / 100)),
};
