import { cx } from "./cx";

/**
 * Onboarding's segmented progress: "Step 3 of 7 · about 6 minutes left".
 * `steps` labels are read by screen readers even where only segments show.
 */
export function Stepper({
  steps,
  current,
  minutesLeft,
}: {
  steps: string[];
  /** Zero-based index of the current step. */
  current: number;
  minutesLeft?: number;
}) {
  return (
    <nav aria-label="Progress">
      <p className="mb-2 text-body-s text-muted">
        <span className="font-semibold text-ink">
          Step {current + 1} of {steps.length}
        </span>
        {minutesLeft !== undefined &&
          ` · about ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"} left`}
      </p>
      <ol className="flex gap-1">
        {steps.map((step, index) => {
          const state = index < current ? "done" : index === current ? "current" : "todo";
          return (
            <li
              key={step}
              className="flex-1"
              aria-current={state === "current" ? "step" : undefined}
            >
              <span
                className={cx(
                  "block h-1.5 rounded-full",
                  state === "todo" ? "bg-line" : "bg-accent",
                )}
              />
              <span className="sr-only">
                {step}
                {state === "done" ? " (done)" : state === "current" ? " (current)" : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
