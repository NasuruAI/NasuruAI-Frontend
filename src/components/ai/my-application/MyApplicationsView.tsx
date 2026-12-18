"use client";

import { Alert, AlertAction, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { ClipboardCheck, Plus } from "lucide-react";
import Link from "next/link";
import { useMyApplications } from "@/lib/ai/my-application";
import { PageHeader } from "../PageHeader";

/** /ai/my-application (plan §8): every school you've applied to through the
 * agency, with its staff-reviewed checklist — distinct from Track's
 * self-serve board. */
export function MyApplicationsView() {
  const applications = useMyApplications();
  const results = applications.data?.results ?? [];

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

      {applications.isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading your applications">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : applications.isError ? (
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
      ) : !results.length ? (
        <Empty>
          <EmptyMedia>
            <ClipboardCheck />
          </EmptyMedia>
          <EmptyTitle>No schools yet</EmptyTitle>
          <EmptyDescription>
            Add a school to get a checklist built from its actual requirements.
          </EmptyDescription>
        </Empty>
      ) : (
        <ol className="space-y-3" aria-label="Your applications">
          {results.map((application) => (
            <li key={application.id}>
              <Link
                href={`/ai/my-application/${application.id}`}
                className="block rounded-r-md border border-line bg-surface p-5 transition-shadow duration-m-fast hover:shadow-e1"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-h3 text-ink">{application.school_name}</h2>
                    <p className="text-body-s text-muted">
                      {application.programme_name}
                      {application.intake && ` · ${application.intake}`} ·{" "}
                      {application.status_display}
                    </p>
                  </div>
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
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
