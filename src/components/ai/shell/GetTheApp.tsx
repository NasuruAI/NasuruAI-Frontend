"use client";

/**
 * "Get the app" in the left rail. Its own module so the shell can load the
 * Radix popover stack after first paint (placeholder in lazyPlaceholders.ts).
 */

import { Smartphone } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/ui/popover";
import { GET_THE_APP_CLASS } from "./lazyPlaceholders";

export function GetTheApp() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" title="Get the app" className={GET_THE_APP_CLASS}>
          <Smartphone aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 truncate md:sr-only lg:not-sr-only">Get the app</span>
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label="Get the app" className="w-64 text-body-s text-muted">
        The Android app is on its way: lighter on data, with offline answer packs. We&apos;ll let
        you know here when it&apos;s ready.
      </PopoverContent>
    </Popover>
  );
}
