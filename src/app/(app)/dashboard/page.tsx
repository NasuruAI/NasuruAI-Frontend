"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/SessionProvider";
import { resendVerification } from "@/lib/auth/client";
import { listApplications } from "@/lib/applications";
import {
  Alert,
  Button,
  CardListSkeleton,
  LoadingRegion,
  ProgressBar,
  Skeleton,
} from "@/components/ui";
import type { Application } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { session, loading, hasAccess, handleApiError } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  async function resend() {
    setResendState("sending");
    try {
      await resendVerification();
      setResendState("sent");
    } catch {
      setResendState("failed");
    }
  }

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    if (!hasAccess) {
      router.replace("/checkout");
      return;
    }
    listApplications()
      .then((page) => setApplications(page.results))
      .catch((err) => {
        if (!handleApiError(err)) setError("We couldn't load your applications. Please refresh.");
      })
      .finally(() => setReady(true));
  }, [loading, session, hasAccess, router, handleApiError]);

  /* A skeleton in the shape of the list that is coming, rather than swapping
     the page for the word "Loading…" and reflowing everything twice (§B4). */
  if (loading || !ready) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <LoadingRegion label="Loading your applications">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <div className="mt-8">
            <CardListSkeleton />
          </div>
        </LoadingRegion>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      {/* Navigation and sign-out live in the app shell now — this page used to
          build its own unlabelled nav alongside the shell's (§B1). */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink to-brand-blue-deep p-6 text-ink-inverse shadow-e2 sm:p-8">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
              Student Portal
            </p>
            <h1 className="mt-1 font-display text-h1 text-ink-inverse">
              Hello, {session?.user.first_name || "there"}
            </h1>
            <p className="mt-1.5 text-sm text-ink-inverse/80">
              {applications.length === 0
                ? "You haven't started an application yet."
                : `${applications.length} application${applications.length === 1 ? "" : "s"} in progress.`}
            </p>
          </div>
          <Link href="/applications/new">
            <Button variant="primary" className="shadow-e1">
              Add a school
            </Button>
          </Link>
        </div>
      </header>

      {!session?.user.email_verified_at && (
        <div className="mt-6">
          <Alert tone="info">
            Confirm your email address so we can send you document updates. Check your inbox for the
            link we sent when you signed up.
            <span className="mt-2 block" aria-live="polite">
              {resendState === "sent" ? (
                <span className="font-medium">
                  Sent. Check your inbox — the link expires in one hour.
                </span>
              ) : resendState === "failed" ? (
                <span className="font-medium">
                  We couldn&apos;t send it just now. Try again in a few minutes.
                </span>
              ) : (
                <button
                  type="button"
                  onClick={resend}
                  disabled={resendState === "sending"}
                  className="underline underline-offset-2 disabled:opacity-60"
                >
                  {resendState === "sending" ? "Sending…" : "Send the link again"}
                </button>
              )}
            </span>
          </Alert>
        </div>
      )}

      {error && (
        <div className="mt-6">
          <Alert>{error}</Alert>
        </div>
      )}

      <section className="mt-10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">My applications</h2>
          <Link href="/applications/new">
            <Button variant="secondary">Add a school</Button>
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-field-line bg-surface p-10 text-center shadow-e1">
            <p className="text-sm text-muted">
              Pick a school and we&apos;ll build your document checklist from its actual
              requirements.
            </p>
            <Link href="/applications/new" className="mt-5 inline-block">
              <Button>Choose a school</Button>
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {applications.map((application) => (
              <li key={application.id}>
                <Link
                  href={`/applications/${application.id}`}
                  className="block h-full rounded-2xl border border-line bg-surface p-6 shadow-e1 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-e2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-ink">{application.school_name}</h3>
                      <p className="mt-0.5 text-sm text-muted">
                        {application.programme_name}
                        {application.intake && ` · ${application.intake}`}
                      </p>
                    </div>
                    <span className="rounded-full bg-sunken px-2.5 py-1 text-xs font-semibold text-muted">
                      {application.status_display}
                    </span>
                  </div>

                  {application.checklist ? (
                    <div className="mt-5">
                      <ProgressBar
                        percent={application.checklist.percent_complete}
                        label={`${application.checklist.verified_count} of ${application.checklist.required_count} documents verified`}
                      />
                    </div>
                  ) : (
                    <p className="mt-5 text-xs text-subtle">Your checklist is being prepared.</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
