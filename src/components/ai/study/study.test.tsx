import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import {
  DEFAULT_STUDY_FILTERS,
  filterChips,
  programmeCostLines,
  type ProgrammeDetail,
  type ProgrammeResult,
  scholarshipValueText,
} from "@/lib/ai/study";
import { DeadlinesView } from "./DeadlinesView";
import { FeaturedScholarshipPopup } from "./FeaturedScholarshipPopup";
import { ProgrammeDetailView } from "./ProgrammeDetailView";
import { ProgrammeSearchView } from "./ProgrammeSearchView";
import { ScholarshipDetailView } from "./ScholarshipDetailView";
import { ScholarshipsView } from "./ScholarshipsView";

const { apiFetch, push } = vi.hoisted(() => ({ apiFetch: vi.fn(), push: vi.fn() }));

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() } };
});

vi.mock("@/lib/api", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/api")>();
  return { ...original, apiFetch };
});

// The shared ProgrammeCatalogue syncs its search to the URL via the app router.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ai/study",
}));

const api = ai as unknown as Record<"GET" | "POST" | "PATCH" | "DELETE", ReturnType<typeof vi.fn>>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

afterEach(() => vi.resetAllMocks());

function wrap(children: React.ReactNode) {
  return (
    <QueryClientProvider client={makeQueryClient()}>
      <AnnouncerProvider>{children}</AnnouncerProvider>
    </QueryClientProvider>
  );
}

function programme(id: string, patch: Partial<ProgrammeResult> = {}): ProgrammeResult {
  return {
    id,
    name: `MSc Data Science ${id}`,
    level: "master",
    subject: "Data Science",
    language: "en",
    duration_months: 12,
    url: "https://uni.example/apply",
    recommended: false,
    training_pay: "",
    german_level: "",
    institution: { id: "inst-1", name: "Example University", city: "London", country: "GB" },
    admissibility: "admissible",
    cost: {
      lines: [
        {
          label: "Tuition",
          amount: "20000",
          currency: "GBP",
          per: "year",
          total: "20000",
          ngn: "40000000",
          rate: null,
          source_name: "Example University",
          source_url: "https://uni.example",
          verified_at: "2026-01-01",
          stale: false,
        },
      ],
      proof_of_funds: [],
      spend_ngn: "40000000",
      after_scholarships_ngn: "40000000",
      automatic_scholarship_ngn: "0",
      competitive_scholarships: [],
      proof_of_funds_ngn: "0",
      complete: true,
      missing: [],
    },
    flags: {
      post_study_work: true,
      pgwp_eligible: null,
      licensed_student_sponsor: true,
      designated_learning_institution: null,
      shortage_subject: false,
    },
    next_intake: { starts_on: "2027-09-20", deadline: "2027-06-30", note: "" },
    scholarships: [],
    source: {
      name: "Example data",
      url: "https://uni.example",
      verified_at: "2026-01-01T00:00:00Z",
      stale: false,
    },
    ...patch,
  };
}

function programmeDetail(id: string, patch: Partial<ProgrammeDetail> = {}): ProgrammeDetail {
  return {
    ...programme(id),
    admissibility_checks: [
      {
        kind: "uk_class",
        requirement: "Upper second or equivalent",
        outcome: "pass",
        detail: "Your 2:1 meets this.",
      },
    ],
    intakes: [
      {
        id: "intake-1",
        programme: id,
        starts_on: "2027-09-20",
        deadline: "2027-06-30",
        deadline_note: "",
      },
    ],
    ...patch,
  };
}

