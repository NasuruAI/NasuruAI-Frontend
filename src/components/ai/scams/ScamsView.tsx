"use client";

import Link from "next/link";
import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ShieldAlert } from "lucide-react";
import { ai, unwrap } from "@/lib/ai/client";
import type { components } from "@/lib/ai/schema";
import { formatDate } from "../evidence/format";

type PublicScam = components["schemas"]["PublicScam"];

function useScams() {
  return useQuery({
    queryKey: ["ai", "scams"],
    queryFn: () => unwrap(ai.GET("/api/ai/v1/scams/")) as unknown as Promise<PublicScam[]>,
  });
}

export function ScamsView() {
  const scams = useScams();
  const rows = scams.data ?? [];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <main id="main" className="mx-auto max-w-4xl px-4 py-12 lg:py-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-danger-line bg-danger-bg px-3 py-1.5 text-overline font-bold tracking-[0.12em] text-danger uppercase">
          <ShieldAlert aria-hidden className="size-4" />
          Scam watch
        </span>
        <h1 className="mt-4 font-display text-display-xl text-balance leading-[1.05]">
          Known job and visa scams.
        </h1>
        <p className="mt-4 max-w-xl text-body-l text-muted">
          Confirmed scams reported by people like you and verified by our team. Got an offer that
          feels off? Check it before you pay anyone a kobo.
        </p>

        <div className="mt-6 rounded-r-md border border-accent-soft bg-accent-soft/40 p-5">
          <p className="font-semibold">Got an offer on WhatsApp or email?</p>
          <p className="mt-1 text-body-s text-muted">
            Sign up and paste it into the offer checker — we&rsquo;ll tell you if it looks genuine
            before you pay anyone.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link href="/ai/signup">Check an offer</Link>
          </Button>
        </div>

        <section className="mt-10" aria-label="Confirmed scams">
          <h2 className="font-display text-h3">Confirmed scams</h2>
          {scams.isError ? (
            <ErrorToast title="We couldn't load the scam list." />
          ) : scams.isPending ? (
            <div className="mt-4 space-y-3">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : rows.length === 0 ? (
            <div className="mt-4">
              <Empty>
                <EmptyMedia>
                  <ShieldAlert aria-hidden />
                </EmptyMedia>
                <EmptyTitle>No confirmed scams listed yet</EmptyTitle>
                <EmptyDescription>
                  When our team confirms a reported scam, it appears here.
                </EmptyDescription>
              </Empty>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {rows.map((scam, index) => (
                <li
                  key={`${scam.sender_domain}-${index}`}
                  className="rounded-r-md border border-danger-line bg-danger-bg p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-semibold text-ink">
                      {scam.company_name || scam.sender_domain}
                    </p>
                    <span className="text-caption text-muted tabular-nums">
                      confirmed {formatDate(scam.confirmed_at)}
                    </span>
                  </div>
                  {scam.sender_domain && (
                    <p className="mt-0.5 text-body-s text-danger tabular-nums">
                      {scam.sender_domain}
                    </p>
                  )}
                  <p className="mt-2 text-body-s text-ink">{scam.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="mt-8 text-body-s text-muted">
          Remember: a real employer never asks you to pay for a job, a visa, or an &ldquo;agent
          fee&rdquo;.
        </p>
      </main>
    </div>
  );
}
