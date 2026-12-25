/**
 * Formatting for profile entries, safe on the server and the client (the
 * shareable profile page is a server component).
 */

type Entry = Record<string, unknown>;

export const text = (value: unknown): string =>
  typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";

/** "2024-03" → "Mar 2024"; "2024" stays "2024". */
export function monthYear(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";
  const [year, month] = raw.split("-");
  if (!month) return year;
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
}

/** "Mar 2021 – Present", "2016 – 2020", or "" when there are no dates. */
export function dateRange(entry: Entry): string {
  const start = monthYear(entry.start);
  const end = entry.current ? "Present" : monthYear(entry.end);
  if (!start && !end) return "";
  if (!start) return end;
  return `${start} – ${end || "?"}`;
}

export const LANGUAGE_LEVEL_NAMES: Record<string, string> = {
  native: "Native",
  C2: "Proficient (C2)",
  C1: "Advanced (C1)",
  B2: "Upper intermediate (B2)",
  B1: "Intermediate (B1)",
  A2: "Elementary (A2)",
  A1: "Beginner (A1)",
};

export const testName = (value: unknown) => text(value).replace(/_/g, " ") || "Test";

/** Initials for an avatar: "Ada Obi" → "AO". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() ||
    "?"
  );
}
