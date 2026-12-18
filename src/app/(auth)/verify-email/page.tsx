"use client";

/**
 * Target of the confirmation link sent at signup.
 *
 * The dashboard has always asked students to confirm their address; there was
 * no page for the link to land on and no way to request another
 * (docs/enterprise-readiness.md §A2).
 */

import { Alert, AlertDescription, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { TextLink } from "@/components/ai";
import { AuthFrame } from "@/components/ai/auth/AuthFrame";
import { verifyEmail } from "@/lib/auth/client";

type State = "checking" | "confirmed" | "failed";

function VerifyEmail() {
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<State>(token ? "checking" : "failed");
  // React 18+ runs effects twice in development; a verification token is
  // single-use, so the second run would report a valid link as expired.
  const attempted = useRef(false);

  useEffect(() => {
    if (!token || attempted.current) return;
    attempted.current = true;
    verifyEmail(token)
      .then(() => setState("confirmed"))
      .catch(() => setState("failed"));
  }, [token]);

  return (
    <AuthFrame
      title={state === "checking" ? "Confirming your email…" : "Email confirmation"}
      brandName="Nasuru"
      brandHref="/"
    >
      <div aria-live="polite" className="space-y-5">
        {state === "checking" && (
          <div aria-busy="true" className="space-y-2">
            <p className="text-body text-muted">One moment.</p>
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}

        {state === "confirmed" && (
          <>
            <Alert variant="success">
              <AlertTitle>Email confirmed</AlertTitle>
              <AlertDescription>
                Your email address is confirmed. We can now send you document updates.
              </AlertDescription>
            </Alert>
            <TextLink href="/dashboard" standalone>
              Go to my dashboard
            </TextLink>
          </>
        )}

        {state === "failed" && (
          <>
            <ErrorToast title="This link is invalid or has expired">
              Sign in and request a new one from your dashboard.
            </ErrorToast>
            <TextLink href="/login" standalone>
              Go to sign in
            </TextLink>
          </>
        )}
      </div>
    </AuthFrame>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-md px-6 py-12 text-body-s text-subtle">Loading…</main>
      }
    >
      <VerifyEmail />
    </Suspense>
  );
}
