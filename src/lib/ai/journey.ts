"use client";

/**
 * The journey (gamified plan): the candidate's quests, XP, level and badges.
 * Reading it on the server awards any newly-completed milestones, so the hook
 * just reflects state; the "seen" mutation acknowledges the unlock celebration
 * so a badge only pops once.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ai, unwrap } from "./client";
import type { components } from "./schema";

export type Journey = components["schemas"]["Journey"];
export type Quest = components["schemas"]["Quest"];
export type Badge = components["schemas"]["Badge"];

export const journeyKeys = { journey: ["ai", "journey"] as const };

export function useJourney() {
  return useQuery({
    queryKey: journeyKeys.journey,
    queryFn: () => unwrap(ai.GET("/api/ai/v1/me/journey/")),
  });
}

/** Clear the "new badge" flag once the UI has celebrated the unlock. */
export function useMarkBadgesSeen() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(ai.POST("/api/ai/v1/me/journey/seen/")),
    onSuccess: () => void client.invalidateQueries({ queryKey: journeyKeys.journey }),
  });
}

/** How far into the current level, as a 0–100% bar. 100% when at the top level. */
export function levelProgress(journey: Pick<Journey, "xp" | "next_level_xp">): number {
  if (journey.next_level_xp === null) return 100;
  // The current level's floor isn't returned, so show progress toward the next
  // threshold from zero — honest and monotonic as XP climbs.
  return Math.min(100, Math.round((journey.xp / journey.next_level_xp) * 100));
}
