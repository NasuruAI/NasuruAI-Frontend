import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import * as auth from "@/lib/ai/auth";
import { ApiError } from "@/lib/api";
import type { SessionUser } from "@/lib/auth/store";
import { needsPhone, openAddPhone } from "./add-phone";
import { AddPhonePrompt } from "./AddPhonePrompt";

const session = vi.hoisted(() => ({
  user: null as SessionUser | null,
  refresh: vi.fn(async () => {}),
  tourSeen: true,
  whatsapp: null as null | { number: string; number_display: string },
}));

vi.mock("@/lib/auth/SessionProvider", () => ({
  useSession: () => ({
    session: session.user ? { user: session.user } : null,
    refresh: session.refresh,
  }),
}));
vi.mock("@/components/ai/onboarding/WelcomeTour", () => ({
  hasSeenTour: () => session.tourSeen,
}));
vi.mock("@/lib/ai/account", () => ({
  usePreferences: () => ({ data: session.whatsapp ? { whatsapp: session.whatsapp } : undefined }),
}));
vi.mock("@/lib/ai/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ai/auth")>()),
  requestPhoneCode: vi.fn(),
  addPhoneToAccount: vi.fn(),
}));

const requestPhoneCode = vi.mocked(auth.requestPhoneCode);
// The dialog is loaded on demand; the first load can be slow on a busy machine.
const LOADED = { timeout: 10_000 };
const addPhoneToAccount = vi.mocked(auth.addPhoneToAccount);

const emailUser = {
  id: "u1",
  email: "ada@example.com",
  phone_e164: null,
  phone_verified_at: null,
  first_name: "Ada",
} as SessionUser;

function renderPrompt() {
  render(
    <AnnouncerProvider>
      <AddPhonePrompt />
    </AnnouncerProvider>,
  );
}

async function sendAndEnterCode() {
  const now = Date.now();
  requestPhoneCode.mockResolvedValueOnce({
    channel: "whatsapp",
    channels: ["whatsapp"],
    expires_at: new Date(now + 600_000).toISOString(),
    resend_available_at: new Date(now + 60_000).toISOString(),
    whatsapp_available_at: new Date(now + 60_000).toISOString(),
  });
  fireEvent.change(screen.getByLabelText("Mobile number"), {
    target: { value: "0803 123 4567" },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
  });
  await act(async () => {
    fireEvent.change(screen.getByLabelText("Code"), { target: { value: "123456" } });
  });
}

beforeEach(() => {
  session.user = emailUser;
  session.tourSeen = true;
  session.whatsapp = null;
  window.localStorage.clear();
});
afterEach(() => {
  vi.clearAllMocks();
});

describe("AddPhonePrompt", () => {
  it("asks only accounts without a verified number", () => {
    expect(needsPhone(emailUser)).toBe(true);
    expect(needsPhone({ ...emailUser, phone_verified_at: "2026-01-01T00:00:00Z" })).toBe(false);
    expect(needsPhone(null)).toBe(false);
  });

  it("opens on its own, checks the number with a code and adds it", async () => {
    renderPrompt();
    expect(
      await screen.findByRole("dialog", { name: "Add your phone number" }, LOADED),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: /WhatsApp/ }));
    addPhoneToAccount.mockResolvedValueOnce({ ...emailUser, phone_verified_at: "now" });
    await sendAndEnterCode();
    expect(addPhoneToAccount).toHaveBeenCalledWith({
      phone: "+2348031234567",
      code: "123456",
      whatsapp_updates: true,
    });
    expect(session.refresh).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("offers the WhatsApp updates number with one tap", async () => {
    session.whatsapp = { number: "+2348031234567", number_display: "+234 803 123 4567" };
    renderPrompt();
    const now = Date.now();
    requestPhoneCode.mockResolvedValueOnce({
      channel: "whatsapp",
      channels: ["whatsapp"],
      expires_at: new Date(now + 600_000).toISOString(),
      resend_available_at: new Date(now + 60_000).toISOString(),
      whatsapp_available_at: new Date(now + 60_000).toISOString(),
    });
    await act(async () => {
      fireEvent.click(
        await screen.findByRole(
          "button",
          { name: "Use +234 803 123 4567, your WhatsApp updates number" },
          LOADED,
        ),
      );
    });
    expect(requestPhoneCode).toHaveBeenCalledWith("+2348031234567", undefined);
    expect(screen.getByRole("heading", { name: "Enter your code" })).toBeInTheDocument();
  });

  it("says when the number is on another account", async () => {
    renderPrompt();
    await screen.findByRole("dialog", {}, LOADED);
    addPhoneToAccount.mockRejectedValueOnce(
      new ApiError("This number is already on another Nasuru account.", 409, {}, "phone_taken"),
    );
    await sendAndEnterCode();
    expect(screen.getByText("This number is already on another Nasuru account.")).toBeVisible();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("'Not now' waits a few days before asking again, but the banner can still open it", async () => {
    renderPrompt();
    fireEvent.click(await screen.findByRole("button", { name: "Not now" }, LOADED));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      Number(window.localStorage.getItem("nasuru.ai.add-phone-snoozed-until")),
    ).toBeGreaterThan(Date.now());
    act(() => openAddPhone());
    expect(
      await screen.findByRole("dialog", { name: "Add your phone number" }, LOADED),
    ).toBeInTheDocument();
  });

  it("waits for the welcome tour to finish", () => {
    session.tourSeen = false;
    renderPrompt();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stays away from accounts that already have a verified number", () => {
    session.user = { ...emailUser, phone_verified_at: "2026-01-01T00:00:00Z" };
    renderPrompt();
    act(() => openAddPhone());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
