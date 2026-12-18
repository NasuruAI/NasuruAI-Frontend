/**
 * Classes shared by a lazily loaded shell control and the placeholder shown
 * until it loads, so the swap is pixel-identical. This module must stay free of
 * component imports: importing it statically must not pull the lazy chunk back
 * into the first visit.
 */

export const GET_THE_APP_CLASS =
  "flex h-10 w-full min-w-0 items-center gap-2 rounded-r-md px-2.5 text-body-s font-semibold whitespace-nowrap text-muted hover:bg-surface/70 hover:text-ink md:justify-center lg:justify-start";

export const NOTIFICATIONS_BUTTON_CLASS =
  "relative inline-flex size-11 items-center justify-center rounded-r-md text-ink hover:bg-sunken";

export const AVATAR_BUTTON_CLASS = "inline-flex size-11 items-center justify-center rounded-full";

export const AVATAR_INITIALS_CLASS =
  "flex size-9 items-center justify-center rounded-full bg-accent-soft font-display text-body-s font-semibold text-accent";
