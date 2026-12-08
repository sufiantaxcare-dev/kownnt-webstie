'use client';

import { useId, useState } from 'react';
import { site } from '@/content/site';

/**
 * "Get tax deadlines by email". With `site.newsletter.action` set (the form
 * address from an email service such as Brevo or Mailchimp), the form posts
 * there. Until then it opens an email to us asking to subscribe, so nothing
 * is lost while the site has no server.
 */
export function NewsletterForm(): React.JSX.Element {
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { action, field } = site.newsletter;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!ok) {
      e.preventDefault();
      setError('Enter an email address like name@example.co.uk');
      return;
    }
    setError(null);
    if (action) return; // let the browser post the form to the email service
    e.preventDefault();
    const subject = encodeURIComponent('Subscribe me to kownt.ai updates');
    const body = encodeURIComponent(`Please add ${email.trim()} to the kownt.ai email list.`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <form className="k-news-form" action={action ?? undefined} method="post" target={action ? '_blank' : undefined} onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-email`} className="k-sr">
        Email address
      </label>
      <div className="k-news-row">
        <input
          id={`${id}-email`}
          name={field}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@business.co.uk"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          required
        />
        <button type="submit" className="k-btn k-btn-primary">
          Subscribe
        </button>
      </div>
      <p id={`${id}-note`} className="k-news-note" aria-live="polite">
        {error ? (
          <span className="k-news-error">{error}</span>
        ) : sent ? (
          'Thanks! Send the email that just opened and we’ll add you.'
        ) : (
          <>
            One short email a month. Unsubscribe any time. See our <a href="/privacy">privacy policy</a>.
          </>
        )}
      </p>
    </form>
  );
}
