import type { Article } from './types';
import { article as selfAssessmentDeadline } from './self-assessment-deadline';

/** Articles with written text, by address. Add each new article here and in content/blog.ts. */
export const ARTICLE_TEXT: Record<string, Article> = {
  [selfAssessmentDeadline.slug]: selfAssessmentDeadline,
};
