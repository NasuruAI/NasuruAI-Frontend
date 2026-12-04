"use client";

/**
 * ATS readiness (web.md §9): a transparent score of how well an Applicant
 * Tracking System can parse and rank this CV, with the exact checks behind it.
 * The number comes from `atsReport` — deterministic true/false checks on data
 * we already have, never a guess — so what the person sees is what moved it.
 */

import { Check, X } from "lucide-react";
import type { AtsReport } from "@/lib/ai/cv";
import { cx } from "../cx";

function tone(score: number): { label: string; ring: string; chip: string } {
  if (score >= 85)
    return {
      label: "Strong",
      ring: "border-success text-success",
      chip: "bg-success-bg text-success",
    };
  if (score >= 60)
    return {
      label: "Nearly there",
      ring: "border-warning text-warning",
      chip: "bg-warning-bg text-warning",
    };
  return {
    label: "Needs work",
    ring: "border-danger text-danger",
    chip: "bg-danger-bg text-danger",
  };
}

export function AtsScoreCard({ report }: { report: AtsReport }) {
  const t = tone(report.score);
  return (
    <section aria-label="ATS readiness" className="rounded-r-md border border-line p-4">
      <div className="flex items-center gap-3">
        <span
          className={cx(
            "flex size-14 shrink-0 items-center justify-center rounded-full border-2 font-display text-h3 tabular-nums",
            t.ring,
          )}
        >
          {report.score}
          <span className="sr-only"> out of 100</span>
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-h4 text-ink">ATS readiness</h2>
            <span className={cx("rounded-full px-2 py-0.5 text-caption font-semibold", t.chip)}>
              {t.label}
            </span>
          </div>
          <p className="text-body-s text-muted">
            How well an Applicant Tracking System can read and rank this CV.
          </p>
        </div>
      </div>
      <ul className="mt-3 space-y-1.5">
        {report.checks.map((check) => (
          <li key={check.id} className="flex items-start gap-2 text-body-s">
            {check.pass ? (
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
            ) : (
              <X aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
            )}
            <span className="min-w-0">
              <span className="font-medium text-ink">{check.label}</span>
              <span className="sr-only">{check.pass ? " — passed" : " — needs attention"}</span>
              {!check.pass && <span className="block text-muted">{check.hint}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
