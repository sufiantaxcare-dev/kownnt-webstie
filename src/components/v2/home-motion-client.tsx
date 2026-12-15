'use client';

import { useEffect } from 'react';
import { initHome, type HomeConfig } from './home-motion';

/** Starts the home page's motion and demos once the server-rendered page is on screen. */
export function HomeMotion({ config }: { config: HomeConfig }): null {
  useEffect(() => {
    initHome(config);
  }, [config]);
  return null;
}
