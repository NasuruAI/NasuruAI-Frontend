"use client";

import { Alert, AlertAction, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Badge } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { ChevronRight, ClipboardCheck, Plus } from "lucide-react";
import Link from "next/link";
import { useMyApplications } from "@/lib/ai/my-application";
import type { Application } from "@/types";
import { PageHeader } from "../PageHeader";

function SchoolMark({ application }: { application: Application }) {
  if (application.school_logo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- third-party logos, any host
      <img
        src={application.school_logo_url}
        alt=""
        className="size-12 shrink-0 rounded-r-md border border-line bg-white object-contain p-1"
      />
    );
  }
  const initials = application.school_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className="flex size-12 shrink-0 items-center justify-center rounded-r-md border border-line bg-sunken font-semibold text-muted"
    >
      {initials}
    </span>
  );
}

/**
 * Every application the student has started, each linking to its page with
 * the checklist. Shared by /ai/my-application and Study's "My applications"
 * tab. ``empty`` replaces the default empty state's call to action.
 */
export function ApplicationsList({ empty }: { empty?: React.ReactNode }) {
  const applications = useMyApplications();
  const results = applications.data?.results ?? [];

  if (applications.isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading your applications">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }
  if (applications.isError) {
    return (
      <>
        <ErrorToast title="We couldn't load your applications." />
        <Alert variant="danger">
          <AlertTitle>{"We couldn't load your applications."}</AlertTitle>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={() => void applications.refetch()}>
              Try again
            </Button>
          </AlertAction>
        </Alert>
      </>
    );
  }
  if (!results.length) {
    return (
      <Empty>
        <EmptyMedia>
          <ClipboardCheck />
        </EmptyMedia>
        <EmptyTitle>No applications yet</EmptyTitle>
        <EmptyDescription>
          {empty ?? "Add a school to get a checklist built from its actual requirements."}
        </EmptyDescription>
      </Empty>
    );
  }
  return (
    <ol className="space-y-3" aria-label="Your applications">
      {results.map((application) => (
        <li key={application.id}>
          <Link
            href={`/ai/my-application/${application.id}`}
            className="flex items-start gap-4 rounded-r-md border border-line bg-surface p-4 transition-shadow duration-m-fast hover:shadow-e1 md:p-5"
          >
            <SchoolMark application={application} />
            <div className="min-w-0 flex-1">
              <p className="text-body-s text-muted">
                {application.school_name}
                {application.school_city && ` · ${application.school_city}`}
              </p>
              <h2 className="font-display text-h3 text-balance text-ink">
                {application.programme_name || application.school_name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-body-s text-muted">
                {application.intake && <span>Intake: {application.intake}</span>}
                <Badge variant="neutral">{application.status_display}</Badge>
              </div>
              {application.checklist && (
                <div className="mt-3">
                  <Progress
                    value={application.checklist.verified_count}
                    max={Math.max(application.checklist.required_count, 1)}
                    label={`${application.checklist.verified_count} of ${application.checklist.required_count} required documents verified`}
                  />
                </div>
              )}
            </div>
            <ChevronRight aria-hidden className="mt-1 size-5 shrink-0 text-subtle" />
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** /ai/my-application (plan §8): every school you've applied to through the
 * agency, with its staff-reviewed checklist — distinct from Track's
 * self-serve board. */
export function MyApplicationsView() {
  return (
    <>
      <PageHeader
        eyebrow="My application"
        title="Your schools and checklists"
        lead="Every school you've applied to through us, with the checklist your counsellor keeps reviewed."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/ai/my-application/new">
              <Plus aria-hidden className="size-4" />
              Add a school
            </Link>
          </Button>
        }
      />
      <ApplicationsList />
    </>
  );
}
