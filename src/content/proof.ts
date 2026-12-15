/*
 * True facts for the proof strips on every page (docs/PAGES_REDESIGN_PLAN_V2.md §3, rule 7: truth only).
 * Wording follows the home page proof strip; prices and company details come from site.ts through
 * src/content/proof-facts.ts. No user counts, ratings or claims that can't be checked.
 * Tests: tests/site/proof.test.mjs.
 */

export type Fact = { key: string; icon: string; label: string; value: string };

export type FactInput = {
  perBusiness: string;
  perClient: string;
  trialDays: number;
  partnerDiscountPercent: number;
  companyNumber: string;
  legalName: string;
};

export function buildFacts(i: FactInput) {
  return {
    firm: { key: 'firm', icon: 'i-briefcase', label: 'Made by accountants', value: 'Built inside a UK firm' },
    mtd: { key: 'mtd', icon: 'i-file', label: 'Making Tax Digital', value: 'Digital VAT records' },
    security: { key: 'security', icon: 'i-lock', label: 'Bank-level encryption', value: 'Read-only bank access' },
    platforms: { key: 'platforms', icon: 'i-phone', label: 'Web, iPhone and Android', value: 'Your books everywhere' },
    approve: { key: 'approve', icon: 'i-check', label: 'You approve every entry', value: 'Nothing goes in until you do' },
    price: { key: 'price', icon: 'i-receipt', label: `${i.perBusiness} + VAT a month`, value: 'Every feature included' },
    trial: { key: 'trial', icon: 'i-spark', label: `${i.trialDays}-day free trial`, value: 'No card needed' },
    partner: { key: 'partner', icon: 'i-briefcase', label: `${i.partnerDiscountPercent}% partner price`, value: `${i.perClient} + VAT per client` },
    firmFree: { key: 'firmFree', icon: 'i-check', label: 'Free for your firm', value: 'You or the client pays, per client' },
    audit: { key: 'audit', icon: 'i-history', label: 'Every change recorded', value: 'A full audit trail' },
    company: { key: 'company', icon: 'i-shield', label: `Company no. ${i.companyNumber}`, value: 'Registered in England and Wales' },
  } satisfies Record<string, Fact>;
}

export type FactKey = keyof ReturnType<typeof buildFacts>;

/** The facts asked for, in order. The phone apps say "coming soon" until both stores are live. */
export function proofFor(facts: ReturnType<typeof buildFacts>, keys: ReadonlyArray<FactKey>, appLive: boolean): Fact[] {
  return keys.map((k) => {
    const f: Fact = facts[k];
    return k === 'platforms' && !appLive ? { ...f, value: 'Web now. Phone apps coming soon' } : f;
  });
}
