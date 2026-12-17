"use client";

import {
  ArrowLeft,
  Check,
  CircleCheck,
  CircleDashed,
  CircleHelp,
  CircleX,
  Flag as FlagIcon,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/ui/tabs";
import { ApiError } from "@/lib/api";
import { usePlan } from "@/lib/ai/plan";
import {
  isGate,
  type PublicRule,
  type TraceLine,
  type TraceRule,
  useAddTodo,
  useEligibilityDetail,
  useRouteDetail,
} from "@/lib/ai/routes";
import { useRuleChanges } from "@/lib/ai/shell";
import { Button } from "../Button";
import { ChecklistPanel, GuideQA } from "../guidance/RouteGuide";
import { cx } from "../cx";
import { formatDate } from "../evidence/format";
import { DiffView, SourceLine } from "../evidence/Source";
import { StatusPill, type StatusKind } from "../evidence/Status";
import { EmptyState, InlineAlert, Skeleton } from "../feedback";
import { toast } from "sonner";

type Tab = "requirements" | "gaps" | "checklist" | "guide" | "changes";

const STATUSES = new Set(["eligible", "eligible_if", "not_eligible", "blocked"]);

/** A value a rule read or needs, as a person would write it. */
export function formatValue(value: unknown, unit = ""): string {
  if (value === null || value === undefined || value === "") return "Not known";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return `${value.toLocaleString("en-GB")}${unit ? ` ${unit}` : ""}`;
  if (Array.isArray(value)) return value.map((item) => formatValue(item)).join(", ");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${humanise(key)}: ${formatValue(item)}`)
      .join("; ");
  }
  return `${String(value)}${unit ? ` ${unit}` : ""}`;
}

/** "english_level" -> "English level"; "profile.age" -> "Age". */
export function humanise(key: string): string {
  const last = key.split(".").pop() ?? key;
  const words = last.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const OUTCOME = {
  pass: { Icon: CircleCheck, word: "Met", className: "text-success" },
  fail: { Icon: CircleX, word: "Not met", className: "text-danger" },
  unknown: { Icon: CircleHelp, word: "Not known yet", className: "text-warning" },
} as const;

function Outcome({ outcome }: { outcome: TraceRule["outcome"] }) {
  const { Icon, word, className } = OUTCOME[outcome];
  return (
    <span className={cx("inline-flex items-center gap-1.5 font-semibold", className)}>
      <Icon aria-hidden className="size-4 shrink-0" />
      {word}
    </span>
  );
}

function Requirements({ trace, rules }: { trace: TraceLine[] | null; rules: PublicRule[] }) {
  const lines = trace?.filter((line): line is TraceRule => !isGate(line)) ?? null;
  const gates = trace?.filter(isGate) ?? [];
  if (!lines && !rules.length) {
    return (
      <p className="text-body text-muted">
        This route&apos;s rules haven&apos;t been published yet.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      {gates.map((gate) => (
        <InlineAlert
          key={gate.gate}
          tone={gate.effect === "blocked" ? "danger" : "warning"}
          title={
            gate.effect === "blocked" ? "Closed to your nationality" : "A nationality rule applies"
          }
        >
          {gate.note}
          <SourceLine
            className="mt-1"
            source={{
              name: gate.source_name,
              url: gate.source_url,
              checkedOn: gate.verified_at,
              stale: gate.is_stale,
            }}
          />
        </InlineAlert>
      ))}
      <div className="relative overflow-x-auto rounded-r-md border border-line">
        <table className="w-full min-w-[40rem] text-left text-body-s">
          <caption className="sr-only">
            Each requirement, your value and whether you meet it
          </caption>
          <thead className="bg-sunken text-muted">
            <tr>
              <th scope="col" className="px-4 py-2 font-semibold">
                Requirement
              </th>
              {lines && (
                <th scope="col" className="px-4 py-2 font-semibold">
                  You
                </th>
              )}
              {lines && (
                <th scope="col" className="px-4 py-2 font-semibold">
                  Result
                </th>
              )}
              <th scope="col" className="px-4 py-2 font-semibold">
                Source
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(lines ?? rules).map((rule) => (
              <tr key={rule.key} className="align-top">
                <td className="px-4 py-3 text-ink">
                  <span className="block">{rule.description}</span>
                  {rule.value !== null && rule.value !== undefined && rule.value !== "" && (
                    <span className="mt-0.5 block text-caption text-muted">
                      Needs: {formatValue(rule.value, rule.unit)}
                    </span>
                  )}
                </td>
                {lines && (
                  <td className="px-4 py-3 text-ink">
                    {Object.keys((rule as TraceRule).inputs ?? {}).length
                      ? Object.entries((rule as TraceRule).inputs).map(([key, value]) => (
                          <span key={key} className="block">
                            <span className="text-muted">{humanise(key)}:</span>{" "}
                            {formatValue(value)}
                          </span>
                        ))
                      : "—"}
                  </td>
                )}
                {lines && (
                  <td className="px-4 py-3">
                    <Outcome outcome={(rule as TraceRule).outcome} />
                  </td>
                )}
                <td className="px-4 py-3">
                  <SourceLine
                    source={{
                      name: rule.source_name,
                      url: rule.source_url,
                      checkedOn: rule.verified_at,
                      stale: rule.is_stale,
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lines && lines.length > 0 && (
        <details className="rounded-r-md border border-line">
          <summary className="cursor-pointer px-4 py-3 text-body-s font-semibold text-accent">
            How we worked this out
          </summary>
          <div className="space-y-3 px-4 pb-4 text-body-s">
            <p className="text-muted">
              Each rule is checked against the details you confirmed. The same details and the same
              rules always give the same answer.
            </p>
            <ol className="space-y-2">
              {lines.map((line) => (
                <li key={line.version_id} className="rounded-r-sm bg-sunken p-3">
                  <p className="font-semibold text-ink">{line.description}</p>
                  <p className="text-muted">
                    Read{" "}
                    {Object.keys(line.inputs ?? {}).length
                      ? Object.entries(line.inputs)
                          .map(([key, value]) => `${humanise(key)} = ${formatValue(value)}`)
                          .join(", ")
                      : "nothing from your profile"}
                    ; compared with {formatValue(line.value, line.unit)}; result:{" "}
                    {OUTCOME[line.outcome].word.toLowerCase()}.
                  </p>
                  <p className="text-caption text-subtle">
                    Rule {line.key}, version {line.version_id.slice(0, 8)}, verified{" "}
                    {formatDate(line.verified_at)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </details>
      )}
    </div>
  );
}

function Gaps({
  code,
  gaps,
  status,
}: {
  code: string;
  gaps: { key: string; text: string; alternatives?: string[]; unknown?: boolean }[];
  status: string;
}) {
  const plan = usePlan();
  const add = useAddTodo();
  const [added, setAdded] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const keys = new Set((plan.data?.todos ?? []).map((todo) => todo.key));
  const inPlan = (key: string) =>
    added.has(key) || keys.has(`${code}:${key}`) || keys.has(`added:${code}:${key}`);
  const own = gaps.filter((gap) => gap.key !== "stale" && gap.key !== "rules_pending");

  if (!own.length) {
    return (
      <EmptyState
        icon={<CircleCheck />}
        title={status === "eligible" ? "No gaps" : "Nothing you can close"}
      >
        {status === "eligible"
          ? "You meet every requirement we check for this route."
          : status === "blocked"
            ? "This route is closed to your nationality, so there's nothing to add."
            : "What stands in the way can't be changed by you. The requirements tab says why."}
      </EmptyState>
    );
  }

  function addGap(gap: (typeof own)[number]) {
    setError(null);
    add.mutate(
      {
        key: `${code}:${gap.key}`,
        title: gap.text,
        detail: (gap.alternatives ?? []).join(" Or: "),
        route: code,
      },
      {
        onSuccess: () => {
          setAdded((current) => new Set(current).add(gap.key));
          toast(`Added to your plan: ${gap.text}`);
        },
        onError: (err) =>
          setError(err instanceof ApiError ? err.message : "That didn't save. Try again."),
      },
    );
  }

  return (
    <div className="space-y-3">
      {error && <InlineAlert tone="danger" title={error} />}
      {own.map((gap) => (
        <article key={gap.key} className="rounded-r-md border border-line p-4">
          <h2 className="flex items-start gap-2 font-semibold text-ink">
            <CircleDashed aria-hidden className="mt-0.5 size-4 shrink-0 text-info" />
            {gap.text}
          </h2>
          {gap.unknown && (
            <p className="mt-1 text-body-s text-muted">
              We don&apos;t know yet whether you meet this. Confirming the details it needs in your
              profile settles it.
            </p>
          )}
          {!!gap.alternatives?.length && (
            <p className="mt-1 text-body-s text-muted">Or: {gap.alternatives.join(" Or: ")}</p>
          )}
          <div className="mt-3">
            {inPlan(gap.key) ? (
              <p className="flex items-center gap-1.5 text-body-s font-semibold text-success">
                <Check aria-hidden className="size-4" /> In your plan
              </p>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                icon={<Plus aria-hidden className="size-4" />}
                loading={add.isPending && add.variables?.key === `${code}:${gap.key}`}
                onClick={() => addGap(gap)}
              >
                Add to plan
              </Button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function Changes({ code }: { code: string }) {
  const changes = useRuleChanges();
  const mine = (changes.data ?? []).filter((change) => change.route.code === code);
  if (changes.isPending) return <Skeleton className="h-24 w-full" />;
  if (!mine.length) {
    return <p className="text-body text-muted">Your result for this route hasn&apos;t changed.</p>;
  }
  return <ChangeList changes={mine} />;
}

/** Status moves, as DiffViews, newest first. */
export function ChangeList({
  changes,
  showRoute = false,
}: {
  changes: {
    id: string;
    route: { code: string; name: string };
    from_status: string;
    to_status: string;
    cause: string;
    created_at: string;
  }[];
  showRoute?: boolean;
}) {
  const pill = (status: string) =>
    STATUSES.has(status) ? (
      <StatusPill status={status as StatusKind} />
    ) : (
      <span>{status || "Not checked"}</span>
    );
  return (
    <ol className="space-y-3">
      {changes.map((change) => (
        <li key={change.id} className="rounded-r-md border border-line p-4">
          <p className="text-caption text-muted">
            {formatDate(change.created_at)} ·{" "}
            {change.cause === "rules" ? "A rule changed" : "Your profile changed"}
          </p>
          {showRoute && (
            <Link
              href={`/ai/routes/${change.route.code}`}
              className="mt-1 block font-semibold text-ink hover:underline hover:underline-offset-3"
            >
              {change.route.name}
            </Link>
          )}
          <div className="mt-2">
            <DiffView
              label="Result"
              before={pill(change.from_status)}
              after={pill(change.to_status)}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** /ai/routes/[routeId] (web.md §6.2). */
export function RouteView({ code }: { code: string }) {
  const detail = useEligibilityDetail(code);
  const route = useRouteDetail(code);
  const [tab, setTab] = useState<Tab>("requirements");

  if (route.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading the route" className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (route.isError) {
    return (
      <EmptyState icon={<CircleHelp />} title="We couldn't find that route">
        It may have been retired, or the link is wrong.{" "}
        <Link href="/ai/routes" className="text-accent underline underline-offset-3">
          See your routes
        </Link>
      </EmptyState>
    );
  }

  const info = route.data;
  const result = detail.data ?? null;
  const trace = result && Array.isArray(result.trace) ? (result.trace as TraceLine[]) : null;
  const gaps = result?.gaps ?? [];
  const openGaps = gaps.filter((gap) => gap.key !== "stale" && gap.key !== "rules_pending").length;
  const tabs = [
    { value: "requirements" as const, label: "Requirements" },
    { value: "gaps" as const, label: "Gaps", count: result ? openGaps : undefined },
    { value: "checklist" as const, label: "Checklist" },
    { value: "guide" as const, label: "Guide" },
    { value: "changes" as const, label: "Changes" },
  ];

  return (
    <>
      <Link
        href="/ai/routes"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> Your routes
      </Link>
      <header className="mb-6">
        <div className="flex flex-wrap items-start gap-3">
          <h1 className="font-display text-h1 text-balance text-ink">{info.name}</h1>
          {result && STATUSES.has(result.status) && (
            <StatusPill status={result.status as StatusKind} className="mt-2" />
          )}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-3 text-body text-muted">
          {info.typical_months_to_arrival ? (
            <span>About {info.typical_months_to_arrival} months to arrive</span>
          ) : null}
          {info.leads_to_pr && (
            <span className="inline-flex items-center gap-1 text-accent">
              <FlagIcon aria-hidden className="size-4" /> Leads to permanent residence
            </span>
          )}
        </p>
        {!result && (
          <p className="mt-2 text-body-s text-muted">
            This route isn&apos;t in your destination, so we show its rules without your results.
          </p>
        )}
        {result?.uses_stale_rules && (
          <InlineAlert tone="warning" title="Uses a rule awaiting a re-check" className="mt-3">
            A source changed and a researcher is checking it. The result may move.
          </InlineAlert>
        )}
      </header>

      <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)} className="gap-6">
        <TabsList
          variant="line"
          aria-label="Route details"
          className="w-full justify-start overflow-x-auto border-b border-border"
        >
          {tabs.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="flex-none px-3">
              {item.label}
              {item.count !== undefined && (
                <span className="rounded-full bg-secondary px-2 text-caption font-semibold text-muted tabular-nums">
                  {item.count}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="requirements">
          <Requirements
            trace={trace}
            rules={(info.requirements ?? []) as unknown as PublicRule[]}
          />
        </TabsContent>
        <TabsContent value="gaps">
          {result ? (
            <Gaps code={code} gaps={gaps} status={result.status} />
          ) : (
            <p className="text-body text-muted">
              Gaps are worked out for routes in your destination.
            </p>
          )}
        </TabsContent>
        <TabsContent value="checklist">
          <ChecklistPanel code={code} />
        </TabsContent>
        <TabsContent value="guide">
          <GuideQA code={code} summary={info.summary} />
        </TabsContent>
        <TabsContent value="changes">
          <Changes code={code} />
        </TabsContent>
      </Tabs>
    </>
  );
}
