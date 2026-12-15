'use client';

import { useState } from 'react';

/**
 * "Copy link" for an article: puts the page address on the clipboard and says so (visibly and to
 * screen readers). If the browser refuses the clipboard, it says that instead of pretending.
 */
export function CopyLink(): React.JSX.Element {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');

  const copy = async (): Promise<void> => {
    const url = window.location.href.split('#')[0] ?? window.location.href;
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      // Older browsers, or the clipboard API refused: copy through a hidden text box instead.
      const box = document.createElement('textarea');
      box.value = url;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.appendChild(box);
      box.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      box.remove();
    }
    setState(ok ? 'done' : 'failed');
    window.setTimeout(() => setState('idle'), 2600);
  };

  return (
    <button type="button" className="ct-copy" data-state={state} onClick={copy}>
      <svg className="ico" aria-hidden="true">
        <use href={state === 'done' ? '#i-check' : '#i-file'} />
      </svg>
      <span>{state === 'done' ? 'Link copied' : state === 'failed' ? 'Copy the address bar instead' : 'Copy link'}</span>
      <span className="sr" aria-live="polite">
        {state === 'done' ? 'Link copied to the clipboard' : state === 'failed' ? 'Could not copy the link' : ''}
      </span>
    </button>
  );
}
