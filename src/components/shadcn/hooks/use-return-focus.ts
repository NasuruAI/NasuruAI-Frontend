"use client";

import * as React from "react";

type AutoFocusHandler = (event: Event) => void;

/**
 * Give focus back to whatever had it when a modal opened.
 *
 * Radix returns focus on close only to its own `<DialogTrigger>`. Most Nasuru
 * dialogs open from state instead — a button elsewhere on the page, a row
 * action, a menu item — and for those Radix drops focus on `<body>`, so a
 * keyboard or screen-reader user loses their place (WCAG 2.4.3).
 *
 * `onOpenAutoFocus` fires as the modal opens, just before focus moves inside,
 * so the element focused at that moment is the one that opened it. Spread the
 * result onto the Radix Content. A caller's own handlers still run first, and
 * `event.preventDefault()` in theirs opts out.
 */
export function useReturnFocus({
  onOpenAutoFocus,
  onCloseAutoFocus,
}: {
  onOpenAutoFocus?: AutoFocusHandler;
  onCloseAutoFocus?: AutoFocusHandler;
}) {
  const returnTo = React.useRef<HTMLElement | null>(null);

  const handleOpen = React.useCallback(
    (event: Event) => {
      returnTo.current = document.activeElement as HTMLElement | null;
      onOpenAutoFocus?.(event);
    },
    [onOpenAutoFocus],
  );

  const handleClose = React.useCallback(
    (event: Event) => {
      onCloseAutoFocus?.(event);
      const target = returnTo.current;
      returnTo.current = null;
      if (event.defaultPrevented) return;
      if (target && target.isConnected && target !== document.body) {
        event.preventDefault();
        target.focus();
      }
    },
    [onCloseAutoFocus],
  );

  return { onOpenAutoFocus: handleOpen, onCloseAutoFocus: handleClose };
}
