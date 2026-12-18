"use client";

import Link from "next/link";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Compass, Share2, Shuffle } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { resumeStep, stepHref, useOccupation } from "@/lib/ai/onboarding";
import {
  arrivalMonth,
  nextOpenTodo,
  type Todo,
  useConfirmRequirement,
  usePlan,
} from "@/lib/ai/plan";
import { useMe } from "@/lib/ai/shell";
import { formatNaira } from "../evidence/format";
import { Timeline, type TimelineStep } from "../evidence/Progress";
import type { ConfirmPayload } from "./ConfirmRequirementDialog";
import { NextStepHero } from "./NextStepHero";
import { PlanHero } from "./ReadinessHeader";
import { AllClear, RequirementCard } from "./RequirementCard";
import { toast } from "sonner";

// Kept out of the first-visit bundle (the Plan route guards a transfer budget,
// web.md §15): the confirm and share modals open only on a click, and the
// attention rail is data-driven and below the requirements — both already
// render their own loading state.
const ConfirmRequirementDialog = dynamic(() =>
  import("./ConfirmRequirementDialog").then((m) => m.ConfirmRequirementDialog),
);
const ShareDialog = dynamic(() => import("./ShareDialog").then((m) => m.ShareDialog));
const DeadlinesPanel = dynamic(() => import("./Panels").then((m) => m.DeadlinesPanel), {
  loading: () => <Skeleton className="h-40 w-full" />,
});
const AlertsPanel = dynamic(() => import("./Panels").then((m) => m.AlertsPanel), {
  loading: () => <Skeleton className="h-40 w-full" />,
});

/** "Continue where you left off" while onboarding isn't finished (web.md §4). */
function ContinueOnboarding() {
  const me = useMe();
  const occupation = useOccupation();
  if (!me.data || me.data.onboarding_completed_at || occupation.isPending) return null;
  const step = resumeStep(me.data, Boolean(occupation.data));
  if (step === "done") return null;
  return (
    <Alert className="mb-6">
      <AlertTitle>Continue where you left off</AlertTitle>
      <AlertDescription>A few more minutes and your results and plan are ready.</AlertDescription>
      <AlertAction>
        <Button asChild size="sm">
          <Link href={stepHref(step)}>Continue</Link>
        </Button>
      </AlertAction>
    </Alert>
  );
}

