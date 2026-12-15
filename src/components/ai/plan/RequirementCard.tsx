"use client";

/**
 * One requirement from the plan, as a card you can act on — replacing the bare
 * checkbox row. Open cards carry *why it matters* and a real way to close it
 * (attach a document, confirm, or — when the gap is a missing profile fact —
 * update the profile so the engine re-checks and the gap resolves for real).
 * A met card shows its provenance and the date, with one click to the source.
 */

import { ArrowRight, CircleCheck, UserPen } from "lucide-react";
import Link from "next/link";
import { useAnnouncer } from "@/components/ui/Announcer";
import { type CandidateDocument, downloadCandidateDocument } from "@/lib/ai/onboarding";
import { evidenceOf, type Todo, useConfirmRequirement } from "@/lib/ai/plan";
import { Button, ButtonLink } from "../Button";
import { Pill } from "../Chip";
import { cx } from "../cx";
import { formatDate } from "../evidence/format";
import { EmptyState } from "../feedback";
import { useToast } from "../Toast";

/** A plain-language reason the requirement is on the plan. */
function whyItMatters(todo: Todo, stepName?: string): string {
  if (stepName) return `Your ${stepName} step needs this before you can apply.`;
  return "This is one of the requirements your chosen plan still needs.";
}

function Provenance({ todo }: { todo: Todo }) {
  const evidence = evidenceOf(todo);
  const when = todo.done_at ? formatDate(todo.done_at) : null;

  async function open() {
    if (!evidence) return;
    // downloadCandidateDocument only reads id + original_filename.
    await downloadCandidateDocument({
      id: evidence.id,
      original_filename: evidence.original_filename,
    } as CandidateDocument);
  }

  return (
    <div className="mt-1 space-y-1 text-body-s text-muted">
      {evidence ? (
        <p className="flex flex-wrap items-center gap-1.5">
          <CircleCheck aria-hidden className="size-3.5 shrink-0 text-success" />
          Backed by{" "}
          <button
            type="button"
            onClick={open}
            className="font-semibold text-accent underline underline-offset-3"
          >
            {evidence.original_filename || "your document"}
          </button>
          {when && <span>· confirmed {when}</span>}
        </p>
      ) : (
        <p>You confirmed this{when ? ` on ${when}` : ""}.</p>
      )}
      {todo.evidence_note && <p className="italic">“{todo.evidence_note}”</p>}
    </div>
  );
}

export function RequirementCard({
  todo,
  stepName,
  onConfirm,
}: {
  todo: Todo;
  stepName?: string;
  /** Open the forcing dialog for this requirement. */
  onConfirm: (todo: Todo) => void;
}) {
  const confirm = useConfirmRequirement();
  const toast = useToast();
  const { toast: errorToast } = useAnnouncer();
  const done = todo.status === "done";

  function fail(err: unknown) {
    errorToast(
      err instanceof Error ? err.message : "That didn't save. Check your connection and try again.",
      "error",
    );
  }

  function reopen() {
    confirm
      .mutateAsync({ todo, done: false })
      .then(() => toast({ message: `Reopened: ${todo.title}` }))
      .catch(fail);
  }

  return (
    <article
      className={cx(
        "relative overflow-hidden rounded-r-lg border border-line p-4 shadow-e1 sm:p-5",
        done ? "bg-sunken/40" : "bg-surface",
      )}
    >
      {/* A colour-coded spine: done is settled, open still needs you. */}
      <span
        aria-hidden
        className={cx("absolute inset-y-0 left-0 w-1", done ? "bg-success" : "bg-accent")}
      />
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex items-start gap-2 font-semibold text-ink">
          {done ? (
            <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
          ) : null}
          <span>{todo.title}</span>
        </h3>
        {done ? (
          <Pill tone="success" icon={<CircleCheck aria-hidden className="size-3.5" />}>
            Confirmed
          </Pill>
        ) : todo.is_unknown ? (
          <Pill tone="info">Needs your answer</Pill>
        ) : (
          <Pill tone="warning">To do</Pill>
        )}
      </div>

      {todo.detail && <p className="mt-1 text-body-s text-muted">Or: {todo.detail}</p>}

      {done ? (
        <Provenance todo={todo} />
      ) : (
        <p className="mt-2 text-body-s text-ink">{whyItMatters(todo, stepName)}</p>
      )}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
        {done ? (
          <Button size="sm" variant="tertiary" loading={confirm.isPending} onClick={reopen}>
            Mark as not done
          </Button>
        ) : (
          <>
            {todo.is_unknown && (
              <ButtonLink
                href="/ai/profile"
                size="sm"
                variant="primary"
                icon={<UserPen aria-hidden className="size-4" />}
                className="w-full justify-center sm:w-auto"
              >
                Update your profile
              </ButtonLink>
            )}
            <Button
              size="sm"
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
                className="inline-flex items-center justify-center gap-1 py-1 text-body-s font-semibold text-accent hover:underline sm:justify-start sm:py-0"
              >
                How to do this <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            )}
          </>
        )}
      </div>
    </article>
  );
}

/** Nothing-open fallback used by PlanView when every requirement is met. */
export function AllClear() {
  return (
    <EmptyState icon={<CircleCheck />} title="You've met every requirement">
      Nothing is open on your plan right now. New steps appear here when a rule or your profile
      changes.
    </EmptyState>
  );
}