describe("study helpers", () => {
  it("builds one chip per active filter, with what clears it", () => {
    const chips = filterChips({
      ...DEFAULT_STUDY_FILTERS,
      subject: "Data Science",
      postStudyWork: true,
      tuitionMax: 50_000_000,
    });
    expect(chips.map((chip) => chip.label)).toEqual([
      "Data Science",
      "Leads to post-study work",
      "Under ₦50,000,000",
    ]);
    expect(chips.find((chip) => chip.key === "psw")?.clear).toEqual({ postStudyWork: false });
  });

  it("formats a scholarship's value from whichever field is set", () => {
    expect(scholarshipValueText({ value_text: "Full tuition + stipend" })).toBe(
      "Full tuition + stipend",
    );
    expect(scholarshipValueText({ covers_full_tuition: true })).toBe("Full tuition");
    expect(scholarshipValueText({ value_amount: "1200", value_currency: "GBP" })).toBe("£1,200");
    expect(scholarshipValueText({})).toBe("Amount not stated");
  });

  it("turns a programme's cost into CostBreakdown lines, leaving out unconverted ones", () => {
    const lines = programmeCostLines({
      lines: [
        {
          label: "Tuition",
          amount: "20000",
          currency: "GBP",
          per: "year",
          total: "20000",
          ngn: "40000000",
          rate: null,
          source_name: "Uni",
          source_url: "https://uni.example",
          verified_at: null,
          stale: false,
        },
        {
          label: "Unpriced extra",
          amount: "0",
          currency: "GBP",
          per: "",
          total: "0",
          ngn: null,
          rate: null,
          source_name: null,
          source_url: null,
          verified_at: null,
          stale: false,
        },
      ],
      proof_of_funds: [
        {
          label: "Blocked account",
          amount: "11904",
          currency: "EUR",
          per: "once",
          total: "11904",
          ngn: "20236800",
          rate: null,
          source_name: null,
          source_url: null,
          verified_at: null,
          stale: false,
        },
      ],
      spend_ngn: "40000000",
      after_scholarships_ngn: "40000000",
      automatic_scholarship_ngn: "0",
      competitive_scholarships: [],
      proof_of_funds_ngn: "20236800",
      complete: false,
      missing: ["no exchange rate for Unpriced extra"],
    });
    expect(lines.map((line) => line.label)).toEqual(["Tuition", "Blocked account"]);
    expect(lines[0].kind).toBe("tuition");
    expect(lines[1].kind).toBe("proof_of_funds");
  });
});

