"use client";

/** The dashboard: a one-read summary of everything the candidate is doing. */

import { useQuery } from "@tanstack/react-query";
import { ai, unwrap } from "./client";
import type { components } from "./schema";

export type Dashboard = components["schemas"]["Dashboard"];

export const dashboardKey = ["ai", "dashboard"] as const;

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKey,
    queryFn: () => unwrap(ai.GET("/api/ai/v1/me/dashboard/")),
  });
}

/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago", then a date. */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const seconds = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
