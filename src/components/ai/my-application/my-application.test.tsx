import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { DocumentsView } from "../documents/DocumentsView";
import { ReferralsView } from "../referrals/ReferralsView";
import { ApplicationDetailView } from "./ApplicationDetailView";
import { MyApplicationsView } from "./MyApplicationsView";
import { NewApplicationView } from "./NewApplicationView";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/ai/my-application",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() } };
});

// The /ai/my-application/new picker now reads the shared programme catalogue.
vi.mock("@/lib/public-programmes", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/public-programmes")>();
  return {
    ...original,
    fetchPublicProgrammeFilterOptions: vi.fn(async () => ({
      countries: [],
      levels: [],
      school_types: [],
      currencies: [],
    })),
    fetchPublicProgrammes: vi.fn(async () => ({
      count: 1,
      next: null,
      previous: null,
      results: [
        {
          id: "p1",
          name: "MSc Data Science",
          level: "postgraduate",
          duration_months: 24,
          tuition_amount: "12000",
          tuition_currency: "EUR",
          language_of_instruction: "English",
          intakes: ["2027-10-01"],
          application_opens: null,
          application_deadline: null,
          school: {
            id: "s1",
            name: "Example University",
            kind: "",
            country_name: "Germany",
            country_code: "DEU",
            city: "Berlin",
            province: "Berlin",
            website: "",
            description: "",
            logo_url: "https://example.test/logo.png",
          },
          applyboard: {
            program_level_label: "Master's Degree",
            min_length: 24,
            max_length: 24,
            application_fee: 100,
            program_intakes: [{ startDate: "2027-10-01" }],
            tags: ["scholarships_available"],
            success_score: { label: "High" },
            application_enabled: true,
          },
        },
      ],
    })),
  };
});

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

describe("MyApplicationsView", () => {
  it("lists applications with their checklist progress", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/applications/") {
        return ok({
          count: 1,
          next: null,
          previous: null,
          results: [
            {
              id: "a1",
              school: "s1",
              school_name: "Example University",
              programme: "p1",
              programme_name: "MSc Data Science",
              intake: "October 2027",
              status: "preparing",
              status_display: "Preparing documents",
              target_submission_date: null,
              checklist: {
                percent_complete: 50,
                percent_uploaded: 60,
                required_count: 10,
                verified_count: 5,
              },
            },
          ],
        });
      }
      return ok({});
    });
    render(wrap(<MyApplicationsView />));
    expect(await screen.findByText("Example University")).toBeInTheDocument();
    expect(screen.getByText(/MSc Data Science/)).toBeInTheDocument();
    expect(screen.getByText(/5 of 10 required documents verified/)).toBeInTheDocument();
  });

  it("shows an empty state with no applications", async () => {
    api.GET.mockImplementation(() => ok({ count: 0, next: null, previous: null, results: [] }));
    render(wrap(<MyApplicationsView />));
    expect(await screen.findByText("No applications yet")).toBeInTheDocument();
  });

  it("shows a generic error (no access-fee paywall) when loading fails", async () => {
    // The one-time access fee is retired: even a 403 is just an error now, never
    // a prompt to "activate access" / go to checkout.
    api.GET.mockImplementation(() =>
      Promise.resolve({
        error: { detail: "You do not have permission.", code: "permission_denied" },
        response: new Response(null, { status: 403 }),
      }),
    );
    render(wrap(<MyApplicationsView />));
    expect(await screen.findByText("We couldn't load your applications.")).toBeInTheDocument();
    expect(screen.queryByText("Activate your access")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Activate access" })).not.toBeInTheDocument();
  });
});

