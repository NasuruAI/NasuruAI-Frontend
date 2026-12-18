"use client";

/**
 * The visa guide (web.md §11.5, web-build F12): a route's steps with
 * checkboxes (the embedded document checklist) and grounded Q&A — the exact
 * same two panels Routes' own detail page shows (F7), reused here.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Compass, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouteDetail } from "@/lib/ai/routes";
import { useEligibility } from "@/lib/ai/onboarding";
import { ChecklistPanel, GuideQA } from "./RouteGuide";
import { PageHeader } from "../PageHeader";
import { COUNTRY_NAMES } from "../Flag";

export function VisaGuidePicker() {
  const eligibility = useEligibility(true);
  const results = eligibility.data?.results ?? [];

  if (eligibility.isPending) return <Skeleton className="h-40" />;
  if (!results.length) {
    return (
      <Empty>
        <EmptyMedia>
          <Compass aria-hidden />
        </EmptyMedia>
        <EmptyTitle>No routes yet</EmptyTitle>
        <EmptyDescription>
          Finish onboarding to see routes you can get a visa guide for.
        </EmptyDescription>
      </Empty>
    );
  }
  return (
    <div>
      <PageHeader
        eyebrow="Plan your move"
        title="Visa guide"
        lead="Choose a route for its steps and grounded Q&A."
      />
      <ul className="mt-6 divide-y divide-line rounded-r-md border border-line">
        {results.map((result) => (
          <li key={result.route.code}>
            <Link
              href={`/ai/visa/${result.route.code}`}
              className="flex items-center justify-between gap-3 p-4 hover:bg-sunken"
            >
              <span>
                <span className="font-semibold text-ink">{result.route.name}</span>
                <span className="ml-2 text-body-s text-muted">
                  {COUNTRY_NAMES[result.route.country] ?? result.route.country}
                </span>
              </span>
              <ShieldCheck aria-hidden className="size-4 shrink-0 text-subtle" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VisaGuideView({ code }: { code: string }) {
  const route = useRouteDetail(code);

  if (route.isPending) return <Skeleton className="h-60" />;
  if (route.isError || !route.data) {
    return <ErrorToast title="We couldn't find that route." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/ai/visa" className="text-body-s text-muted hover:text-ink">
          ← Visa guide
        </Link>
        <PageHeader
          title={route.data.name}
          lead={COUNTRY_NAMES[route.data.country] ?? route.data.country}
          className="mt-1 mb-0"
        />
      </div>

      <section>
        <h2 className="text-h3 text-ink">Your steps</h2>
        <div className="mt-3">
          <ChecklistPanel code={code} />
        </div>
      </section>

      <GuideQA code={code} />
    </div>
  );
}
