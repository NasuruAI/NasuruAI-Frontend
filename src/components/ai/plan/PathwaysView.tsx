"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { ArrowLeft, Compass, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";
import { ApiError } from "@/lib/api";
import type { Pathway } from "@/lib/ai/onboarding";
import { costLines, useAllPathways, useChoosePlan, usePlan } from "@/lib/ai/plan";
import { PageHeader } from "../PageHeader";

import { PathwayCard } from "../evidence/cards";
import { CostBreakdown } from "../evidence/Money";
import type { TimelineStep } from "../evidence/Progress";
import { toast } from "sonner";

function steps(pathway: Pathway, chosen: boolean): TimelineStep[] {
  return pathway.steps.map((step, index) => ({
    title: step.name,
    when: step.months ? `about ${step.months} months` : undefined,
    status: chosen && index === 0 ? "current" : "future",
    leadsToPr: step.leads_to_pr,
  }));
}

const FAMILY_WORD: Record<string, string> = {
  work: "work",
  talent: "talent",
  study: "study",
  post_study: "post-study work",
  vocational: "vocational training",
  job_seeker: "job-seeking",
  family: "family",
  permanent: "settlement",
};

/** A one-line, honest summary of what the pathway is — the card's excerpt. */
function excerptFor(pathway: Pathway): string {
  const first = pathway.steps[0];
  const last = pathway.steps[pathway.steps.length - 1];
  const word = FAMILY_WORD[first?.family ?? ""] ?? "relocation";
  const journey =
    pathway.steps.length > 1
      ? `Start on ${first.name}, then move to ${last.name}.`
      : `${first?.name ?? pathway.title}, a ${word} route.`;
  const pr = pathway.leads_to_pr
    ? "It can lead to permanent residence"
    : "It's a temporary stay, renewable";
  const time = pathway.months_to_arrival
    ? `, with about ${pathway.months_to_arrival} months to arrive.`
    : ".";
  return `${journey} ${pr}${time}`;
}

/** The cost breakdown shown in the bottom sheet, with its three honest states. */
function PathwayCostBody({ pathway }: { pathway: Pathway }) {
  const lines = costLines(pathway.cost.items);
  const hasItems = (pathway.cost.items?.length ?? 0) > 0;
  if (lines.length > 0) {
    return (
      <>
        <CostBreakdown lines={lines} />
        {pathway.cost.complete === false && (
          <p className="mt-4 flex items-start gap-1.5 text-body-s text-muted">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            Some steps aren&apos;t priced yet, so this total is a floor — the real cost can only be
            higher.
          </p>
        )}
      </>
    );
  }
  if (hasItems) {
    return (
      <p className="flex items-start gap-1.5 text-body-s text-muted">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        We have this pathway&apos;s costs, but couldn&apos;t convert them to naira just now. Check
        back shortly.
      </p>
    );
  }
  return (
    <p className="text-body-s text-muted">Our researchers haven&apos;t priced this pathway yet.</p>
  );
}

/** Every pathway open to you, with what each costs, and "Make this my plan" (web.md §5). */
export function PathwaysView() {
  const router = useRouter();
  const pathways = useAllPathways();
  const plan = usePlan();
  const choose = useChoosePlan();
  const [error, setError] = useState<string | null>(null);
  const [costFor, setCostFor] = useState<Pathway | null>(null);
  const current = plan.data?.plan?.codes.join(">") ?? null;

  function pick(pathway: Pathway) {
    setError(null);
    choose.mutate(pathway.codes, {
      onSuccess: () => {
        toast(`Your plan is now ${pathway.title}.`);
        router.push("/ai/plan");
      },
      onError: (err) =>
        setError(err instanceof ApiError ? err.message : "That didn't save. Try again."),
    });
  }

  return (
    <>
      <Link
        href="/ai/plan"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> Your plan
      </Link>
      <PageHeader
        eyebrow="Plan your move"
        title="Your pathways"
        lead="Every route or combination of routes open to you, best first. Costs are in naira at today's rate, with where each figure comes from."
      />
      {error && <ErrorToast title={error} />}
      {pathways.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : pathways.isError ? (
        <ErrorToast title="We couldn't load your pathways. Reload the page to try again." />
      ) : !pathways.data?.length ? (
        <Empty>
          <EmptyMedia>
            <Compass />
          </EmptyMedia>
          <EmptyTitle>No pathways open yet</EmptyTitle>
          <EmptyDescription>
            Nothing in your destination is open to you right now. Your route pages show what&apos;s
            missing and how to close it.
          </EmptyDescription>
        </Empty>
      ) : (
        <>
          <h2 className="sr-only">Pathways, best first</h2>
          <ol className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pathways.data.map((pathway, index) => {
              const chosen = pathway.codes.join(">") === current;
              const spend = Number(pathway.cost.spend_ngn ?? 0);
              return (
                <li key={pathway.codes.join(">")} className="h-full">
                  <PathwayCard
                    rank={index + 1}
                    title={pathway.title}
                    excerpt={excerptFor(pathway)}
                    family={pathway.steps[0]?.family}
                    country={pathway.steps[0]?.country}
                    steps={steps(pathway, chosen)}
                    naira={spend > 0 || pathway.cost.complete ? spend : null}
                    months={pathway.months_to_arrival ?? 0}
                    leadsToPr={pathway.leads_to_pr}
                    probability={pathway.band}
                    chosen={chosen}
                    recommended={index === 0}
                    onChoose={() => pick(pathway)}
                    onCostBreakdown={() => setCostFor(pathway)}
                  />
                </li>
              );
            })}
          </ol>
          <Sheet
            open={costFor !== null}
            onOpenChange={(next) => {
              if (!next) setCostFor(null);
            }}
          >
            <SheetContent side="right" className="w-full gap-0 sm:max-w-[400px]">
              <SheetHeader className="border-b border-border">
                <SheetTitle className="font-display text-h3">What it costs</SheetTitle>
                <SheetDescription>{costFor?.title}</SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-4 py-4">
                {costFor && <PathwayCostBody pathway={costFor} />}
              </div>
            </SheetContent>
          </Sheet>
        </>
      )}
    </>
  );
}