describe("NewApplicationView", () => {
  it("shows catalogue programmes as cards and creates an application from a selected intake", async () => {
    api.POST.mockReturnValue(ok({ id: "a1" }));
    render(wrap(<NewApplicationView />));
    expect(await screen.findByRole("heading", { name: "MSc Data Science" })).toBeInTheDocument();
    expect(screen.getByText("Scholarships Available")).toBeInTheDocument();
    expect(screen.getByText("Berlin, DEU")).toBeInTheDocument();
    expect(screen.getByText("Oct 2027")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create application" }));
    await waitFor(() =>
      expect(api.POST).toHaveBeenCalledWith(
        "/api/applications/",
        expect.objectContaining({
          body: { school: "s1", programme: "p1", intake: "2027-10-01" },
        }),
      ),
    );
  });
});

describe("ApplicationDetailView", () => {
  it("groups checklist items by status and shows progress", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/applications/{id}/") {
        return ok({
          id: "a1",
          school: "s1",
          school_name: "Example University",
          programme: "p1",
          programme_name: "MSc Data Science",
          intake: "October 2027",
          status: "preparing",
          status_display: "Preparing documents",
          target_submission_date: null,
          checklist: null,
        });
      }
      if (path === "/api/applications/{id}/checklist/") {
        return ok({
          id: "c1",
          progress_basis: "verified",
          percent_complete: 50,
          percent_uploaded: 50,
          required_count: 2,
          verified_count: 1,
          uploaded_count: 1,
          source_version: 1,
          categories: [
            {
              category: "Academic",
              slug: "academic",
              total: 2,
              verified: 1,
              uploaded: 1,
              percent: 50,
            },
          ],
          items: [
            {
              id: "i1",
              label: "Degree certificate",
              description: "",
              help_text: "",
              category_name: "Academic",
              category_slug: "academic",
              is_required: true,
              priority: "high",
              evidence_type: "document",
              accepted_file_types: [".pdf"],
              max_file_size_mb: 10,
              status: "verified",
              status_display: "Verified",
              rejection_reason: "",
              due_date: null,
              document: null,
              updated_at: "2026-01-01T00:00:00Z",
            },
            {
              id: "i2",
              label: "Transcript",
              description: "",
              help_text: "",
              category_name: "Academic",
              category_slug: "academic",
              is_required: true,
              priority: "high",
              evidence_type: "document",
              accepted_file_types: [".pdf"],
              max_file_size_mb: 10,
              status: "rejected",
              status_display: "Needs attention",
              rejection_reason: "Pages are missing.",
              due_date: null,
              document: null,
              updated_at: "2026-01-01T00:00:00Z",
            },
          ],
        });
      }
      return ok({});
    });
    render(wrap(<ApplicationDetailView id="a1" />));
    expect(await screen.findByText("Example University")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "MSc Data Science" })).toBeInTheDocument();
    expect(screen.getByText("October 2027")).toBeInTheDocument();
    // Where it is on the journey (phones get the compact form of the stepper).
    expect(screen.getByText(/Step 2 of 7/)).toBeInTheDocument();
    // A rejected upload is called out, and leads the Pending group.
    expect(await screen.findByText("A document needs another look")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Degree certificate/ })).toBeInTheDocument();

    // On a phone, an item's details open over the list.
    fireEvent.click(screen.getByRole("button", { name: /Transcript/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Transcript" })).toBeInTheDocument();
    expect(within(dialog).getByText("Pages are missing.")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Replace" })).toBeInTheDocument();
  });

  it("puts the details beside the list on a tablet or desktop", async () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query === "(min-width: 768px)",
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    const item = (id: string, label: string, status: string) => ({
      id,
      label,
      description: `About ${label}`,
      help_text: "",
      category_name: "Documents",
      category_slug: "documents",
      is_required: true,
      priority: "medium",
      evidence_type: "document",
      accepted_file_types: [".pdf"],
      max_file_size_mb: 10,
      status,
      status_display: status,
      rejection_reason: "",
      due_date: null,
      document: null,
      updated_at: "2026-01-01T00:00:00Z",
    });
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/applications/{id}/") {
        return ok({
          id: "a1",
          school: "s1",
          school_name: "Example University",
          programme: "p1",
          programme_name: "MSc Data Science",
          intake: "October 2027",
          status: "submitted",
          status_display: "Submitted to school",
          target_submission_date: null,
          checklist: null,
        });
      }
      if (path === "/api/applications/{id}/checklist/") {
        return ok({
          id: "c1",
          progress_basis: "verified",
          percent_complete: 0,
          percent_uploaded: 0,
          required_count: 2,
          verified_count: 0,
          uploaded_count: 1,
          source_version: 1,
          categories: [],
          items: [item("i1", "CV", "pending_review"), item("i2", "Passport copy", "not_started")],
        });
      }
      return ok({});
    });
    try {
      render(wrap(<ApplicationDetailView id="a1" />));
      // The first thing still to do is open beside the list from the start.
      const details = await screen.findByRole("region", { name: "Requirement details" });
      expect(within(details).getByRole("heading", { name: "Passport copy" })).toBeInTheDocument();
      expect(within(details).getByText("To be completed by you")).toBeInTheDocument();
      expect(within(details).getByRole("button", { name: "Upload a file" })).toBeInTheDocument();
      // The full stepper, at "Submitted to school".
      expect(screen.getByText("Submitted to school", { selector: "li span" })).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /CV/ }));
      expect(within(details).getByRole("heading", { name: "CV" })).toBeInTheDocument();
      expect(within(details).getByText(/Our team is checking this/)).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });

  it("answers the questionnaire in the app and saves it", async () => {
    const questionnaire = {
      id: "q1",
      label: "Application questionnaire",
      description: "",
      help_text: "",
      category_name: "Application Forms",
      category_slug: "application-forms",
      is_required: true,
      priority: "high",
      evidence_type: "form",
      accepted_file_types: [],
      max_file_size_mb: 10,
      status: "not_started",
      status_display: "Not started",
      rejection_reason: "",
      due_date: null,
      document: null,
      updated_at: "2026-01-01T00:00:00Z",
      questions: [
        {
          key: "english_test",
          label: "English test",
          type: "select",
          required: true,
          options: ["IELTS", "None yet"],
          help: "",
        },
        {
          key: "graduation_year",
          label: "Graduation year",
          type: "number",
          required: true,
          options: [],
          help: "",
        },
        {
          key: "visa_refusals",
          label: "Ever refused a visa?",
          type: "boolean",
          required: true,
          options: [],
          help: "",
        },
      ],
      data: {},
    };
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/applications/{id}/") {
        return ok({
          id: "a1",
          school: "s1",
          school_name: "Example University",
          programme: "p1",
          programme_name: "MSc Data Science",
          intake: "October 2027",
          status: "preparing",
          status_display: "Preparing documents",
          target_submission_date: null,
          checklist: null,
        });
      }
      if (path === "/api/applications/{id}/checklist/") {
        return ok({
          id: "c1",
          progress_basis: "verified",
          percent_complete: 0,
          percent_uploaded: 0,
          required_count: 1,
          verified_count: 0,
          uploaded_count: 0,
          source_version: 1,
          categories: [],
          items: [questionnaire],
        });
      }
      return ok({});
    });
    api.POST.mockImplementationOnce(() =>
      Promise.resolve({
        data: undefined,
        error: { graduation_year: ["Enter a number."] },
        response: new Response(null, { status: 400 }),
      }),
    );
    api.POST.mockImplementationOnce(() => ok({ ...questionnaire, status: "pending_review" }));

    render(wrap(<ApplicationDetailView id="a1" />));
    fireEvent.click(await screen.findByRole("button", { name: /Application questionnaire/ }));
    const dialog = await screen.findByRole("dialog");

    // Nothing is sent while a required question is empty.
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answers" }));
    expect(within(dialog).getAllByText("This question needs an answer.")).toHaveLength(3);
    expect(api.POST).not.toHaveBeenCalled();

    fireEvent.change(within(dialog).getByLabelText("English test"), {
      target: { value: "IELTS" },
    });
    fireEvent.change(within(dialog).getByLabelText("Graduation year"), {
      target: { value: "20x9" },
    });
    fireEvent.click(within(dialog).getByRole("radio", { name: "No" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answers" }));

    // The server's complaint lands on its own question.
    expect(await within(dialog).findByText("Enter a number.")).toBeInTheDocument();
    expect(api.POST).toHaveBeenCalledWith("/api/checklist-items/{id}/answer/", {
      params: { path: { id: "q1" } },
      body: {
        data: { english_test: "IELTS", graduation_year: "20x9", visa_refusals: false },
        note: undefined,
      },
    });

    fireEvent.change(within(dialog).getByLabelText("Graduation year"), {
      target: { value: "2019" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answers" }));
    await waitFor(() => expect(api.POST).toHaveBeenCalledTimes(2));
    expect(api.POST.mock.calls[1][1].body.data.graduation_year).toBe("2019");
  });

  it("offers documents the student already has and has Nasuru write the statement", async () => {
    const requirement = (id: string, label: string) => ({
      id,
      label,
      description: "",
      help_text: "",
      category_name: "Documents",
      category_slug: "documents",
      is_required: true,
      priority: "medium",
      evidence_type: "document",
      accepted_file_types: [".pdf"],
      max_file_size_mb: 10,
      status: "not_started",
      status_display: "Not started",
      rejection_reason: "",
      due_date: null,
      document: null,
      updated_at: "2026-01-01T00:00:00Z",
    });
    let written = false;
    api.GET.mockImplementation((path: string, init?: { params?: { path?: { id?: string } } }) => {
      if (path === "/api/applications/{id}/") {
        return ok({
          id: "a1",
          school: "s1",
          school_name: "HWR Berlin",
          programme: "p1",
          programme_name: "International Business",
          intake: "October 2027",
          status: "preparing",
          status_display: "Preparing documents",
          target_submission_date: null,
          checklist: null,
        });
      }
      if (path === "/api/applications/{id}/checklist/") {
        return ok({
          id: "c1",
          progress_basis: "verified",
          percent_complete: 0,
          percent_uploaded: 0,
          required_count: 2,
          verified_count: 0,
          uploaded_count: 0,
          source_version: 1,
          categories: [],
          items: [requirement("pp", "Passport"), requirement("sop", "Statement of purpose")],
        });
      }
      if (path === "/api/checklist-items/{id}/sources/") {
        if (init?.params?.path?.id === "pp") {
          return ok({
            builder: "",
            builder_label: "",
            builder_format: "",
            country: "DE",
            documents: [
              {
                origin: "vault",
                id: "v1",
                title: "Passport bio page",
                detail: "From your profile · passport.pdf",
                status: "ready",
                country: "",
                created_at: "2026-01-01T00:00:00Z",
              },
            ],
          });
        }
        return ok({
          builder: "statement",
          builder_label: "Statement of purpose",
          builder_format: "Motivation letter",
          country: "DE",
          documents: written
            ? [
                {
                  origin: "generated",
                  id: "g1",
                  title: "Statement of purpose",
                  detail: "Written by Nasuru from your profile · HWR Berlin",
                  status: "ready",
                  country: "DE",
                  created_at: "2026-01-01T00:00:00Z",
                },
              ]
            : [],
        });
      }
      return ok({});
    });
    api.POST.mockImplementation((path: string) => {
      if (path === "/api/checklist-items/{id}/build/") {
        written = true;
        return ok({ origin: "generated", id: "g1", status: "queued" }, 202);
      }
      return ok({ ...requirement("pp", "Passport"), status: "pending_review" });
    });

    render(wrap(<ApplicationDetailView id="a1" />));
    fireEvent.click(await screen.findByRole("button", { name: /^Passport/ }));
    let dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("Passport bio page")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Use this for Passport" }));
    await waitFor(() =>
      expect(api.POST).toHaveBeenCalledWith("/api/checklist-items/{id}/attach/", {
        params: { path: { id: "pp" } },
        body: { origin: "vault", id: "v1" },
      }),
    );
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /^Statement of purpose/ }));
    dialog = await screen.findByRole("dialog");
    expect(
      await within(dialog).findByText(/writes a motivation letter for this programme/),
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Write my statement" }));
    await waitFor(() =>
      expect(api.POST).toHaveBeenCalledWith("/api/checklist-items/{id}/build/", {
        params: { path: { id: "sop" } },
      }),
    );
    // Once written, it can be checked in the editor and then used.
    expect(await within(dialog).findByRole("link", { name: /Check and edit/ })).toHaveAttribute(
      "href",
      "/ai/cv/g1",
    );
    expect(
      within(dialog).getByRole("button", { name: "Use this for Statement of purpose" }),
    ).toBeInTheDocument();
  });

  it("shows the preparing state (not an error) when no checklist exists yet", async () => {
    const onToast = vi.fn();
    window.addEventListener("nasuru:api-error", onToast);
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/applications/{id}/") {
        return ok({
          id: "a1",
          school: "s1",
          school_name: "Acknowledge Creativity - Melbourne",
          programme: "p1",
          programme_name: "English for Academic Purposes",
          intake: "2027-01-01",
          status: "draft",
          status_display: "Draft",
          target_submission_date: null,
          checklist: null,
        });
      }
      // The backend answers "no checklist yet" with a 404 — an expected state.
      if (path === "/api/applications/{id}/checklist/") {
        return ok({ detail: "No checklist has been generated for this application yet." }, 404);
      }
      return ok({});
    });
    render(wrap(<ApplicationDetailView id="a1" />));
    expect(await screen.findByText("Preparing your checklist")).toBeInTheDocument();
    expect(screen.getByText(/Acknowledge Creativity - Melbourne needs/)).toBeInTheDocument();
    // The expected 404 must not raise a global error toast.
    expect(onToast).not.toHaveBeenCalled();
    window.removeEventListener("nasuru:api-error", onToast);
  });
});

