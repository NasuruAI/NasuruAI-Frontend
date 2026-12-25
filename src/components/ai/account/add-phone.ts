/**
 * The small, shared part of the "add your phone number" prompt: who is asked,
 * the "Not now" snooze, and the event that opens it. This module must stay
 * free of component imports: the shell and the banner import it on every
 * page, and the dialog itself is loaded only when it opens.
 */

import type { SessionUser } from "@/lib/auth/store";

const SNOOZE_KEY = "nasuru.ai.add-phone-snoozed-until";
export const SNOOZE_DAYS = 3;
export const OPEN_ADD_PHONE_EVENT = "nasuru:open-add-phone";

/** Open the dialog from anywhere (the banner, settings). */
export function openAddPhone() {
  window.dispatchEvent(new Event(OPEN_ADD_PHONE_EVENT));
}

/** An account that should be asked for a number. */
export function needsPhone(user: SessionUser | undefined | null): boolean {
  return Boolean(user && !user.phone_verified_at);
}

export function snoozedUntil(): number {
  try {
    return Number(window.localStorage.getItem(SNOOZE_KEY) ?? 0) || 0;
  } catch {
    // Storage blocked: never open on its own, so it can't nag on every page.
    return Number.POSITIVE_INFINITY;
  }
}

export function snooze() {
  try {
    window.localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 24 * 60 * 60 * 1000));
  } catch {
    // Private mode: it simply asks again next visit.
  }
}
