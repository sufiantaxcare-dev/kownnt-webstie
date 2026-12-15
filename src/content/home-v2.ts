/*
 * Content for the new home page (Dec 2026) that both the page script and the
 * structured data (FAQPage) need. Edit the words here, not in the script.
 */

export type FaqTopic = 'books' | 'security' | 'app' | 'billing';
export type FaqItem = { q: string; a: string; topic: FaqTopic; link: { href: string; label: string } };

/** The home page questions. `appLive` switches the phone-app answer once the store links are set in site.ts. */
export function homeFaq(appLive: boolean): FaqItem[] {
  return [
    {
      q: 'Are AI suggestions final?',
      a: 'No. Every suggestion waits for your approval. Nothing counts as an entry in your books until you approve it.',
      topic: 'books',
      link: { href: '#product', label: 'See how approvals work' },
    },
    {
      q: 'Is there a phone app?',
      a: appLive
        ? 'Yes, for iPhone and Android. It is free with your plan and uses the same sign-in as the web.'
        : 'Yes, for iPhone and Android. The apps are with Apple and Google for review now. Leave your email in the app section and we will tell you the day they go live.',
      topic: 'app',
      link: { href: '#app', label: 'See the phone app' },
    },
    {
      q: 'How is my data protected?',
      a: 'Data is encrypted in transit and at rest, bank access is read-only through Open Banking, and every change is recorded in an audit trail.',
      topic: 'security',
      link: { href: '#security', label: 'See how your books are kept safe' },
    },
    {
      q: 'Can my accountant use it with me?',
      a: 'Yes. Invite your accountant free of charge. Accountants get a free firm account and a 25% partner discount for clients they pay for.',
      topic: 'app',
      link: { href: '#who', label: 'Working with your accountant' },
    },
    {
      q: 'Can I cancel?',
      a: 'Yes, any time from Billing. You keep access to the end of the month you have paid for.',
      topic: 'billing',
      link: { href: '#pricing', label: 'See pricing' },
    },
    {
      q: 'What happens after the free trial?',
      a: 'Your data is kept. To keep making changes, subscribe for £19 + VAT a month per business. We remind you before the trial ends.',
      topic: 'billing',
      link: { href: '#pricing', label: 'See pricing' },
    },
  ];
}

/** The promo film on YouTube, and where each scene starts (seconds), from the film's Film.tsx. */
export const FILM = {
  youtubeId: '9zWEuTOdCv8',
  length: 106,
} as const;
