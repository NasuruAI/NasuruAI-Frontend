"use client";

import { Alert, AlertAction, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { History } from "lucide-react";
import { useRuleChanges } from "@/lib/ai/shell";
import { ChangeList } from "./RouteView";

/** /ai/changes/mine: every result of yours that moved, and why (M1-13). */
export function ChangesView() {
  const changes = useRuleChanges();
  return (
    <>
      <h1 className="font-display text-h1 text-ink">Changes that affected you</h1>
      <p className="mt-2 mb-6 text-body-l text-muted">
        When a rule changes or you change your profile, your results are worked out again. Every
        result that moved is listed here, newest first.
      </p>
      {changes.isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : changes.isError ? (
        <>
          <ErrorToast title="We couldn't load your changes." />
          <Alert variant="danger">
            <AlertTitle>{"We couldn't load your changes."}</AlertTitle>
            <AlertAction>
              <Button size="sm" variant="outline" onClick={() => void changes.refetch()}>
                Try again
              </Button>
            </AlertAction>
          </Alert>
        </>
      ) : !changes.data.length ? (
        <Empty>
          <EmptyMedia>
            <History />
          </EmptyMedia>
          <EmptyTitle>Nothing has changed yet</EmptyTitle>
          <EmptyDescription>
            When a rule change moves one of your results, you&apos;ll see it here and in your
            notifications.
          </EmptyDescription>
        </Empty>
      ) : (
        <ChangeList changes={changes.data} showRoute />
      )}
    </>
  );
}
