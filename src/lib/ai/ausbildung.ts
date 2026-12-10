"use client";

/**
 * Ausbildung (German vocational training) in the Job Portal.
 *
 * The opportunities are the curated catalogue programmes shown under Study at
 * `level=vocational` — nursing (the recommended pick) and the shortage trades —
 * fetched for Germany whatever destination the candidate is on, because
 * Ausbildung is a German route. We ask for programmes the candidate isn't
 * admissible for too: the B2 German gate is the whole point, so a card still
 * shows (as "maybe"/"no") before they reach the level, with the gate named.
 *
 * Real employer vacancies aren't invented here — the board links out to the
 * official portals in the Germany job-offer guide (apps.jobs.guide).
 */

import { useQuery } from "@tanstack/react-query";
import { ai, unwrap } from "./client";
import type { ProgrammeResult, ProgrammeSearchResponse } from "./study";

export const AUSBILDUNG_COUNTRY = "DE";

export const ausbildungKeys = {
  programmes: ["ai", "ausbildung", "programmes"] as const,
};

/** The vocational programmes for Germany, admissible or not. */
export function useAusbildungPrograms() {
  return useQuery({
    queryKey: ausbildungKeys.programmes,
    queryFn: async () =>
      (await unwrap(
        ai.GET("/api/ai/v1/study/programmes/", {
          params: {
            query: {
              country: AUSBILDUNG_COUNTRY,
              level: "vocational",
              sort: "name",
              include_not_admissible: true,
            } as never,
          },
        }),
      )) as unknown as ProgrammeSearchResponse,
    staleTime: 60 * 60 * 1000,
  });
}

/** Recommended picks first (nursing), then by name — the board's order. */
export function orderedForBoard(results: ProgrammeResult[]): ProgrammeResult[] {
  return [...results].sort((a, b) => {
    if (a.recommended !== b.recommended) return a.recommended ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}
