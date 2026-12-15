// The proof facts filled in from site.ts. Use proof(['firm', 'mtd', ...]) on a page.
import { prices, site } from './site';
import { buildFacts, proofFor, type Fact, type FactKey } from './proof';

export const FACTS = buildFacts({
  perBusiness: prices.perBusiness,
  perClient: prices.perClient,
  trialDays: site.pricing.trialDays,
  partnerDiscountPercent: site.pricing.partnerDiscountPercent,
  companyNumber: site.owner.companyNumber,
  legalName: site.owner.legalName,
});

export const appLive = Boolean(site.appStoreUrl && site.playStoreUrl);

export function proof(keys: ReadonlyArray<FactKey>): Fact[] {
  return proofFor(FACTS, keys, appLive);
}
