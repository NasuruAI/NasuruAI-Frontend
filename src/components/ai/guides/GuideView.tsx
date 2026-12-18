"use client";

import { Alert, AlertTitle } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ai, unwrap } from "@/lib/ai/client";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { ApiError } from "@/lib/api";
import type { components } from "@/lib/ai/schema";

type RouteDetail = components["schemas"]["RouteDetail"];
type Requirement = {
  key: string;
  description: string;
  value?: unknown;
  unit?: string;
  source_name?: string;
  source_url?: string;
  is_stale?: boolean;
};

const COUNTRY_NAME: Record<string, string> = {
  DE: "Germany",
  GB: "United Kingdom",
  CA: "Canada",
  IE: "Ireland",
  NL: "Netherlands",
  CH: "Switzerland",
  US: "United States",
};

function useGuide(code: string) {
  return useQuery({
    queryKey: ["ai", "guide", code],
    queryFn: () =>
      unwrap(
        ai.GET("/api/ai/v1/routes/{route_code}/", { params: { path: { route_code: code } } }),
      ) as unknown as Promise<RouteDetail>,
    retry: false,
  });
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <main id="main" className="mx-auto max-w-3xl px-4 py-12 lg:py-16">
        {children}
      </main>
    </div>
  );
}

export function GuideView({ code }: { code: string }) {
  const guide = useGuide(code);

  if (guide.isPending) {
    return (
      <Shell>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="mt-4 h-40" />
      </Shell>
    );
  }
  if (guide.isError) {
    const missing = guide.error instanceof ApiError && guide.error.status === 404;
    return (
      <Shell>
        <h1 className="font-display text-h2">
          {missing ? "Route not found" : "We couldn't load this guide"}
        </h1>
        <p className="mt-2 text-body text-muted">
          {missing ? "This route may have been renamed or retired." : "Try again in a moment."}
        </p>
        <Link
          href="/ai/tools/eligibility"
          className="mt-4 inline-block font-semibold text-accent hover:underline"
        >
          Check which routes you qualify for
        </Link>
      </Shell>
    );
  }

  const route = guide.data;
  const requirements = (route.requirements ?? []) as Requirement[];
  const photo = COUNTRY_PHOTO[route.country];
  const countryLabel = COUNTRY_NAME[route.country] ?? route.country;

  return (
    <Shell>
      {photo ? (
        <div className="relative mb-6 overflow-hidden rounded-r-lg shadow-e1">
          <div className="relative aspect-[16/9] w-full sm:aspect-[24/7]">
            <Image
              src={photo}
              alt=""
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover"
              priority
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
            />
            <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
              <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
                {countryLabel} · route guide
              </p>
              <h1 className="mt-1.5 font-display text-display-l text-balance leading-[1.05] text-ink-inverse">
                {route.name}
              </h1>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
            {countryLabel} · route guide
          </p>
          <h1 className="mt-2 font-display text-display-xl text-balance leading-[1.05]">
            {route.name}
          </h1>
        </>
      )}
      {route.summary && <p className="mt-4 text-body-l text-muted">{route.summary}</p>}
      <p className="mt-3 text-body-s text-subtle">
        {[
          route.leads_to_pr ? "Can lead to permanent residence" : null,
          route.typical_months_to_arrival
            ? `about ${route.typical_months_to_arrival} months`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>

      <section className="mt-10" aria-label="Requirements">
        <h2 className="font-display text-h3">What it takes</h2>
        {requirements.length === 0 ? (
          <Alert className="mt-3">
            <AlertTitle>{"Requirements for this route aren't published yet."}</AlertTitle>
          </Alert>
        ) : (
          <ul className="mt-4 space-y-3">
            {requirements.map((req) => (
              <li key={req.key} className="rounded-r-md border border-line bg-surface p-4">
                <p className="text-body text-ink">{req.description}</p>
                {req.source_url && (
                  <a
                    href={req.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-caption font-semibold text-accent hover:underline"
                  >
                    {req.source_name || "Official source"}
                    <ExternalLink aria-hidden className="size-3" />
                    {req.is_stale && <span className="ml-1 text-warning">· awaiting re-check</span>}
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {route.leads_to.length > 0 && (
        <section className="mt-8" aria-label="Leads to">
          <h2 className="font-display text-h3">Where it can lead</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {route.leads_to.map((next) => (
              <Link
                key={next.code}
                href={`/ai/guides/${next.code}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-body-s font-semibold hover:border-line-strong"
              >
                {next.name}
                <ArrowRight
                  aria-hidden
                  className="size-4 text-muted transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10">
        <Button asChild variant="outline" size="lg">
          <Link href="/ai/tools/eligibility">Check if I qualify — free</Link>
        </Button>
      </div>
    </Shell>
  );
}
