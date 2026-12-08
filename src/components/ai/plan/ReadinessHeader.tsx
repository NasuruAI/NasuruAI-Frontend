"use client";

/**
 * How ready you are, made visible: a ring that fills as requirements are met,
 * with the count beside it. Perceived progress is what keeps a checklist moving
 * (goal-gradient), so this sits at the top of the plan, above the steps.
 */

import { readiness, type Todo } from "@/lib/ai/plan";

export function ReadinessHeader({ todos, stepName }: { todos: Todo[]; stepName?: string }) {
  const { met, total, percent } = readiness(todos);
  const ready = total > 0 && met === total;
  // A 44-radius ring: circumference ≈ 276.46; the dash offset shows `percent`.
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <section
      aria-label="How ready you are"
      className="mb-8 flex items-center gap-5 rounded-r-md border border-line bg-surface p-5"
    >
      <div className="relative shrink-0">
        <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden className="-rotate-90">
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-sunken"
          />
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={ready ? "stroke-success" : "stroke-accent"}
            style={{ transition: "stroke-dashoffset 500ms ease" }}
          />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-metric font-display tabular-nums text-ink">{percent}%</span>
          <span className="text-caption text-muted">ready</span>
        </span>
      </div>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`${met} of ${total} requirements met`}
      >
        <p className="text-h3 text-ink">
          {ready
            ? "You've met every requirement"
            : `${met} of ${total} requirement${total === 1 ? "" : "s"} met`}
        </p>
        <p className="mt-1 text-body-s text-muted">
          {ready
            ? stepName
              ? `You're ready for the ${stepName} step.`
              : "You're ready for this step."
            : stepName
              ? `Toward your ${stepName} step.`
              : "Confirm each requirement to move toward applying."}
        </p>
      </div>
    </section>
  );
}