describe("ProgrammeSearchView", () => {
  it("lists the applications you've started under My applications", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/") return ok({ destination: "DE" });
      if (path === "/api/ai/v1/me/grade/") return ok({ degree: {}, converted: null });
      if (path === "/api/applications/") {
        return ok({
          count: 1,
          next: null,
          previous: null,
          results: [
            {
              id: "a1",
              school: "s1",
              school_name: "HWR Berlin",
              school_city: "Berlin",
              programme: "p1",
              programme_name: "International Business",
              intake: "October 2027",
              status: "draft",
              status_display: "Draft",
              target_submission_date: null,
              checklist: {
                percent_complete: 0,
                percent_uploaded: 0,
                required_count: 7,
                verified_count: 0,
              },
            },
          ],
        });
      }
      return ok({
        country: "DE",
        count: 0,
        page: 1,
        page_size: 25,
        results: [],
        not_shown: { not_admissible: 0 },
        your_grade: null,
      });
    });

    render(wrap(<ProgrammeSearchView />));
    const tab = await screen.findByRole("tab", { name: /My applications/ });
    await waitFor(() => expect(tab).toHaveTextContent("1"));
    fireEvent.mouseDown(tab);
    fireEvent.click(tab);
    const link = await screen.findByRole("link", { name: /International Business/ });
    expect(link).toHaveAttribute("href", "/ai/my-application/a1");
    expect(screen.getByText("0 of 7 required documents verified")).toBeInTheDocument();
  });

  it("shows the full shared programme catalogue under the All programmes tab", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/") return ok({ destination: "GB" });
      if (path === "/api/ai/v1/me/grade/") return ok({ degree: {}, converted: null });
      return ok({
        country: "GB",
        count: 0,
        page: 1,
        page_size: 25,
        results: [],
        not_shown: { not_admissible: 0 },
        your_grade: null,
      });
    });
    apiFetch.mockImplementation((path: string) =>
      Promise.resolve(
        path.includes("programme-filters")
          ? { countries: [], levels: [], school_types: [], currencies: [] }
          : {
              count: 1,
              next: null,
              previous: null,
              results: [
                {
                  id: "catalogue-programme",
                  name: "Catalogue-only programme",
                  level: "postgraduate",
                  duration_months: 12,
                  tuition_amount: "10000",
                  tuition_currency: "GBP",
                  language_of_instruction: "English",
                  intakes: [],
                  application_opens: null,
                  application_deadline: null,
                  school: {
                    id: "catalogue-school",
                    name: "Catalogue University",
                    kind: "university",
                    country_name: "United Kingdom",
                    country_code: "GB",
                    city: "London",
                    province: "",
                    website: "",
                    description: "",
                    logo_url: "",
                  },
                  applyboard: {},
                },
              ],
            },
      ),
    );

    render(wrap(<ProgrammeSearchView />));

    // The catalogue lives under its own tab, not stacked below the ranked results.
    await userEvent.click(screen.getByRole("tab", { name: "All programmes" }));
    expect(await screen.findByRole("heading", { name: "Catalogue-only programme" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "All programmes" })).toBeVisible();
  });

  it("shows your grade, the results, and includes not-admissible ones when asked", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/") return ok({ destination: "GB" });
      if (path === "/api/ai/v1/me/grade/") {
        return ok({
          degree: {},
          converted: {
            as_written: "4.21/5.00",
            uk_class: "2:1",
            uk_class_label: "Upper second",
            german_grade: "1.6",
            cgpa: null,
            scale: null,
            working: "1 + 3 × …",
            indicative: true,
          },
        });
      }
      return ok({
        country: "GB",
        count: 1,
        page: 1,
        page_size: 25,
        results: [programme("a")],
        not_shown: { not_admissible: 1 },
        your_grade: null,
      });
    });
    render(wrap(<ProgrammeSearchView />));
    expect(await screen.findByText("MSc Data Science a")).toBeInTheDocument();
    expect(screen.getByText(/converts to Upper second/)).toBeInTheDocument();
    expect(screen.getByText(/1 hidden \(not admissible\)/)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("switch", { name: /Include programmes you're not admissible/ }),
    );
    await waitFor(() =>
      expect(
        api.GET.mock.calls.some(
          ([path, options]) =>
            path === "/api/ai/v1/study/programmes/" &&
            options?.params?.query?.include_not_admissible === true,
        ),
      ).toBe(true),
    );
  });
});

