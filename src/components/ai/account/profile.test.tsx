import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { ProfileView } from "./ProfileView";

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
    data: { title: "Nurse", employer: "LUTH" },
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

    const work = await screen.findByRole("region", { name: /Work experience/ });
    expect(within(work).getByText("Nurse, LUTH")).toBeInTheDocument();

    const education = screen.getByRole("region", { name: /Education/ });
    expect(within(education).getByText("BSc Nursing")).toBeInTheDocument();
    expect(within(education).getByText("Needs checking")).toBeInTheDocument();

    // Empty sections say what belongs there instead of vanishing.
    const skills = screen.getByRole("region", { name: /Skills/ });
    expect(within(skills).getByText(/Skills an employer/)).toBeInTheDocument();

    expect(screen.getByText("1 detail needs checking")).toBeInTheDocument();
    expect(screen.getByText("1 of 2 confirmed")).toBeInTheDocument();
  });

  it("confirms an entry from its row", async () => {
    serve();
    api.POST.mockImplementation(() => ok({ ...FACTS[1], status: "confirmed", version: 2 }));
    renderProfile();

    const education = await screen.findByRole("region", { name: /Education/ });
    fireEvent.click(within(education).getByRole("button", { name: "Confirm" }));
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
});
