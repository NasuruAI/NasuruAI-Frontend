"use client";

/**
 * The ⌘K palette's open state and shortcut, kept apart from the palette
 * itself so the shell can hold the controller eagerly while the palette (and
 * cmdk) load only the first time it opens.
 */

import { useCallback, useEffect, useState } from "react";

export interface PaletteResult {
  id: string;
  title: string;
  detail: string;
  href: string;
  group: string;
}

export interface PaletteController {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export function useCommandPalette(): PaletteController {
  const [isOpen, setOpen] = useState(false);

  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return { isOpen, open, close };
}