describe("ProgrammeDetailView", () => {
  function detailApi(detail: ProgrammeDetail, applications: unknown[] = []) {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/study/programmes/{programme_id}/") return ok(detail);
      if (path === "/api/applications/") {
        return ok({
          count: applications.length,
          next: null,
          previous: null,
          results: applications,
        });
      }
      if (path === "/api/ai/v1/me/applications/") return ok({ columns: [] });
      if (path === "/api/ai/v1/handoff/disclosure/") {
        return ok({ version: "v1", text: "We'll only contact you about what you send us." });
      }
      return ok({});
    });
  }

  it("shows admissibility checks and adds the programme to the board", async () => {
    detailApi(programmeDetail("p1"));
    api.POST.mockImplementation(() => ok({ id: "card-1" }, 201));
    render(wrap(<ProgrammeDetailView id="p1" />));
    expect(await screen.findByText("MSc Data Science p1")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: "Can I get in?" }));
    expect(await screen.findByText("UK class: Upper second or equivalent")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add to board" }));
    await waitFor(() => expect(api.POST).toHaveBeenCalled());
    expect(api.POST.mock.calls[0][0]).toBe("/api/ai/v1/me/applications/");
    expect(api.POST.mock.calls[0][1].body).toEqual({ programme: "p1", intake: "intake-1" });
  });

  it("starts an application for the programme's intake and opens it", async () => {
    const detail = programmeDetail("p1");
    detailApi(detail);
    api.POST.mockImplementation(() => ok({ id: "a1", status: "draft" }, 201));
    render(wrap(<ProgrammeDetailView id="p1" />));
    await screen.findByText("MSc Data Science p1");

    fireEvent.click(await screen.findByRole("button", { name: "Apply" }));
    expect(await screen.findByText("Start your application")).toBeInTheDocument();
    expect(screen.getByText("Intake: September 2027")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Start application" }));
    await waitFor(() => expect(api.POST).toHaveBeenCalled());
    expect(api.POST.mock.calls[0][0]).toBe("/api/applications/");
    expect(api.POST.mock.calls[0][1].body).toEqual({
      school: detail.institution.id,
      programme: "p1",
      intake: "September 2027",
    });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/ai/my-application/a1"));
  });

  it("links to the application already open for this programme", async () => {
    detailApi(programmeDetail("p1"), [
      { id: "a9", programme: "p1", status: "preparing", status_display: "Preparing documents" },
    ]);
    render(wrap(<ProgrammeDetailView id="p1" />));
    await screen.findByText("MSc Data Science p1");
    const link = await screen.findByRole("link", { name: /View your application/ });
    expect(link).toHaveAttribute("href", "/ai/my-application/a9");
    expect(screen.queryByRole("button", { name: "Apply" })).not.toBeInTheDocument();
  });

  it("only sends the handoff request once the disclosure is agreed to", async () => {
    detailApi(programmeDetail("p1"));
    api.POST.mockImplementation(() => ok({ id: "h1", status: "requested" }, 201));
    render(wrap(<ProgrammeDetailView id="p1" />));
    await screen.findByText("MSc Data Science p1");

    fireEvent.click(screen.getAllByRole("button", { name: "Want a person to handle this?" })[0]);
    await screen.findByText(/We'll only contact you/);
    const send = screen.getByRole("button", { name: "Send to the agency" });
    fireEvent.click(send);
    expect(api.POST).not.toHaveBeenCalled();
    expect(await screen.findByText("Read and agree to the disclosure first.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(send);
    await waitFor(() => expect(api.POST).toHaveBeenCalled());
    expect(api.POST.mock.calls[0][1].body).toMatchObject({ consent: true, programme_ids: ["p1"] });
  });
});

describe("ScholarshipsView and ScholarshipDetailView", () => {
  it("lists scholarships with their value and deadline", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/") return ok({ destination: "GB" });
      if (path === "/api/ai/v1/study/scholarships/") {
        return ok([
          {
            id: "s1",
            name: "Chevening Scholarships",
            provider: "FCDO",
            covers_full_tuition: true,
            return_home_required: true,
            awards_count: 50,
          },
        ]);
      }
      return ok({});
    });
    render(wrap(<ScholarshipsView />));
    expect(await screen.findByText("Chevening Scholarships")).toBeInTheDocument();
    expect(screen.getByText("Full tuition")).toBeInTheDocument();
    expect(screen.getByText("You must return home after")).toBeInTheDocument();
  });

  it("pins featured scholarships in their own section above the rest", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/") return ok({ destination: "GB" });
      if (path === "/api/ai/v1/study/scholarships/") {
        return ok([
          { id: "f1", name: "Featured Award", provider: "Gov", featured: true },
          { id: "n1", name: "Ordinary Award", provider: "Trust", featured: false },
        ]);
      }
      return ok({});
    });
    render(wrap(<ScholarshipsView />));
    expect(await screen.findByText("Featured Award")).toBeInTheDocument();
    // The featured section exists and the featured award is inside it.
    const featuredList = screen.getByRole("list", { name: "Featured scholarships" });
    expect(featuredList).toHaveTextContent("Featured Award");
    expect(featuredList).not.toHaveTextContent("Ordinary Award");
    expect(screen.getByText("Ordinary Award")).toBeInTheDocument();
  });

  it("explains why a scholarship is or isn't a fit", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/study/scholarships/{scholarship_id}/") {
        return ok({
          id: "s1",
          name: "For Nigerians",
          provider: "P",
          value_text: "₦500,000",
          status: "not_eligible",
          checks: [
            { kind: "nationality", outcome: "pass", detail: "Your nationality is eligible." },
            { kind: "deadline", outcome: "fail", detail: "The deadline has passed." },
          ],
        });
      }
      return ok({});
    });
    render(wrap(<ScholarshipDetailView id="s1" />));
    expect(await screen.findByText("For Nigerians")).toBeInTheDocument();
    expect(screen.getByText("Not eligible yet")).toBeInTheDocument();
    expect(screen.getByText("The deadline has passed.")).toBeInTheDocument();
  });
});

