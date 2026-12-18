"use client";

/**
 * The route-level error surface (web.md §14): a cause, an action and a
 * copyable code. Rendered by the App Router's `error.tsx` boundaries so a
 * thrown render shows this instead of a blank page, and the shell around it
 * stays usable.
 */

import Link from "next/link";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

export function AiErrorView({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // The boundary is the last place the error is still a real object; Sentry
    // (when configured) has already seen it, but the console keeps local
    // debugging honest.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[720px] px-4 py-12 md:px-8">
      <h1 className="font-display text-h2">Something went wrong</h1>
      <p className="mt-2 max-w-[60ch] text-body text-muted">
        This page could not finish loading. Nothing you saved has been lost.
      </p>

      <ErrorToast title="We could not load this page" />
      <Alert variant="danger" className="mt-6">
        <AlertTitle>We could not load this page</AlertTitle>
        <AlertDescription>
          If it keeps happening, send support the code below and what you were doing.
          {error.digest && (
            <p className="mt-2 text-caption">
              Reference:{" "}
              <code className="rounded-r-sm bg-surface px-1 font-mono select-all">
                {error.digest}
              </code>
            </p>
          )}
        </AlertDescription>
        <AlertAction>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={retry}>
              <RotateCcw aria-hidden className="size-4" />
              Try again
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/ai">Go to the start page</Link>
            </Button>
          </div>
        </AlertAction>
      </Alert>
    </div>
  );
}
