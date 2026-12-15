import type { Shot } from '@/components/app-screens';
import type { Faq } from '@/components/page-parts';
import type { Person } from '../blog';

/** The full text of one article. Its title, description and dates are in content/blog.ts. */
export type Article = {
  slug: string;
  author: Person;
  /** The qualified accountant who checked it. Null until checked: the article cannot go live without one. */
  reviewer: (Person & { date: string }) | null;
  /** Things still to check before publishing (shown in the draft note). */
  draftChecks: string[];
  inShort: string[];
  keyDates?: { title: string; items: Array<{ date: string; label: string }> };
  sections: Array<{ id: string; title: string; body: React.ReactNode }>;
  /** Placed after the section with this id. */
  example?: { after: string; title: string; body: React.ReactNode };
  /** A real app screen, placed after the section with this id. */
  appCard?: { after: string; title: string; body: string; shot: Shot };
  /** "Try the tool" cards: a free tool page, placed after the section with this id. Shown only while the tool page is published. */
  tools?: Array<{ after: string; href: string }>;
  faq: Faq[];
  sources: Array<{ label: string; url: string }>;
  related: string[];
};