describe("FeaturedScholarshipPopup", () => {
  beforeEach(() => sessionStorage.clear());

  const featured = [{ id: "s1", name: "DAAD Scholarship", provider: "DAAD", featured: true }];

  it("opens once with the featured scholarships and a link to see all", async () => {
    api.GET.mockImplementation((path: string) =>
      path === "/api/ai/v1/study/scholarships/featured/" ? ok(featured) : ok({}),
    );
    render(wrap(<FeaturedScholarshipPopup />));
    expect(await screen.findByText("Scholarships open now")).toBeInTheDocument();
    expect(screen.getByText("DAAD Scholarship")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /See all scholarships/ })).toHaveAttribute(
      "href",
      "/ai/study/scholarships",
    );
    // Shown-once flag is set so it won't reappear this session.
    await waitFor(() =>
      expect(sessionStorage.getItem("nasuru:featured-scholarships-seen")).toBe("1"),
    );
  });

  it("renders nothing when there are no featured scholarships", async () => {
    api.GET.mockImplementation((path: string) =>
      path === "/api/ai/v1/study/scholarships/featured/" ? ok([]) : ok({}),
    );
    render(wrap(<FeaturedScholarshipPopup />));
    await waitFor(() =>
      expect(api.GET.mock.calls.some(([p]) => p.endsWith("/featured/"))).toBe(true),
    );
    expect(screen.queryByText("Scholarships open now")).toBeNull();
  });

  it("stays closed if already shown this session", async () => {
    sessionStorage.setItem("nasuru:featured-scholarships-seen", "1");
    api.GET.mockImplementation((path: string) =>
      path === "/api/ai/v1/study/scholarships/featured/" ? ok(featured) : ok({}),
    );
    render(wrap(<FeaturedScholarshipPopup />));
    await waitFor(() =>
      expect(api.GET.mock.calls.some(([p]) => p.endsWith("/featured/"))).toBe(true),
    );
    expect(screen.queryByText("Scholarships open now")).toBeNull();
  });
});

describe("DeadlinesView", () => {
  it("lists deadlines soonest first and downloads the calendar feed", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/deadlines/") {
        return ok({
          results: [
            {
              id: "c1",
              type: "application",
              kind: "programme",
              title: "MSc Data Science",
              organisation: "Example University",
              country: "GB",
              state: "saved",
              date: "2027-06-30",
              note: "",
            },
          ],
        });
      }
      if (path === "/api/ai/v1/me/deadlines/ics/") {
        return ok(new Blob(["BEGIN:VCALENDAR"]), 200);
      }
      return ok({});
    });
    (URL as unknown as { createObjectURL: () => string }).createObjectURL = vi.fn(
      () => "blob:mock",
    );
    (URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = vi.fn();

    render(wrap(<DeadlinesView />));
    expect(await screen.findByText("Example University")).toBeInTheDocument();
    expect(screen.getByText("MSc Data Science")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add to calendar" }));
    await waitFor(() =>
      expect(api.GET.mock.calls.some(([path]) => path === "/api/ai/v1/me/deadlines/ics/")).toBe(
        true,
      ),
    );
  });
});
