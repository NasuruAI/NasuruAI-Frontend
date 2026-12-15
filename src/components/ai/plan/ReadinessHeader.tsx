"use client";

/**
 * The plan's hero: what the plan is and how ready you are, as one branded unit.
 *
 * A gradient identity band carries the title and the plan's headline facts as
 * chips; below it, on a plain surface, a ring that fills as requirements are met
 * sits beside the plan's actions. Folding the page title, the summary and the
 * readiness meter into a single card (rather than three stacked boxes) is what
 * makes the plan read as a product, and perceived progress — the ring — is what
 * keeps a checklist moving (goal-gradient), so it leads the page.
 */

import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { readiness, type Todo } from "@/lib/ai/plan";

export function PlanHero({
  title,
  chips,
  todos,
  stepName,
  country,
  actions,
}: {
  title: string;
  /** Headline facts shown as chips on the band, e.g. cost · arrival · PR. */
  chips: string[];
  todos: Todo[];
  stepName?: string;
  /** Destination country code (e.g. "DE"); shows a landmark photo in the band. */
  country?: string;
  /** The plan's actions (switch, share), rendered on the plain surface. */
  actions?: React.ReactNode;
}) {
  const photo = country ? COUNTRY_PHOTO[country.toUpperCase()] : undefined;
  const { met, total, percent } = readiness(todos);
  const ready = total > 0 && met === total;
  const hasTodos = total > 0;
  // A 30-radius ring: the dash offset shows `percent`.
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <header className="mb-6 overflow-hidden rounded-r-lg border border-line bg-surface shadow-e1">
      {/* Identity band: the plan, at a glance — over the destination when known. */}
      <div className="relative overflow-hidden px-5 py-5 sm:px-6 sm:py-6">
        {/* The destination photo as a CSS background — no next/image runtime, so
            the budget-guarded Plan route carries no extra JS (web.md §15). */}
        {photo && (
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${photo}")` }}
          />
        )}
        <div
          aria-hidden
          className={
            photo
              ? "absolute inset-0 bg-gradient-to-br from-brand-blue-deep/95 to-brand-blue/80"
              : "absolute inset-0 bg-gradient-to-br from-brand-blue-deep to-brand-blue"
          }
        />
        <p className="relative text-overline text-white/70 uppercase">Your plan</p>
        <h1 className="relative mt-1 font-display text-h1 text-balance text-white">{title}</h1>
        {chips.length > 0 && (
          <ul className="relative mt-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full bg-white/15 px-3 py-1 text-body-s font-medium text-white"
              >
                {chip}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Readiness and actions, on a plain surface. */}
      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {hasTodos ? (
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label={`${met} of ${total} requirements met`}
            className="flex items-center gap-4"
          >
            <div className="relative shrink-0">
              <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden className="-rotate-90">
                <circle
                  cx="36"
                  cy="36"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  className="stroke-sunken"
                />
                <circle
                  cx="36"
                  cy="36"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className={ready ? "stroke-success" : "stroke-accent"}
                  style={{ transition: "stroke-dashoffset 500ms ease" }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-display text-body-s font-semibold tabular-nums text-ink">
                {percent}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {ready
                  ? "Every requirement met"
                  : `${met} of ${total} requirement${total === 1 ? "" : "s"} met`}
              </p>
              <p className="mt-0.5 text-body-s text-muted">
                {ready
                  ? stepName
                    ? `You're ready for the ${stepName} step.`
                    : "You're ready for this step."
                  : stepName
                    ? `Keep going toward your ${stepName} step.`
                    : "Confirm each requirement to move toward applying."}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-body-s text-muted">
            Your requirements appear here as your plan takes shape.
          </p>
        )}
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
