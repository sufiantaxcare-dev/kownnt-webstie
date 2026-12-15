/*
 * Price maths for the pricing page tools (docs/PAGES_DESIGN_PLAN.md, Pricing). Works in pence, so
 * totals never drift. The numbers come from content/site.ts (site.pricing), passed in by the caller.
 * Tests: tests/site/price-calc.test.mjs.
 */

export type Pricing = { perBusinessPence: number; vatPercent: number; partnerDiscountPercent: number; trialDays: number };

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, Math.floor(Number.isFinite(n) ? n : lo)));

/** "£19", "£22.80", "£1,425": pence shown only when there are some. */
export function money(pence: number): string {
  const whole = pence % 100 === 0;
  return `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

/** What `count` businesses cost a month (1 to 20). */
export function businessPrice(count: number, p: Pricing): { count: number; net: number; vat: number; gross: number } {
  const n = clamp(count, 1, 20);
  const net = p.perBusinessPence * n;
  const vat = Math.round((net * p.vatPercent) / 100);
  return { count: n, net, vat, gross: net + vat };
}

/** What a firm pays a month for `clients` clients at the partner price (1 to 200), and what that saves. */
export function firmPrice(clients: number, p: Pricing): { clients: number; each: number; net: number; saving: number } {
  const n = clamp(clients, 1, 200);
  const each = Math.round((p.perBusinessPence * (100 - p.partnerDiscountPercent)) / 100);
  return { clients: n, each, net: each * n, saving: (p.perBusinessPence - each) * n };
}

/** The free trial as four moments, using the reminders the pricing FAQ promises (a week before, the day before). */
export function trialSteps(days: number): Array<{ day: number; title: string; body: string }> {
  return [
    { day: 1, title: 'Start', body: 'Sign up with your email. No card needed.' },
    { day: days - 7, title: 'First reminder', body: 'We email you a week before the trial ends.' },
    { day: days - 1, title: 'Last reminder', body: 'And again the day before.' },
    { day: days, title: 'Trial ends', body: 'Subscribe to keep working. If you don’t, nothing is deleted.' },
  ];
}
