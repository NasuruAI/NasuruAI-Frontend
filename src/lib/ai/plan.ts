"use client";

/**
 * The Plan (web.md §5, web-build F6): the chosen pathway, its to-dos,
 * deadlines from tracked applications, alerts and the family share link.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CostKind, CostLine } from "@/components/ai/evidence/Money";
import { ai, ApiError, unwrap } from "./client";
import { enqueueTodoSet } from "./offline";
import type { CostItem, Pathway } from "./onboarding";
import type { components } from "./schema";

export type { CostItem };

export type Todo = components["schemas"]["Todo"];
export type BoardCard = components["schemas"]["Card"];
export type RuleChange = components["schemas"]["EligibilityChange"];

/** How a requirement was marked met. "self" is an explicit attestation; a
 * "document" carries the backing vault file; "" is an open requirement. */
export type ConfirmedVia = "" | "self" | "document";

/** The vault document behind a met requirement (plan.ts narrows the schema's
 * loose `evidence` dict), so a card can link straight to the source. */
export type Evidence = { id: string; original_filename: string; kind: string };

export function evidenceOf(todo: Todo): Evidence | null {
  const raw = todo.evidence as Record<string, unknown> | null;
  if (!raw || typeof raw.id !== "string") return null;
  return {
    id: raw.id,
    original_filename: String(raw.original_filename ?? ""),
    kind: String(raw.kind ?? ""),
  };
}

/**
 * How ready the candidate is for their current step: how many requirements are
 * met against how many still count. "No longer needed" (resolved) to-dos are
 * left out of both — they were never the candidate's to close. A gap the engine
 * closed from the profile is resolved, so it counts as neither open nor met.
 */
export function readiness(todos: Todo[]): { met: number; total: number; percent: number } {
  const counted = todos.filter((todo) => todo.status !== "resolved");
  const met = counted.filter((todo) => todo.status === "done").length;
  const total = counted.length;
  const percent = total === 0 ? 100 : Math.round((met / total) * 100);
  return { met, total, percent };
}

/** The single most valuable thing to do next: the first open requirement in the
 * plan's own order. `null` when nothing is open. */
export function nextOpenTodo(todos: Todo[]): Todo | null {
  return (
    [...todos]
      .filter((todo) => todo.status === "open")
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0] ?? null
  );
}

export type PlanResponse = {
  plan: {
    codes: string[];
    chosen_at: string;
    pathway: Pathway | null;
    /** The chosen routes no longer form an open pathway: re-plan. */
    needs_replanning: boolean;
  } | null;
  todos: Todo[];
  share: { token: string; created_at: string; views: number } | null;
};

export type ExpiryWarning = {
  document_id: string;
  kind: string;
  expires_on: string;
  days_left: number;
  expired: boolean;
  message: string;
};

export const planKeys = {
  plan: ["ai", "plan"] as const,
  allPathways: ["ai", "pathways", "all"] as const,
  board: ["ai", "board"] as const,
  expiring: ["ai", "documents", "expiring"] as const,
};

export function usePlan() {
  return useQuery({
    queryKey: planKeys.plan,
    queryFn: async () => (await unwrap(ai.GET("/api/ai/v1/me/plan/"))) as unknown as PlanResponse,
  });
}

/** Marking a requirement met carries proof (self-service, never a bare tick):
 * a vault `document` the candidate owns, or an explicit `self` attestation. */
export type ConfirmArgs = {
  todo: Todo;
  done: boolean;
  confirmedVia?: ConfirmedVia;
  evidenceDocumentId?: string | null;
  evidenceNote?: string;
};

/**
 * Confirm a requirement (with proof) or re-open it. Optimistic: the card
 * changes at once and rolls back if the server refuses. A 409 means another
 * device changed it: reload. A dead connection queues the change (web.md §14) —
 * but only a self-confirmation or a reopen, never a document confirm (the
 * picker needs the server) or an evidence error, which stays a refusal.
 */
