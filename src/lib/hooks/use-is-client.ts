"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Hydration-safe "is this running in the browser?" flag.
 *
 * Returns `false` during server rendering and the hydration pass, then `true`
 * once React switches to the client snapshot. Use it to defer portal rendering
 * and other browser-only output without calling setState inside an effect.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
