"use client";

/**
 * The app's announcement layer, and the home of its one toast surface.
 *
 * Nothing in this product used to announce asynchronous outcomes: a document
 * upload succeeding, a checklist re-syncing, a payment verifying — all changed
 * the screen silently, which is WCAG 4.1.3 (§B4).
 *
 *   announce("Checklist re-synced")   — screen-reader only, for routine changes
 *   toast.success("Passport uploaded") — visible AND announced (from "sonner")
 *
 * The live regions are rendered once, at the root, and are always present in
 * the DOM. That matters: a region inserted at the same moment as its text is
 * frequently missed, because assistive technology watches existing regions for
 * changes rather than scanning for new ones. Sonner keeps its own region
 * mounted the same way, so toasts need no second announcement from here.
 *
 * API failures reach the user through the same Sonner surface: lib/api fires an
 * event and this provider turns it into a toast. The toast id is the message, so
 * a burst of identical failures shows one toast, not a stack.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/shadcn/ui/sonner";
import { TooltipProvider } from "@/components/shadcn/ui/tooltip";
import { API_ERROR_TOAST_EVENT } from "@/lib/api";

type Tone = "info" | "success" | "error";

interface AnnouncerValue {
  /** Announce without showing anything. For routine, expected changes. */
  announce: (message: string, assertive?: boolean) => void;
}

const AnnouncerContext = createContext<AnnouncerValue | null>(null);

export function AnnouncerProvider({ children }: { children: React.ReactNode }) {
  const [polite, setPolite] = useState("");
  const [assertive, setAssertive] = useState("");

  const announce = useCallback((message: string, isAssertive = false) => {
    const set = isAssertive ? setAssertive : setPolite;
    // Clearing first guarantees a change event even when the same message is
    // announced twice in a row — "Saved", then "Saved" again.
    set("");
    requestAnimationFrame(() => set(message));
  }, []);

  useEffect(() => {
    const onApiError = (event: Event) => {
      const { message, tone } = (event as CustomEvent<{ message: string; tone: Tone }>).detail;
      const id = `${tone}:${message}`;
      if (tone === "error") toast.error(message, { id });
      else if (tone === "success") toast.success(message, { id });
      else toast.info(message, { id });
    };

    window.addEventListener(API_ERROR_TOAST_EVENT, onApiError);
    return () => window.removeEventListener(API_ERROR_TOAST_EVENT, onApiError);
  }, []);

  const value = useMemo(() => ({ announce }), [announce]);

  return (
    <AnnouncerContext.Provider value={value}>
      {/* One provider for every shadcn Tooltip, so tooltips share open delays. */}
      <TooltipProvider>{children}</TooltipProvider>

      {/* Always mounted, never conditionally rendered. */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {polite}
      </div>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {assertive}
      </div>

      <Toaster />
    </AnnouncerContext.Provider>
  );
}

export function useAnnouncer(): AnnouncerValue {
  const context = useContext(AnnouncerContext);
  if (!context) throw new Error("useAnnouncer must be used inside an AnnouncerProvider.");
  return context;
}
