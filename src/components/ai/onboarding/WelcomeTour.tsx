"use client";

/**
 * First-run product tour (distinct from the data-collection onboarding at
 * /ai/start). The moment a signed-in user reaches the app, driver.js walks
 * them through the shell so they understand the system without asking anyone.
 *
 * It is a *required* pass: there is no close button and the overlay/Escape are
 * disabled, so the only way out is to click through to the end. Completion is
 * remembered per user in localStorage, so it shows once. Swapping that for a
 * backend flag later is a change to `hasSeenTour` / `markTourSeen` only.
 */

import { useEffect } from "react";

const TOUR_VERSION = "v1";

function storageKey(userId: string) {
  return `nasuru:welcome-tour:${TOUR_VERSION}:${userId}`;
}

export function hasSeenTour(userId: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(storageKey(userId)) === "done";
  } catch {
    // Storage blocked (private mode, etc.): treat as seen so we never trap the
    // user in a tour that can't record completion.
    return true;
  }
}

function markTourSeen(userId: string) {
  try {
    window.localStorage.setItem(storageKey(userId), "done");
  } catch {
    // Ignore: nothing we can do if storage is unavailable.
  }
}

export function WelcomeTour({ userId, firstName }: { userId: string; firstName?: string | null }) {
  useEffect(() => {
    if (!userId || hasSeenTour(userId)) return;

    let cancelled = false;
    // Let the shell's header and sidebar mount before we anchor to them, and
    // load driver.js on demand so it stays out of the main shell bundle.
    const timer = window.setTimeout(async () => {
      // Load the library and its styles only when the tour actually runs, so
      // users who have already seen it never pay for either (keeps driver.js
      // out of the shell's route bundle — see scripts/check-bundle-budget.mjs).
      const [{ driver }] = await Promise.all([
        import("driver.js"),
        import("driver.js/dist/driver.css"),
      ]);
      if (cancelled) return;
      const tour = driver({
        showProgress: true,
        progressText: "{{current}} of {{total}}",
        allowClose: false,
        overlayOpacity: 0.6,
        stagePadding: 6,
        stageRadius: 10,
        popoverClass: "nasuru-tour",
        showButtons: ["next", "previous"],
        nextBtnText: "Next",
        prevBtnText: "Back",
        doneBtnText: "Start exploring",
        onDestroyed: () => markTourSeen(userId),
        steps: [
          {
            popover: {
              title: `Welcome${firstName ? `, ${firstName}` : ""} 👋`,
              description:
                "This is Nasuru AI — your move abroad, checked. Here's a 30-second tour so you can find your way around on your own.",
            },
          },
          {
            element: '[data-tour="nav"]',
            popover: {
              title: "Everything lives in the menu",
              description:
                "Open this to reach all six areas: Plan your move, Find work, Explore study, Manage applications, Get application-ready, and your Account.",
              side: "right",
              align: "start",
            },
          },
          {
            popover: {
              title: "What each area is for",
              description:
                "Plan builds your route into dated steps. Find work has verified jobs and an offer-scam checker. Study covers programmes and scholarships. Applications tracks your schools. Get application-ready holds your documents, CV, and funds check.",
            },
          },
          {
            popover: {
              title: "Jump to anything",
              description:
                "Use Search in the top bar to jump straight to any page or action — or press Ctrl / ⌘ + K from anywhere.",
            },
          },
          {
            element: '[data-tour="account"]',
            popover: {
              title: "Your account",
              description:
                "Your profile, plan, notifications and settings live here — and this is where you sign out.",
              side: "bottom",
              align: "end",
            },
          },
          {
            popover: {
              title: "You're ready",
              description:
                "That's it. Start with Plan your move, and come back to the menu any time. You can do everything here yourself.",
            },
          },
        ],
      });
      tour.drive();
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [userId, firstName]);

  return null;
}
