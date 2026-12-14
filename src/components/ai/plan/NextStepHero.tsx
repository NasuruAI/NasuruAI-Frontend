"use client";

/**
 * The single most valuable thing to do next, shown large. One clear next step
 * beats a long flat list: it tells the candidate where to put their effort and
 * why, and the headline number (goal-gradient) shows what closing it is worth.
 */

import { ArrowRight, CircleCheck, UserPen } from "lucide-react";
import Link from "next/link";
import { readiness, type Todo } from "@/lib/ai/plan";
import { Button, ButtonLink } from "../Button";

export function NextStepHero({
  todo,
  stepName,
  todos,
  onConfirm,
}: {
  todo: Todo;
  stepName?: string;
  todos: Todo[];
  onConfirm: (todo: Todo) => void;
}) {
  const { met, total } = readiness(todos);
  const after = total > 0 ? Math.round(((met + 1) / total) * 100) : 100;

  return (
    <section
      aria-label="Your next step"
      className="relative mb-8 overflow-hidden rounded-r-md border border-accent/30 bg-accent-bg p-5 sm:p-6"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-accent" />
      <p className="text-caption font-semibold tracking-wide text-accent uppercase">
        Your next step
      </p>
      <h2 className="mt-2 font-display text-h2 text-ink">{todo.title}</h2>
      {todo.detail && <p className="mt-1 text-body-s text-muted">Or: {todo.detail}</p>}
      <p className="mt-2 text-body text-ink">
        {stepName
          ? `Needed for your ${stepName} step. `
          : "One of the requirements your plan still needs. "}
        Confirm it to reach <span className="font-semibold tabular-nums">{after}% ready</span>.
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
        {todo.is_unknown && (
          <ButtonLink
            href="/ai/profile"
            variant="primary"
            icon={<UserPen aria-hidden className="size-4" />}
            className="w-full justify-center sm:w-auto"
          >
            Update your profile
          </ButtonLink>
        )}
        <Button
          variant={todo.is_unknown ? "secondary" : "primary"}
          icon={<CircleCheck aria-hidden className="size-4" />}
          onClick={() => onConfirm(todo)}
          className="w-full justify-center sm:w-auto"
        >
          I have this
        </Button>
        {todo.route_code && (
          <Link
            href={`/ai/routes/${todo.route_code}`}
            className="inline-flex items-center justify-center gap-1 py-1 font-semibold text-accent hover:underline sm:justify-start sm:py-0"
          >
            How to do this <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
