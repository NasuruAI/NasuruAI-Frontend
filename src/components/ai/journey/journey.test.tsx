import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ui/Announcer";
import { ai } from "@/lib/ai/client";
import { type Journey, levelProgress } from "@/lib/ai/journey";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { JourneyView } from "./JourneyView";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() } };
});

const api = ai as unknown as Record<"GET" | "POST", ReturnType<typeof vi.fn>>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

afterEach(() => vi.resetAllMocks());

const quest = (code: string, status: Journey["quests"][number]["status"], patch = {}) => ({
  code,
  title: `Quest ${code}`,
  why: "why",
  xp: 100,
  badge: `${code} badge`,
  href: `/ai/${code}`,
  status,
  ...patch,
});

const journey = (patch: Partial<Journey> = {}): Journey => ({
  xp: 250,
  level: 2,
  level_name: "Getting ready",
  next_level_xp: 400,
  quests: [
    quest("profile", "done"),
    quest("german_b2", "active", { title: "Reach German B2" }),
    quest("ready", "locked"),
  ],
  badges: [{ code: "profile", title: "Explorer", earned_at: "2026-12-10T10:00:00Z" }],
  new_badges: [],
  ...patch,
});

function wrap(ui: React.ReactNode) {
  return render(
    <QueryClientProvider client={makeQueryClient()}>
      <AnnouncerProvider>{ui}</AnnouncerProvider>
    </QueryClientProvider>,
  );
}

describe("levelProgress", () => {
  it("is the share of the way to the next threshold", () => {
    expect(levelProgress({ xp: 250, next_level_xp: 400 })).toBe(63);
  });
  it("is full at the top level", () => {
    expect(levelProgress({ xp: 1150, next_level_xp: null })).toBe(100);
  });
});

describe("JourneyView", () => {
  it("shows the level, XP, badges and the B2 hero quest", async () => {
    api.GET.mockImplementation(() => ok(journey()));
    wrap(<JourneyView />);

    expect(await screen.findByText("Getting ready")).toBeInTheDocument();
    expect(screen.getByText("Reach German B2")).toBeInTheDocument();
    expect(screen.getByText("Hardest gate")).toBeInTheDocument(); // the hero marker
    expect(screen.getByText("Explorer")).toBeInTheDocument(); // earned badge
  });

  it("acknowledges a freshly unlocked badge so it only celebrates once", async () => {
    api.GET.mockImplementation(() => ok(journey({ new_badges: ["profile"] })));
    api.POST.mockImplementation(() => ok({ cleared: 1 }));
    wrap(<JourneyView />);

    expect(await screen.findByText("New badge unlocked!")).toBeInTheDocument();
    await waitFor(() => expect(api.POST).toHaveBeenCalledTimes(1));
    expect(api.POST.mock.calls[0][0]).toBe("/api/ai/v1/me/journey/seen/");
  });
});