export function useConfirmRequirement() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      todo,
      done,
      confirmedVia = "",
      evidenceDocumentId = null,
      evidenceNote = "",
    }: ConfirmArgs) =>
      unwrap(
        ai.PATCH("/api/ai/v1/me/plan/todos/{todo_id}/", {
          params: { path: { todo_id: todo.id } },
          body: {
            version: todo.version ?? 1,
            done,
            confirmed_via: confirmedVia,
            evidence_document: evidenceDocumentId,
            evidence_note: evidenceNote,
          },
        }),
      ),
    onMutate: async ({ todo, done, confirmedVia = "", evidenceNote = "" }) => {
      await client.cancelQueries({ queryKey: planKeys.plan });
      const before = client.getQueryData<PlanResponse>(planKeys.plan);
      client.setQueryData<PlanResponse>(
        planKeys.plan,
        (current) =>
          current && {
            ...current,
            todos: current.todos.map((item) =>
              item.id === todo.id
                ? {
                    ...item,
                    status: done ? "done" : "open",
                    done_at: done ? new Date().toISOString() : null,
                    confirmed_via: done ? confirmedVia : "",
                    evidence_note: done ? evidenceNote : "",
                  }
                : item,
            ),
          },
      );
      return { before };
    },
    onError: (error, { todo, done, confirmedVia, evidenceDocumentId, evidenceNote }, context) => {
      // A dead connection is not a refusal: keep a self-confirm or a reopen and
      // send it when the person is back online. A document confirm can't be
      // queued (the file lives server-side), so it rolls back like any refusal.
      const queueable = !done || confirmedVia !== "document";
      if (error instanceof ApiError && error.status === 0 && queueable) {
        enqueueTodoSet(todo, done, { confirmedVia, evidenceDocumentId, evidenceNote });
        return;
      }
      if (context?.before) client.setQueryData(planKeys.plan, context.before);
    },
    onSuccess: (saved) => {
      client.setQueryData<PlanResponse>(
        planKeys.plan,
        (current) =>
          current && {
            ...current,
            todos: current.todos.map((item) => (item.id === saved.id ? saved : item)),
          },
      );
    },
    onSettled: (_data, error) => {
      // Queued actions keep the optimistic state; refetching now would show
      // the server's older truth and undo what the person just did.
      if (error && !(error instanceof ApiError && error.status === 0)) {
        void client.invalidateQueries({ queryKey: planKeys.plan });
      }
    },
  });
}

export function useAllPathways() {
  return useQuery({
    queryKey: planKeys.allPathways,
    queryFn: async () => {
      const body = (await unwrap(
        ai.GET("/api/ai/v1/me/plan/pathways/", { params: { query: { all: true } } }),
      )) as { pathways: Pathway[] };
      return body.pathways;
    },
  });
}

export function useChoosePlan() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (codes: string[]) =>
      unwrap(
        ai.POST("/api/ai/v1/me/plan/", {
          body: { codes },
          headers: { "Idempotency-Key": crypto.randomUUID() },
        }),
      ),
    onSuccess: () => void client.invalidateQueries({ queryKey: planKeys.plan }),
  });
}

/** Create a family link (revoking any old one) or stop sharing. */
export function useShareLink() {
  const client = useQueryClient();
  const refresh = () => void client.invalidateQueries({ queryKey: planKeys.plan });
  const create = useMutation({
    mutationFn: () => unwrap(ai.POST("/api/ai/v1/me/plan/share/")),
    onSuccess: refresh,
  });
  const revoke = useMutation({
    mutationFn: () => unwrap(ai.DELETE("/api/ai/v1/me/plan/share/")),
    onSuccess: refresh,
  });
  return { create, revoke };
}

export function useBoard() {
  return useQuery({
    queryKey: planKeys.board,
    queryFn: async () =>
      (await unwrap(ai.GET("/api/ai/v1/me/applications/"))) as unknown as {
        columns: { state: string; label: string; cards: BoardCard[] }[];
      },
  });
}

export function useExpiring() {
  return useQuery({
    queryKey: planKeys.expiring,
    queryFn: async () =>
      (
        (await unwrap(ai.GET("/api/ai/v1/me/documents/expiring/"))) as unknown as {
          warnings: ExpiryWarning[];
        }
      ).warnings,
  });
}

/** States where a deadline still matters: not yet applied. */
const BEFORE_APPLYING = new Set(["saved", "pack_ready"]);

/** Tracked applications with a deadline still ahead, soonest first. */
export function upcomingDeadlines(
  columns: { cards: BoardCard[] }[],
  now: Date = new Date(),
  limit = 5,
): BoardCard[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return columns
    .flatMap((column) => column.cards)
    .filter(
      (card) =>
        card.deadline &&
        BEFORE_APPLYING.has(card.state ?? "") &&
        new Date(`${card.deadline}T00:00:00`).getTime() >= today,
    )
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, limit);
}

/** "Jul 2027": the month someone arrives if they start now. */
export function arrivalMonth(months: number, now: Date = new Date()): string {
  return new Date(now.getFullYear(), now.getMonth() + months, 1).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
}

const COST_KIND: Record<string, CostKind> = {
  tuition: "tuition",
  living: "living",
  visa_fee: "visa",
  health: "visa",
  test: "tests",
  credentials: "tests",
  travel: "travel",
  proof_of_funds: "proof_of_funds",
  other: "other",
};

/** A pathway's cost items as CostBreakdown lines; unconverted items are left out. */
export function costLines(items: CostItem[] = []): CostLine[] {
  return items
    .filter((item) => item.ngn !== null)
    .map((item) => ({
      kind: COST_KIND[item.category] ?? "other",
      label: item.label,
      naira: Number(item.ngn),
      foreign:
        item.currency !== "NGN"
          ? { amount: Number(item.amount), currency: item.currency }
          : undefined,
      source: item.source_name
        ? {
            name: item.source_name,
            url: item.source_url,
            checkedOn: item.verified_at,
            recheckAfter: item.recheck_after,
            stale: item.is_stale,
          }
        : undefined,
    }));
}
