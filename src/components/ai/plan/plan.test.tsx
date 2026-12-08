import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ui/Announcer";
import { ai } from "@/lib/ai/client";
import {
  arrivalMonth,
  type BoardCard,
  costLines,
  nextOpenTodo,
  planKeys,
  type PlanResponse,
  readiness,
  type Todo,
  upcomingDeadlines,
} from "@/lib/ai/plan";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { ToastProvider } from "../Toast";
import { ConfirmRequirementDialog } from "./ConfirmRequirementDialog";
import { RequirementCard } from "./RequirementCard";
import { shareUrl } from "./ShareDialog";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() } };
});

const api = ai as unknown as Record<"GET" | "POST" | "PATCH" | "DELETE", ReturnType<typeof vi.fn>>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

afterEach(() => vi.resetAllMocks());

const card = (patch: Partial<BoardCard>): BoardCard =>
  ({
    id: "c",
    kind: "programme",
    title: "MSc Data Science",
    organisation: "TU Berlin",
    country: "DE",
    state: "saved",
    state_label: "Saved",
    next_states: [],
    deadline: "2026-10-15",
    updated_at: "2026-09-25T10:00:00Z",
    ...patch,
  }) as BoardCard;

const todo = (id: string, patch: Partial<Todo> = {}): Todo => ({
  id,
  key: `de-blue-card:${id}`,
  title: `Step ${id}`,
  detail: "",
  route_code: "de-blue-card",
  status: "open",
  sort_order: 1,
  done_at: null,
  version: 1,
  is_unknown: false,
  confirmed_via: "",
  evidence_note: "",
  evidence: null,
  ...patch,
});

function wrap(ui: React.ReactNode, client = makeQueryClient()) {
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>
        <AnnouncerProvider>
          <ToastProvider>{ui}</ToastProvider>
        </AnnouncerProvider>
      </QueryClientProvider>,
    ),
  };
}

describe("plan helpers", () => {
  it("lists deadlines still ahead for applications not yet sent, soonest first", () => {
    const now = new Date(2026, 8, 25);
    const columns = [
      {
        cards: [
          card({ id: "later", deadline: "2026-11-30" }),
          card({ id: "soon", deadline: "2026-09-30", state: "pack_ready" }),
          card({ id: "today", deadline: "2026-09-25" }),
          card({ id: "past", deadline: "2026-09-01" }),
          card({ id: "applied", deadline: "2026-10-01", state: "applied" }),
          card({ id: "none", deadline: null as unknown as string }),
        ],
      },
    ];
    expect(upcomingDeadlines(columns, now).map((c) => c.id)).toEqual(["today", "soon", "later"]);
    expect(upcomingDeadlines(columns, now, 1)).toHaveLength(1);
  });

  it("works out the arrival month", () => {
    expect(arrivalMonth(10, new Date(2026, 8, 25))).toBe("Jul 2027");
  });

  it("turns cost items into breakdown lines, leaving out ones without a rate", () => {
    const lines = costLines([
      {
        route: "de-blue-card",
        category: "visa_fee",
        label: "Visa fee",
        amount: "75",
        currency: "EUR",
        ngn: "127500",
        source_name: "Auswärtiges Amt",
        verified_at: "2026-09-01",
        is_stale: false,
      },
      {
        route: "de-blue-card",
        category: "test",
        label: "Goethe B1",
        amount: "300",
        currency: "CHF",
        ngn: null,
      },
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ kind: "visa", naira: 127500 });
  });

  it("builds the family link on this site", () => {
    expect(shareUrl("abc", "https://nasuru.ai")).toBe("https://nasuru.ai/ai/share/abc");
  });
});