describe("DocumentsView", () => {
  it("flags expired documents and shows version history", async () => {
    api.GET.mockImplementation((path: string) => {
      // The profile-documents section lists CandidateDocuments from this endpoint.
      if (path === "/api/ai/v1/me/documents/") {
        return ok([]);
      }
      if (path === "/api/documents/") {
        return ok({
          count: 1,
          next: null,
          previous: null,
          results: [
            {
              id: "d1",
              title: "Passport",
              shareable_key: "passport",
              category: "Identity",
              issued_on: null,
              expires_on: "2020-01-01",
              review_status: "rejected",
              is_expired: true,
              current: {
                id: "u2",
                version: 2,
                original_filename: "passport.pdf",
                content_type: "application/pdf",
                size_bytes: 204800,
                status: "rejected",
                rejection_reason: "Photo page is blurred.",
                reviewed_at: null,
                created_at: "2026-01-01T00:00:00Z",
                download_url: "https://example.com/passport.pdf",
              },
              uploads: [
                {
                  id: "u1",
                  version: 1,
                  original_filename: "old-passport.pdf",
                  content_type: "application/pdf",
                  size_bytes: 102400,
                  status: "superseded",
                  rejection_reason: "",
                  reviewed_at: null,
                  created_at: "2025-01-01T00:00:00Z",
                  download_url: null,
                },
                {
                  id: "u2",
                  version: 2,
                  original_filename: "passport.pdf",
                  content_type: "application/pdf",
                  size_bytes: 204800,
                  status: "rejected",
                  rejection_reason: "Photo page is blurred.",
                  reviewed_at: null,
                  created_at: "2026-01-01T00:00:00Z",
                  download_url: "https://example.com/passport.pdf",
                },
              ],
              created_at: "2025-01-01T00:00:00Z",
              updated_at: "2026-01-01T00:00:00Z",
            },
          ],
        });
      }
      return ok({});
    });
    render(wrap(<DocumentsView />));
    expect(await screen.findByText("Passport")).toBeInTheDocument();
    expect(screen.getByText("A document needs replacing")).toBeInTheDocument();
    expect(screen.getByText("Photo page is blurred.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Show earlier versions/ }));
    expect(screen.getByText(/old-passport\.pdf/)).toBeInTheDocument();
  });
});

describe("ReferralsView", () => {
  it("shows the share link, stats and lets a payout be requested", async () => {
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/referrals/mine/") {
        return ok({
          summary: {
            code: "ABC123",
            share_url: "https://nasuru.com/r/ABC123",
            signups: 4,
            conversions: 2,
            total_earned: "20000",
            available_balance: "10000",
            currency: "NGN",
            total_paid_out: "10000",
          },
          events: [
            {
              id: "e1",
              event_type: "signup",
              student_name: "Chidinma",
              is_flagged: false,
              created_at: "2026-01-01T00:00:00Z",
            },
          ],
          rewards: [
            {
              id: "r1",
              amount: "10000",
              currency: "NGN",
              status: "paid",
              trigger: "activation",
              created_at: "2026-01-01T00:00:00Z",
            },
          ],
          payouts: [],
        });
      }
      return ok({});
    });
    api.POST.mockImplementation(() =>
      ok(
        { id: "p1", amount: "10000", status: "requested", requested_at: "2026-01-01T00:00:00Z" },
        201,
      ),
    );
    render(wrap(<ReferralsView />));
    expect(await screen.findByText("https://nasuru.com/r/ABC123")).toBeInTheDocument();
    expect(screen.getByText("Chidinma signed up")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Request payout" }));
    fireEvent.change(await screen.findByLabelText("Bank"), { target: { value: "GTBank" } });
    fireEvent.change(screen.getByLabelText("Account number"), { target: { value: "0123456789" } });
    fireEvent.change(screen.getByLabelText("Account name"), {
      target: { value: "Chidinma Okafor" },
    });
    const buttons = screen.getAllByRole("button", { name: "Request payout" });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(api.POST).toHaveBeenCalled());
    expect(api.POST.mock.calls[0][0]).toBe("/api/referrals/payout/");
  });
});
