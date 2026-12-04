import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ui/Announcer";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { DocumentChecklist } from "./DocumentChecklist";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ai/documents",
}));

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() } };
});

const api = ai as unknown as Record<"GET" | "POST" | "PATCH" | "DELETE", ReturnType<typeof vi.fn>>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

afterEach(() => vi.resetAllMocks());

function wrap(children: React.ReactNode) {
  return (
    <AnnouncerProvider>
      <QueryClientProvider client={makeQueryClient()}>{children}</QueryClientProvider>
    </AnnouncerProvider>
  );
}

const me = { destination: "DE" };

const plan = {
  plan: {
    codes: ["de-study"],
    chosen_at: "2026-01-01",
    needs_replanning: false,
    pathway: {
      codes: ["de-study"],
      title: "Study in Germany",
      band: "high",
      leads_to_pr: true,
      months_to_arrival: 12,
      cost: {},
      steps: [
        {
          code: "de-study",
          name: "Study",
          country: "DE",
          family: "study",
          status: "open",
          gaps: [],
          months: 12,
          leads_to_pr: true,
        },
      ],
    },
  },
  todos: [],
  share: null,
};

const checklist = {
  route: "de-study",
  name: "Study in Germany",
  done: 1,
  total: 3,
  items: [
    {
      key: "passport",
      title: "Passport",
      detail: "",
      status: "done",
      why: "Passport is in your documents.",
      source_url: "https://example.test",
      stale: false,
      document_kind: "passport",
      document: { id: "doc1", title: "Passport", filename: "passport.pdf", kind: "passport" },
    },
    {
      key: "degree",
      title: "Degree certificate",
      detail: "",
      status: "todo",
      why: "Add your degree certificate.",
      source_url: "https://example.test",
      stale: false,
      document_kind: "degree_certificate",
      document: null,
    },
    {
      key: "funds",
      title: "Proof of funds",
      detail: "A blocked account",
      status: "todo",
      why: "Not met yet.",
      source_url: "https://example.test",
      stale: false,
      document_kind: "",
      document: null,
    },
  ],
};

function route(url: string) {
  if (url === "/api/ai/v1/me/") return ok(me);
  if (url === "/api/ai/v1/me/plan/") return ok(plan);
  if (url === "/api/ai/v1/me/checklists/{route_code}/") return ok(checklist);
  return ok({});
}

describe("DocumentChecklist", () => {
  it("lists only document requirements, and counts progress over just those", async () => {
    api.GET.mockImplementation(route);
    render(wrap(<DocumentChecklist />));

    await screen.findByText("Passport");
    expect(screen.getByText("Degree certificate")).toBeTruthy();
    // The rule/eligibility "action" is not a document — it stays off this page.
    expect(screen.queryByText("Proof of funds")).toBeNull();
    // 2 document items, one ready.
    expect(screen.getByText("1 of 2 ready")).toBeTruthy();
  });

  it("offers an expand/View action only on a document that is ready", async () => {
    api.GET.mockImplementation(route);
    render(wrap(<DocumentChecklist />));

    await screen.findByText("Passport");
    expect(screen.getByLabelText("View Passport")).toBeTruthy();
    expect(screen.queryByLabelText("View Degree certificate")).toBeNull();
  });

  it("asks the candidate to choose a plan when there's no pathway", async () => {
    api.GET.mockImplementation((url: string) =>
      url === "/api/ai/v1/me/plan/" ? ok({ plan: null, todos: [], share: null }) : route(url),
    );
    render(wrap(<DocumentChecklist />));

    await screen.findByText("Choose your plan first");
    expect(api.GET).not.toHaveBeenCalledWith(
      "/api/ai/v1/me/checklists/{route_code}/",
      expect.anything(),
    );
  });
});
