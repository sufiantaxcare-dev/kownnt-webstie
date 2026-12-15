import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { GalleryA } from '@/components/v2/blocks/gallery-a';
import { GalleryB } from '@/components/v2/blocks/gallery-b';
import { GalleryC } from '@/components/v2/blocks/gallery-c';

/*
 * Design gallery: every reusable block from docs/PAGES_REDESIGN_PLAN_V2.md §4, shown once with sample
 * content, for review and for tests (tests/site/blocks-*.test.mjs). Not linked anywhere and kept out of search.
 */
export const metadata: Metadata = pageMetadata({
  title: 'Design blocks',
  description: 'Internal gallery of the kownt.ai page building blocks, for design review and tests.',
  path: '/design/blocks',
  draft: true,
});

export default function BlocksGallery() {
  return (
    <>
      <h1 className="sr">Design blocks</h1>
      <GalleryA />
      <GalleryB />
      <GalleryC />
    </>
  );
}
