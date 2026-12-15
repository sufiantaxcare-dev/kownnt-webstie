/* A real app screen as an <img>: one of SCREENS (two widths, srcset) or a single file. Shared by the group A blocks. */
import type { Shot } from '@/components/app-screens';

/** A real screen: one of SCREENS (two widths), or a single image file. `live` crops a phone shot's own status bar. */
export type Pic = Shot | { url: string; width: number; height: number; alt: string; live?: boolean };

export function picImg(p: Pic, sizes: string, priority = false, extra: React.ImgHTMLAttributes<HTMLImageElement> = {}): React.JSX.Element {
  if ('url' in p) {
    return (
      <img
        {...extra}
        className={[extra.className, p.live ? 'live-shot' : ''].filter(Boolean).join(' ') || undefined}
        src={p.url}
        width={p.width}
        height={p.height}
        alt={p.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    );
  }
  return (
    <img
      {...extra}
      src={`/screens/${p.src}-${p.small}.webp`}
      srcSet={`/screens/${p.src}-${p.small}.webp ${p.small}w, /screens/${p.src}-${p.large}.webp ${p.large}w`}
      sizes={sizes}
      width={p.width}
      height={p.height}
      alt={p.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}

