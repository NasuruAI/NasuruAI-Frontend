"use client";

import { useSyncExternalStore } from "react";

/** Tablet and up: where a page's side panels sit beside the content. */
export const MD = "(min-width: 768px)";

/** Whether a CSS media query matches, kept in step as the window changes.
 * False on the server, so the first paint is the small-screen layout. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (callback) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", callback);
      return () => list.removeEventListener("change", callback);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
