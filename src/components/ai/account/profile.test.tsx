import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { chipDisc, chipView, ProfileView } from "./ProfileView";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...original,
    ai: { GET: vi.fn(), POST: vi.fn(), PUT: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
  };
});

const api = ai as unknown as Record<
  "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  ReturnType<typeof vi.fn>
>;
const ok = (data: unknown, status = 200) =>
  Promise.resolve({ data, response: new Response(null, { status }) });

afterEach(() => vi.resetAllMocks());

const FACTS = [
  {
    id: "f1",
    kind: "work",
    status: "confirmed",
    version: 1,
    data: { title: "Nurse", employer: "LUTH", city: "Lagos", start: "2021-03", current: true },
  },
  {
    id: "f2",
    kind: "education",
    status: "proposed",
    version: 1,
    data: { qualification: "BSc Nursing", institution: "UNILAG" },
  },
];

function serve() {
  api.GET.mockImplementation((path: string) => {
    if (path === "/api/ai/v1/me/") return ok({ first_name: "Ada", email: "ada@example.com" });
    if (path === "/api/ai/v1/me/facts/") return ok(FACTS);
    if (path === "/api/ai/v1/me/occupation/") return ok(null, 404);
    if (path === "/api/ai/v1/me/documents/") return ok([]);
    return ok({});
  });
}

function renderProfile() {
  render(
    <AnnouncerProvider>
      <QueryClientProvider client={makeQueryClient()}>
        <ProfileView />
      </QueryClientProvider>
    </AnnouncerProvider>,
  );
}

describe("ProfileView", () => {
  it("groups details by kind and flags what needs checking", async () => {
    serve();
    renderProfile();

    // Work stays a timeline: role, then employer and city, with a Current tag.
    const work = await screen.findByRole("region", { name: /Work experience/ });
    expect(within(work).getByText("Nurse")).toBeInTheDocument();
    expect(within(work).getByText("LUTH · Lagos")).toBeInTheDocument();
    expect(within(work).getByText("Current")).toBeInTheDocument();

    // Everything else is a chip: the name and its second part, dashed until checked.
    const education = screen.getByRole("region", { name: /Education/ });
    const chip = within(education).getByRole("listitem");
    expect(chip).toHaveTextContent("BSc Nursing · UNILAG");
    expect(chip.className).toContain("border-dashed");
    expect(
      within(education).getByRole("button", { name: "Edit BSc Nursing, UNILAG (needs checking)" }),
    ).toBeInTheDocument();

    // Empty sections say what belongs there instead of vanishing.
    const skills = screen.getByRole("region", { name: /Skills/ });
    expect(within(skills).getByText(/Skills an employer/)).toBeInTheDocument();

    expect(screen.getByText("1 detail needs checking")).toBeInTheDocument();
    expect(screen.getByText("1 of 2 confirmed")).toBeInTheDocument();
  });

  it("confirms an entry from its chip", async () => {
    serve();
    api.POST.mockImplementation(() => ok({ ...FACTS[1], status: "confirmed", version: 2 }));
    renderProfile();

    const education = await screen.findByRole("region", { name: /Education/ });
    fireEvent.click(within(education).getByRole("button", { name: "Confirm BSc Nursing" }));
    await waitFor(() => expect(api.POST).toHaveBeenCalled());
  });

  it("asks before deleting", async () => {
    serve();
    renderProfile();

    await userEvent.click(
      await screen.findByRole("button", { name: "More actions for Nurse, LUTH" }),
    );
    await userEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));

    const dialog = await screen.findByRole("alertdialog", { name: /Delete Nurse, LUTH/ });
    expect(dialog).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Keep it" }));
    expect(api.POST).not.toHaveBeenCalled();
    expect(api.PATCH).not.toHaveBeenCalled();
    expect(api.DELETE).not.toHaveBeenCalled();
  });

  it("shows skills as removable chips, dashed until confirmed", async () => {
    const skills = [
      { id: "s1", kind: "skill", status: "confirmed", version: 1, data: { name: "Patient care" } },
      { id: "s2", kind: "skill", status: "proposed", version: 1, data: { name: "SQL" } },
    ];
    api.GET.mockImplementation((path: string) => {
      if (path === "/api/ai/v1/me/") return ok({ first_name: "Ada", email: "ada@example.com" });
      if (path === "/api/ai/v1/me/facts/") return ok(skills);
      if (path === "/api/ai/v1/me/occupation/") return ok(null, 404);
      return ok([]);
    });
    api.POST.mockImplementation(() => ok({ ...skills[1], status: "confirmed", version: 2 }));
    renderProfile();

    const region = await screen.findByRole("region", { name: /Skills/ });
    const chips = within(region).getAllByRole("listitem");
    expect(chips.map((chip) => chip.textContent)).toEqual(["PPatient care", "SSQL"]);
    expect(chips[1].className).toContain("border-dashed");
    expect(within(region).getByText(/Tick the ones that are right/)).toBeInTheDocument();

    // Only the unchecked one has a tick; it confirms that skill.
    expect(within(chips[0]).queryByRole("button", { name: /Confirm/ })).toBeNull();
    fireEvent.click(within(chips[1]).getByRole("button", { name: "Confirm SQL" }));
    await waitFor(() => expect(api.POST).toHaveBeenCalledTimes(1));

    // The × still asks first.
    await userEvent.click(within(chips[0]).getByRole("button", { name: "Remove Patient care" }));
    expect(
      await screen.findByRole("alertdialog", { name: /Delete Patient care/ }),
    ).toBeInTheDocument();
  });

  it("puts the useful short thing on each chip's disc", () => {
    expect(
      chipView({ kind: "language", data: { language: "English", level: "C2" } }),
    ).toMatchObject({ name: "English", mark: "C2", meta: "Proficient" });
    expect(
      chipView({ kind: "language", data: { language: "Igbo", level: "native" } }),
    ).toMatchObject({ mark: "N", meta: "Native" });
    expect(
      chipView({
        kind: "test_score",
        data: { test: "IELTS_UKVI", overall: "7.5", taken: "2025-04" },
      }),
    ).toMatchObject({ name: "IELTS UKVI", mark: "7.5", meta: "Taken Apr 2025" });
    expect(
      chipView({
        kind: "certification",
        data: { name: "Crash Course on Python", issuer: "Google" },
      }),
    ).toMatchObject({ name: "Crash Course on Python", mark: "C", meta: "Google" });
  });

  it("gives the same skill the same colour every time", () => {
    expect(chipDisc("Python")).toBe(chipDisc("python"));
    expect(new Set(["A", "B", "C", "D", "E", "F", "G", "H"].map(chipDisc)).size).toBeGreaterThan(1);
  });
});
