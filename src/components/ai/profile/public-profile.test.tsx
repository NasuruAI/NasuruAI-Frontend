import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareProfileCard } from "@/components/ai/account/ShareProfileCard";
import { ai } from "@/lib/ai/client";
import type { PublicProfile, PublicProfileSettings } from "@/lib/ai/public-profile";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { PublicProfilePage } from "./PublicProfilePage";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...original,
    ai: { GET: vi.fn(), POST: vi.fn(), PUT: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
  };
});

const api = ai as unknown as Record<"GET" | "POST" | "PATCH", ReturnType<typeof vi.fn>>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

afterEach(() => vi.resetAllMocks());

const SETTINGS: PublicProfileSettings = {
  enabled: false,
  slug: "ada-obi-a1b2c3",
  url: "https://nasuru.com/ai/u/ada-obi-a1b2c3",
  headline: "",
  suggested_headline: "Registered nurse",
  about: "",
  show_email: false,
  show_phone: false,
  has_verified_phone: false,
  sections: ["work", "education", "certification", "skill", "language"],
  view_count: 0,
  last_viewed_at: null,
};

function renderCard(settings: PublicProfileSettings) {
  api.GET.mockImplementation(() => ok(settings));
  render(
    <QueryClientProvider client={makeQueryClient()}>
      <ShareProfileCard />
    </QueryClientProvider>,
  );
}

describe("ShareProfileCard", () => {
  it("is off until turned on, then shows the link", async () => {
    renderCard(SETTINGS);
    api.PATCH.mockImplementation(() => ok({ ...SETTINGS, enabled: true, view_count: 3 }));
    await userEvent.click(await screen.findByRole("button", { name: "Turn on sharing" }));
    expect(api.PATCH).toHaveBeenCalledWith("/api/ai/v1/me/public-profile/", {
      body: { enabled: true },
    });
    expect(await screen.findByLabelText("Your profile link")).toHaveValue(SETTINGS.url);
    expect(screen.getByText("Viewed 3 times")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View page/ })).toHaveAttribute("href", SETTINGS.url);
  });

  it("saves what the page shows; phone can't be shown until it's verified", async () => {
    renderCard({ ...SETTINGS, enabled: true });
    api.PATCH.mockImplementation(() => ok({ ...SETTINGS, enabled: true }));
    await userEvent.click(await screen.findByRole("button", { name: "Edit what it shows" }));
    expect(screen.getByRole("checkbox", { name: /Show my phone number/ })).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Headline"), "ICU nurse");
    await userEvent.click(screen.getByRole("checkbox", { name: "Skills" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Show my email" }));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(api.PATCH).toHaveBeenCalledWith("/api/ai/v1/me/public-profile/", {
        body: {
          headline: "ICU nurse",
          about: "",
          sections: ["work", "education", "certification", "language"],
          show_email: true,
          show_phone: false,
        },
      }),
    );
  });

  it("can replace the link", async () => {
    renderCard({ ...SETTINGS, enabled: true });
    api.POST.mockImplementation(() => ok({ ...SETTINGS, enabled: true, slug: "ada-obi-ffffff" }));
    await userEvent.click(await screen.findByRole("button", { name: "Get a new link" }));
    expect(api.POST).toHaveBeenCalledWith("/api/ai/v1/me/public-profile/new-link/");
  });
});

const PROFILE: PublicProfile = {
  name: "Ada Obi",
  first_name: "Ada",
  headline: "Registered nurse",
  about: "Ten years on adult wards.",
  email: "ada@example.com",
  phone: "",
  updated_at: "2026-12-01T00:00:00Z",
  sections: {
    work: [
      {
        title: "Staff nurse",
        employer: "LUTH",
        city: "Lagos",
        start: "2019-03-01",
        current: true,
        duties: ["Ran a 20-bed ward"],
      },
    ],
    skill: [{ name: "Triage" }, { name: "IV therapy" }],
    language: [{ language: "English", level: "C2" }],
  },
};

describe("PublicProfilePage", () => {
  it("reads like a CV: header, experience, and pills", () => {
    render(<PublicProfilePage profile={PROFILE} />);
    expect(screen.getByRole("heading", { level: 1, name: "Ada Obi" })).toBeInTheDocument();
    expect(screen.getByText("Registered nurse")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ada@example.com/ })).toHaveAttribute(
      "href",
      "mailto:ada@example.com",
    );
    expect(screen.getByText("Staff nurse")).toBeInTheDocument();
    expect(screen.getByText("Ran a 20-bed ward")).toBeInTheDocument();
    expect(screen.getByText("Triage")).toBeInTheDocument();
    expect(screen.getByText("IV therapy")).toBeInTheDocument();
    expect(screen.getByText("English")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Save as PDF/ })).toBeInTheDocument();
  });
});
