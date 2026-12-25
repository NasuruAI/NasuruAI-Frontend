import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ai } from "@/lib/ai/client";
import { type Dashboard, timeAgo } from "@/lib/ai/dashboard";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { DashboardView } from "./DashboardView";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn() } };
});

const api = ai as unknown as { GET: ReturnType<typeof vi.fn> };
const ok = (data: unknown) =>
  Promise.resolve({ data, response: new Response(null, { status: 200 }) });

afterEach(() => vi.resetAllMocks());

const NOW = new Date().toISOString();

const FULL: Dashboard = {
  first_name: "Ada",
  plan: {
    country: "DE",
    steps: [
      { code: "de-ausbildung", name: "Ausbildung" },
      { code: "de-blue-card", name: "EU Blue Card" },
    ],
    chosen_at: NOW,
  },
  todos: {
    open: 2,
    done: 1,
    total: 3,
    next: [
      { id: "t1", title: "Book Goethe B1 exam" },
      { id: "t2", title: "Get police certificate" },
    ],
  },
  journey: {
    xp: 150,
    level: 2,
    level_name: "Preparing",
    next_level_xp: 300,
    badges: 2,
    quests_done: 2,
    quests_total: 7,
    next_quest: { title: "Reach German B1", href: "/ai/journey" },
  },
  tracker: {
    active: 2,
    applied: 1,
    interviews: 1,
    offers: 0,
    by_state: [{ state: "interview", count: 1 }],
    recent: [
      {
        id: "c1",
        kind: "job",
        title: "Pflegefachkraft trainee",
        organisation: "Charité",
        state: "interview",
        state_label: "Interview",
        updated_at: NOW,
      },
    ],
  },
  study: { active: 1, submitted: 0, offers: 0 },
  deadlines: {
    upcoming: 1,
    next: [
      {
        id: "d1",
        title: "MSc Nursing",
        organisation: "TU Berlin",
        date: "2027-01-05",
        days_left: 11,
      },
    ],
  },
  documents: {
    uploaded: 4,
    expiring: [{ id: "x1", name: "Passport", expires_on: "2027-02-01", expired: false }],
    cvs: 1,
    cover_letters: 1,
    statements: 0,
  },
  jobs: { saved: 5, alerts_on: true, answer_packs: 2 },
  practice: { sessions: 3, completed: 2, last_at: NOW },
  profile: { confirmed: 9, to_check: 2, shared: true, views: 4 },
  subscription: { plan: "Free", paid: false, ends_at: null },
  activity: [{ kind: "todo", text: "Done: Translate degree", at: NOW, href: "/ai/plan" }],
};

function renderDashboard(data: Dashboard) {
  api.GET.mockImplementation(() => ok(data));
  render(
    <QueryClientProvider client={makeQueryClient()}>
      <DashboardView />
    </QueryClientProvider>,
  );
}

describe("DashboardView", () => {
  it("sums up the plan, applications, deadlines, documents and activity", async () => {
    renderDashboard(FULL);
    expect(await screen.findByRole("heading", { name: "Welcome back, Ada" })).toBeInTheDocument();
    expect(screen.getByText(/Your move to Germany/)).toHaveTextContent("Ausbildung → EU Blue Card");

    const next = screen.getByRole("region", { name: "Next steps" });
    expect(within(next).getByText("Book Goethe B1 exam")).toBeInTheDocument();
    expect(
      within(next).getByRole("link", { name: /Next quest: Reach German B1/ }),
    ).toBeInTheDocument();

    const apps = screen.getByRole("region", { name: "Applications" });
    expect(within(apps).getByText("Pflegefachkraft trainee")).toBeInTheDocument();
    expect(within(apps).getByText("Interview")).toBeInTheDocument();
    expect(
      within(apps).getByRole("link", { name: /1 study application in progress/ }),
    ).toBeInTheDocument();

    expect(
      within(screen.getByRole("region", { name: "Deadlines" })).getByText("11 days"),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Documents" })).getByText(/Expires/),
    ).toBeInTheDocument();
    expect(screen.getByText("Done: Translate degree")).toBeInTheDocument();
    expect(screen.getByText("On · 4 views")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Journey.*Preparing/ })).toHaveAttribute(
      "href",
      "/ai/journey",
    );
  });

  it("guides a brand-new user and survives a section that didn't load", async () => {
    renderDashboard({
      ...FULL,
      plan: null,
      todos: { open: 0, done: 0, total: 0, next: [] },
      tracker: { active: 0, applied: 0, interviews: 0, offers: 0, by_state: [], recent: [] },
      study: { active: 0, submitted: 0, offers: 0 },
      deadlines: { upcoming: 0, next: [] },
      documents: null,
      activity: [],
    });
    expect(await screen.findByRole("link", { name: "Choose a pathway" })).toBeInTheDocument();
    expect(screen.getByText(/your to-do list appears here/)).toBeInTheDocument();
    expect(screen.getByText(/Save a job or programme/)).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Documents" })).getByText(/couldn.t load this/),
    ).toBeInTheDocument();
  });
});

describe("timeAgo", () => {
  it("reads naturally", () => {
    const now = new Date("2026-12-25T12:00:00Z");
    expect(timeAgo("2026-12-25T11:59:30Z", now)).toBe("just now");
    expect(timeAgo("2026-12-25T11:55:00Z", now)).toBe("5 min ago");
    expect(timeAgo("2026-12-25T09:00:00Z", now)).toBe("3 h ago");
    expect(timeAgo("2026-12-24T12:00:00Z", now)).toBe("yesterday");
    expect(timeAgo("2026-12-21T12:00:00Z", now)).toBe("4 days ago");
  });
});
