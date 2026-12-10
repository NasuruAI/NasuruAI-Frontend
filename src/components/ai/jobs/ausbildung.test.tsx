import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ai } from "@/lib/ai/client";
import { orderedForBoard } from "@/lib/ai/ausbildung";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import type { ProgrammeResult } from "@/lib/ai/study";
import { AusbildungView } from "./AusbildungView";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ai/jobs/ausbildung",
}));

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn() } };
});

const api = ai as unknown as Record<"GET" | "POST", ReturnType<typeof vi.fn>>;
const ok = (data: unknown) =>
  Promise.resolve({ data, response: new Response(null, { status: 200 }) });

afterEach(() => vi.resetAllMocks());

function programme(id: string, patch: Partial<ProgrammeResult> = {}): ProgrammeResult {
  return {
    id,
    name: `Trade ${id}`,
    level: "vocational",
    subject: "",
    language: "de",
    duration_months: 36,
    url: "",
    recommended: false,
    training_pay: "",
    german_level: "B1",
    institution: {
      id: "i1",
      name: "German Ausbildung providers (various)",
      city: "",
      country: "DE",
    },
    admissibility: "maybe",
    cost: { after_scholarships_ngn: "0" },
    flags: {},
    next_intake: null,
    scholarships: [],
    source: {
      name: "Make it in Germany",
      url: "https://x",
      verified_at: "2000-01-01",
      stale: true,
    },
    ...patch,
  } as unknown as ProgrammeResult;
}

const nursing = programme("nursing", {
  name: "Nursing (Pflegefachfrau/-mann)",
  recommended: true,
  german_level: "B2",
  training_pay: "€1,340–1,500/month",
});

const guide = {
  country: "DE",
  country_name: "Germany",
  steps_written: true,
  route: "Working in Germany (incl. vocational training / Ausbildung)",
  checked_on: "2026-12-10",
  steps: [],
  red_flags: [],
  portals: [
    {
      name: "Bundesagentur für Arbeit: Ausbildung search (official)",
      url: "https://web.arbeitsagentur.de/ausbildungssuche",
    },
    { name: "Make it in Germany: Jobs", url: "https://www.make-it-in-germany.com/en/jobs" },
  ],
  rules: [],
};

function wrap(children: React.ReactNode) {
  return <QueryClientProvider client={makeQueryClient()}>{children}</QueryClientProvider>;
}

function boardApi(destination = "DE") {
  api.GET.mockImplementation((path: string) => {
    if (path === "/api/ai/v1/me/") return ok({ destination });
    if (path === "/api/ai/v1/study/programmes/") {
      return ok({
        country: "DE",
        count: 2,
        page: 1,
        page_size: 25,
        results: [programme("hospitality", { name: "Hotel and hospitality" }), nursing],
        not_shown: { not_admissible: 0 },
        your_grade: null,
      });
    }
    if (path === "/api/ai/v1/guide/job-offer/") return ok(guide);
    return ok({});
  });
}

describe("orderedForBoard", () => {
  it("puts the recommended pick first, then orders by name", () => {
    const ordered = orderedForBoard([
      programme("b", { name: "Bravo" }),
      nursing,
      programme("a", { name: "Alpha" }),
    ]);
    expect(ordered.map((p) => p.name)).toEqual([
      "Nursing (Pflegefachfrau/-mann)",
      "Alpha",
      "Bravo",
    ]);
  });
});

describe("AusbildungView", () => {
  it("leads with the recommended nursing pick, its pay and the B2 gate", async () => {
    boardApi();
    render(wrap(<AusbildungView />));
    expect(await screen.findByText("Recommended for Nigerians")).toBeInTheDocument();
    expect(screen.getByText("Nursing (Pflegefachfrau/-mann)")).toBeInTheDocument();
    expect(screen.getByText("€1,340–1,500/month")).toBeInTheDocument();
    // The B2 gate is named on the card and headlined as the one requirement.
    expect(screen.getByText("German B2")).toBeInTheDocument();
    expect(screen.getByText("One gate: German at B2")).toBeInTheDocument();
    // And the other trade shows too.
    expect(screen.getByText("Hotel and hospitality")).toBeInTheDocument();
  });

  it("links the B2 gate to the Journey and lists the official training portals", async () => {
    boardApi();
    render(wrap(<AusbildungView />));
    const journey = await screen.findByRole("link", { name: /Track German in your Journey/ });
    expect(journey).toHaveAttribute("href", "/ai/journey");
    const portal = await screen.findByRole("link", { name: /Bundesagentur für Arbeit/ });
    expect(portal).toHaveAttribute("href", "https://web.arbeitsagentur.de/ausbildungssuche");
    expect(portal).toHaveAttribute("target", "_blank");
  });

  it("notes when the candidate isn't set to Germany", async () => {
    boardApi("GB");
    render(wrap(<AusbildungView />));
    expect(await screen.findByText("Ausbildung is a route to Germany")).toBeInTheDocument();
  });
});
