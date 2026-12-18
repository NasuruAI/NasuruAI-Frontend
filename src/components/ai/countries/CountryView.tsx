"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ai, unwrap } from "@/lib/ai/client";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import type { components } from "@/lib/ai/schema";

type RouteSummary = components["schemas"]["RouteSummary"];

const COUNTRY_NAME: Record<string, string> = {
  DE: "Germany",
  GB: "the United Kingdom",
  CA: "Canada",
  IE: "Ireland",
  NL: "the Netherlands",
  CH: "Switzerland",
  US: "the United States",
};

const FAMILY_LABEL: Record<string, string> = {
  work: "Work",
  study: "Study",
  job_seeker: "Job seeker",
  family: "Family",
  business: "Business",
};

function useCountryRoutes(country: string) {
  return useQuery({
    queryKey: ["ai", "country-routes", country],
    queryFn: () =>
      unwrap(
        ai.GET("/api/ai/v1/routes/", { params: { query: { country } } }),
      ) as unknown as Promise<RouteSummary[]>,
  });
}

export function CountryView({ code }: { code: string }) {
  const country = code.toUpperCase();
  const routes = useCountryRoutes(country);
  const name = COUNTRY_NAME[country] ?? country;
  const rows = routes.data ?? [];
  const photo = COUNTRY_PHOTO[country];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <main id="main" className="mx-auto max-w-4xl px-4 py-12 lg:py-16">
        {photo ? (
          <div className="relative overflow-hidden rounded-r-lg shadow-e2">
            <div className="relative aspect-[16/9] w-full sm:aspect-[21/8]">
              <Image
                src={photo}
                alt=""
                fill
                sizes="(min-width: 896px) 896px, 100vw"
                className="object-cover"
                priority
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/20"
              />
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
              />
              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-9">
                <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
                  Country guide
                </p>
                <h1 className="mt-2 font-display text-display-xl text-balance leading-[1.05] text-ink-inverse">
                  Moving to {name}
                </h1>
                <p className="mt-3 max-w-xl text-body-l text-ink-inverse/85">
                  The legal routes in, checked against the official rules.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
              Country guide
            </p>
            <h1 className="mt-2 font-display text-display-xl text-balance leading-[1.05]">
              Moving to {name}
            </h1>
          </>
        )}
        <p className="mt-5 max-w-xl text-body-l text-muted">
          See what each route takes, then find out in two minutes which you qualify for.
        </p>

        <div className="mt-7">
          <Button asChild variant="outline" size="lg">
            <Link href="/ai/tools/eligibility">Check if I qualify — free</Link>
          </Button>
        </div>

        <section className="mt-10" aria-label="Routes">
          <h2 className="font-display text-h3">Routes to {name}</h2>
          {routes.isError ? (
            <ErrorToast title="We couldn't load the routes." />
          ) : routes.isPending ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : rows.length === 0 ? (
            <div className="mt-4">
              <Empty>
                <EmptyMedia>
                  <ArrowRight aria-hidden />
                </EmptyMedia>
                <EmptyTitle>No routes listed yet</EmptyTitle>
                <EmptyDescription>
                  We haven&rsquo;t published routes for this country yet.
                </EmptyDescription>
              </Empty>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {rows.map((route) => (
                <li key={route.code}>
                  <Link
                    href={`/ai/guides/${route.code}`}
                    className="group block h-full rounded-r-md border border-line bg-surface p-5 hover:border-line-strong"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-h4">{route.name}</p>
                      <ArrowRight
                        aria-hidden
                        className="size-4 text-muted transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                    <p className="mt-2 text-body-s text-muted tabular-nums">
                      {[
                        FAMILY_LABEL[route.family as string] ?? null,
                        route.leads_to_pr ? "leads to PR" : null,
                        route.typical_months_to_arrival
                          ? `~${route.typical_months_to_arrival} months`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="mt-8 text-body-s text-muted">
          Rules change. See the{" "}
          <Link href="/ai/changes" className="font-semibold text-accent hover:underline">
            latest updates
          </Link>{" "}
          or how we{" "}
          <Link href="/ai/trust" className="font-semibold text-accent hover:underline">
            keep them current
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