export function PlanView() {
  const me = useMe();
  const plan = usePlan();
  const confirm = useConfirmRequirement();
  const [sharing, setSharing] = useState(false);
  const [confirming, setConfirming] = useState<Todo | null>(null);

  function submitConfirm(todo: Todo, payload: ConfirmPayload) {
    confirm
      .mutateAsync({
        todo,
        done: true,
        confirmedVia: payload.confirmedVia,
        evidenceDocumentId: payload.evidenceDocumentId,
        evidenceNote: payload.evidenceNote,
      })
      .then(() => {
        setConfirming(null);
        toast(`Confirmed: ${todo.title}`);
      })
      .catch((err: unknown) =>
        toast.error(
          err instanceof Error ? err.message : "That didn't save. Check your connection.",
        ),
      );
  }

  if (plan.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading your plan" className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (plan.isError) {
    return (
      <>
        <ErrorToast title="We couldn't load your plan.">
          Check your connection. Nothing you saved is lost.
        </ErrorToast>
        <Alert variant="danger">
          <AlertTitle>{"We couldn't load your plan."}</AlertTitle>
          <AlertDescription>Check your connection. Nothing you saved is lost.</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={() => void plan.refetch()}>
              Try again
            </Button>
          </AlertAction>
        </Alert>
      </>
    );
  }

  const { plan: chosen, todos, share } = plan.data;
  const pathway = chosen?.pathway ?? null;

  if (!chosen) {
    const finished = Boolean(me.data?.onboarding_completed_at);
    return (
      <>
        <ContinueOnboarding />
        <Empty>
          <EmptyMedia>
            <Compass />
          </EmptyMedia>
          <EmptyTitle>{"You haven't chosen a pathway yet"}</EmptyTitle>
          <EmptyDescription>
            {finished
              ? "Pick one of your pathways and we'll turn it into steps with dates."
              : "Finish getting started and we'll suggest the pathways open to you."}
          </EmptyDescription>
          {finished ? (
            <EmptyContent>
              <Button asChild>
                <Link href="/ai/plan/pathways">Choose a pathway</Link>
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      </>
    );
  }

  const steps: TimelineStep[] = (pathway?.steps ?? []).map((step, index) => ({
    title: step.name,
    when: step.months ? `about ${step.months} months` : undefined,
    status: index === 0 ? "current" : "future",
    leadsToPr: step.leads_to_pr,
  }));
  // route code → step name, so each requirement can say which step it unblocks.
  const stepNames = new Map((pathway?.steps ?? []).map((step) => [step.code, step.name]));
  const currentStepName = pathway?.steps?.[0]?.name;
  const nameFor = (todo: Todo) => stepNames.get(todo.route_code) ?? currentStepName;

  const open = todos.filter((todo) => todo.status === "open");
  const done = todos.filter((todo) => todo.status === "done");
  const resolved = todos.filter((todo) => todo.status === "resolved");
  const next = nextOpenTodo(todos);

  const spend = Number(pathway?.cost.spend_ngn ?? 0);
  const chips = [
    spend > 0 ? `≈ ${formatNaira(spend, { short: true })}` : "Cost not priced yet",
    pathway?.months_to_arrival ? `Arrive ${arrivalMonth(pathway.months_to_arrival)}` : null,
    pathway ? (pathway.leads_to_pr ? "Leads to PR" : "Temporary stay") : null,
  ].filter((chip): chip is string => Boolean(chip));

  return (
    <>
      <ContinueOnboarding />
      <PlanHero
        title={pathway?.title ?? chosen.codes.join(" → ")}
        chips={chips}
        todos={todos}
        stepName={currentStepName}
        country={me.data?.destination ?? undefined}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/ai/plan/pathways">
                <Shuffle aria-hidden className="size-4" />
                Switch plan
              </Link>
            </Button>
            <Button size="sm" variant="outline" onClick={() => setSharing(true)}>
              <Share2 aria-hidden className="size-4" />
              Share with family
            </Button>
          </>
        }
      />

      {chosen.needs_replanning && (
        <Alert variant="warning" className="mb-6">
          <AlertTitle>This plan no longer works as it is</AlertTitle>
          <AlertDescription>
            A rule or your profile changed, so these routes no longer line up. Your to-dos are kept.
          </AlertDescription>
          <AlertAction>
            <Button asChild size="sm">
              <Link href="/ai/plan/pathways">Choose again</Link>
            </Button>
          </AlertAction>
        </Alert>
      )}

      {/* Only show the route map when there's more than one step to show. */}
      {steps.length > 1 && (
        <section
          aria-label="Pathway"
          className="mb-8 rounded-r-lg border border-line bg-surface p-5 shadow-e1"
        >
          <div className="hidden lg:block">
            <Timeline steps={steps} orientation="horizontal" />
          </div>
          <div className="lg:hidden">
            <Timeline steps={steps} />
          </div>
        </section>
      )}

      {next && (
        <NextStepHero
          todo={next}
          todos={todos}
          stepName={nameFor(next)}
          onConfirm={setConfirming}
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="todos-heading" className="min-w-0">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="todos-heading" className="font-display text-h3 text-ink">
              Requirements
            </h2>
            {open.length > 0 && (
              <span className="text-body-s text-muted">
                {open.length} to do{done.length > 0 ? ` · ${done.length} done` : ""}
              </span>
            )}
          </div>
          {open.length > 0 ? (
            <ul className="space-y-3">
              {open.map((todo) => (
                <li key={todo.id}>
                  <RequirementCard todo={todo} stepName={nameFor(todo)} onConfirm={setConfirming} />
                </li>
              ))}
            </ul>
          ) : (
            <AllClear />
          )}

          {done.length > 0 && (
            <details className="mt-4 rounded-r-md border border-line" open={open.length === 0}>
              <summary className="cursor-pointer px-4 py-3 text-body-s font-semibold text-muted">
                Confirmed ({done.length})
              </summary>
              <ul className="space-y-3 p-4 pt-0">
                {done.map((todo) => (
                  <li key={todo.id}>
                    <RequirementCard
                      todo={todo}
                      stepName={nameFor(todo)}
                      onConfirm={setConfirming}
                    />
                  </li>
                ))}
              </ul>
            </details>
          )}

          {resolved.length > 0 && (
            <details className="mt-3 rounded-r-md border border-line">
              <summary className="cursor-pointer px-4 py-3 text-body-s font-semibold text-muted">
                No longer needed ({resolved.length})
              </summary>
              <ul className="space-y-2 px-4 pb-3 text-body-s text-muted">
                {resolved.map((todo) => (
                  <li key={todo.id}>{todo.title}</li>
                ))}
              </ul>
            </details>
          )}
        </section>

        <aside aria-label="Needs attention" className="space-y-4">
          <DeadlinesPanel />
          <AlertsPanel />
        </aside>
      </div>

      {confirming && (
        <ConfirmRequirementDialog
          open
          todo={confirming}
          pending={confirm.isPending}
          onClose={() => setConfirming(null)}
          onConfirm={(payload) => submitConfirm(confirming, payload)}
        />
      )}

      {sharing && (
        <ShareDialog
          open
          onClose={() => setSharing(false)}
          share={share}
          name={me.data?.first_name || "My"}
        />
      )}
    </>
  );
}