describe("readiness", () => {
  it("counts met against what still counts, ignoring 'no longer needed'", () => {
    const todos = [
      todo("a", { status: "done" }),
      todo("b", { status: "open" }),
      todo("c", { status: "open" }),
      todo("d", { status: "resolved" }),
    ];
    expect(readiness(todos)).toEqual({ met: 1, total: 3, percent: 33 });
  });

  it("is 100% ready when nothing is open", () => {
    expect(readiness([todo("a", { status: "done" })])).toEqual({ met: 1, total: 1, percent: 100 });
    expect(readiness([])).toEqual({ met: 0, total: 0, percent: 100 });
  });

  it("picks the next open requirement by plan order", () => {
    const todos = [
      todo("a", { status: "done", sort_order: 1 }),
      todo("c", { status: "open", sort_order: 3 }),
      todo("b", { status: "open", sort_order: 2 }),
    ];
    expect(nextOpenTodo(todos)?.id).toBe("b");
    expect(nextOpenTodo([todo("a", { status: "done" })])).toBeNull();
  });
});

describe("RequirementCard", () => {
  it("asks for confirmation rather than ticking straight away", () => {
    const onConfirm = vi.fn();
    wrap(<RequirementCard todo={todo("a")} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: /I have this/ }));
    expect(onConfirm).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
  });

  it("points a missing-fact gap at the profile so it can resolve for real", () => {
    wrap(<RequirementCard todo={todo("a", { is_unknown: true })} onConfirm={vi.fn()} />);
    const link = screen.getByRole("link", { name: /Update your profile/ });
    expect(link).toHaveAttribute("href", "/ai/profile");
  });

  it("shows provenance and a date on a confirmed card", () => {
    wrap(
      <RequirementCard
        todo={todo("a", {
          status: "done",
          confirmed_via: "self",
          done_at: "2026-12-08T10:00:00Z",
          evidence_note: "I hold a B2 certificate.",
        })}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.getByText(/You confirmed this on/)).toBeInTheDocument();
    expect(screen.getByText(/B2 certificate/)).toBeInTheDocument();
  });

  it("reopening sends done:false with the version it was shown at", async () => {
    api.PATCH.mockImplementationOnce(() => ok(todo("a", { status: "open", version: 3 })));
    const client = makeQueryClient();
    client.setQueryData<PlanResponse>(planKeys.plan, {
      plan: null,
      todos: [todo("a", { status: "done", version: 2 })],
      share: null,
    });
    wrap(
      <RequirementCard todo={todo("a", { status: "done", version: 2 })} onConfirm={vi.fn()} />,
      client,
    );
    fireEvent.click(screen.getByRole("button", { name: /Mark as not done/ }));
    await waitFor(() => expect(api.PATCH).toHaveBeenCalledTimes(1));
    expect(api.PATCH.mock.calls[0][1].body).toMatchObject({ version: 2, done: false });
  });
});

describe("ConfirmRequirementDialog", () => {
  it("a self-confirmation passes 'self' and the note", () => {
    const onConfirm = vi.fn();
    wrap(
      <ConfirmRequirementDialog open todo={todo("a")} onClose={vi.fn()} onConfirm={onConfirm} />,
    );
    fireEvent.click(screen.getByRole("radio", { name: /I confirm I have this/ }));
    fireEvent.change(screen.getByLabelText(/Add a note/), {
      target: { value: "Degree from 2024" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Confirm I have this/ }));
    expect(onConfirm).toHaveBeenCalledWith({
      confirmedVia: "self",
      evidenceDocumentId: null,
      evidenceNote: "Degree from 2024",
    });
  });

  it("won't confirm with a document until one is chosen (forcing step)", async () => {
    api.GET.mockImplementation(() =>
      ok([{ id: "doc-1", kind: "other", original_filename: "degree.pdf", status: "extracted" }]),
    );
    const onConfirm = vi.fn();
    wrap(
      <ConfirmRequirementDialog open todo={todo("a")} onClose={vi.fn()} onConfirm={onConfirm} />,
    );
    // "Attach a document" is the default; no document is picked yet.
    fireEvent.click(screen.getByRole("button", { name: /Attach and confirm/ }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(await screen.findByText(/Choose a document to attach/)).toBeInTheDocument();

    fireEvent.click(await screen.findByRole("radio", { name: /degree\.pdf/ }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Attach and confirm/ }));
    });
    expect(onConfirm).toHaveBeenCalledWith({
      confirmedVia: "document",
      evidenceDocumentId: "doc-1",
      evidenceNote: "",
    });
  });
});
