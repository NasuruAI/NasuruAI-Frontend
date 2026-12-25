import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import * as auth from "@/lib/ai/auth";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { ConnectionsPanel } from "./settings/ConnectionsPanel";
import { DevicesPanel } from "./settings/DevicesPanel";
import { NotificationsPanel } from "./settings/NotificationsPanel";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return {
    ...original,
    ai: { GET: vi.fn(), POST: vi.fn(), PUT: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
  };
});

vi.mock("@/lib/ai/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ai/auth")>()),
  requestPhoneCode: vi.fn(),
}));
const requestPhoneCode = vi.mocked(auth.requestPhoneCode);

const api = ai as unknown as Record<
  "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  ReturnType<typeof vi.fn>
>;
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

const PREFERENCES = {
  channels: [
    { channel: "email", label: "Email", connected: true },
    { channel: "push", label: "Push", connected: false },
  ],
  categories: [
    {
      category: "applications",
      label: "Application updates",
      always_email: true,
      channels: { email: true, push: false },
    },
  ],
  quiet_hours: { start: "22:00:00", end: "07:00:00" },
  daily_cap: 10,
};

describe("NotificationsPanel", () => {
  it("shows categories and channels, with the always-email channel disabled", async () => {
    api.GET.mockImplementation(() => ok(PREFERENCES));
    render(wrap(<NotificationsPanel />));
    expect(await screen.findByText("Application updates")).toBeInTheDocument();
    const emailSwitch = screen.getByRole("switch", { name: "Email" });
    expect(emailSwitch).toBeDisabled();
    expect(emailSwitch).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("switch", { name: /Push/ })).toBeDisabled();
    expect(screen.getByText("Not connected yet")).toBeInTheDocument();
  });

  it("toggles a connected channel and saves the change", async () => {
    const connected = {
      ...PREFERENCES,
      channels: [
        { channel: "email", label: "Email", connected: true },
        { channel: "push", label: "Push", connected: true },
      ],
    };
    api.GET.mockImplementation(() => ok(connected));
    api.PUT.mockImplementation(() => ok(connected));
    render(wrap(<NotificationsPanel />));
    const pushSwitch = await screen.findByRole("switch", { name: "Push" });
    fireEvent.click(pushSwitch);

    await waitFor(() =>
      expect(api.PUT).toHaveBeenCalledWith(
        "/api/ai/v1/me/notifications/preferences/",
        expect.objectContaining({
          body: { changes: [{ category: "applications", channel: "push", enabled: true }] },
        }),
      ),
    );
  });

  it("shows an error when saving a preference fails", async () => {
    const connected = {
      ...PREFERENCES,
      channels: [
        { channel: "email", label: "Email", connected: true },
        { channel: "push", label: "Push", connected: true },
      ],
    };
    api.GET.mockImplementation(() => ok(connected));
    api.PUT.mockImplementation(() => Promise.reject(new Error("nope")));
    render(wrap(<NotificationsPanel />));
    const pushSwitch = await screen.findByRole("switch", { name: "Push" });
    fireEvent.click(pushSwitch);
    expect(await screen.findByText("That didn't save. Try again.")).toBeInTheDocument();
  });
});

describe("NotificationsPanel WhatsApp", () => {
  const off = {
    available: true,
    number: "+2348012345678",
    number_display: "+234 801 234 5678",
    opted_in: false,
    opted_in_at: null,
  };
  const on = { ...off, opted_in: true, opted_in_at: "2026-12-22T10:00:00Z" };
  const withWhatsApp = (whatsapp: unknown) => ({ ...PREFERENCES, whatsapp });

  it("asks for consent, then saves the number and shows where updates go", async () => {
    api.GET.mockImplementation(() => ok(withWhatsApp(off)));
    api.PUT.mockImplementation(() => ok(withWhatsApp(on)));
    render(wrap(<NotificationsPanel />));

    const input = await screen.findByLabelText("Your WhatsApp number");
    // Prefilled from the number we already hold.
    expect(input).toHaveValue("+234 801 234 5678");
    fireEvent.change(input, { target: { value: "0801 234 5678" } });
    fireEvent.click(screen.getByRole("button", { name: "Turn on WhatsApp updates" }));
    expect(
      await screen.findByText("Tick the box to agree to WhatsApp messages."),
    ).toBeInTheDocument();
    expect(api.PUT).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("checkbox", { name: /Send me deadlines/ }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on WhatsApp updates" }));
    await waitFor(() =>
      expect(api.PUT).toHaveBeenCalledWith("/api/ai/v1/me/notifications/whatsapp/", {
        body: { number: "0801 234 5678", consent: true },
      }),
    );
    expect(await screen.findByText("+234 801 234 5678")).toBeInTheDocument();
    expect(screen.getByText(/Updates go to/)).toBeInTheDocument();
  });

  it("shows why a number was refused", async () => {
    api.GET.mockImplementation(() => ok(withWhatsApp(off)));
    api.PUT.mockImplementation(() =>
      Promise.resolve({
        data: undefined,
        error: {
          detail: "That number isn't valid.",
          code: "invalid_number",
          number: ["That number isn't valid."],
        },
        response: new Response(null, { status: 400 }),
      }),
    );
    render(wrap(<NotificationsPanel />));
    fireEvent.change(await screen.findByLabelText("Your WhatsApp number"), {
      target: { value: "12345" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /Send me deadlines/ }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on WhatsApp updates" }));
    expect(await screen.findByText("That number isn't valid.")).toBeInTheDocument();
  });

  it("sends a test message and can be turned off", async () => {
    api.GET.mockImplementation(() => ok(withWhatsApp(on)));
    api.POST.mockImplementation(() => ok({ detail: "Sent to +234 801 234 5678." }));
    api.DELETE.mockImplementation(() => ok(withWhatsApp({ ...on, opted_in: false })));
    render(wrap(<NotificationsPanel />));

    fireEvent.click(await screen.findByRole("button", { name: "Send a test message" }));
    expect(await screen.findByText("Sent to +234 801 234 5678.")).toBeInTheDocument();
    expect(api.POST).toHaveBeenCalledWith("/api/ai/v1/me/notifications/whatsapp/test/");

    fireEvent.click(screen.getByRole("button", { name: "Turn off WhatsApp" }));
    await waitFor(() =>
      expect(api.DELETE).toHaveBeenCalledWith("/api/ai/v1/me/notifications/whatsapp/"),
    );
    expect(
      await screen.findByRole("button", { name: "Turn on WhatsApp updates" }),
    ).toBeInTheDocument();
  });

  it("saves the number before WhatsApp is switched on, without offering a test", async () => {
    api.GET.mockImplementation(() => ok(withWhatsApp({ ...off, available: false })));
    api.PUT.mockImplementation(() => ok(withWhatsApp({ ...on, available: false })));
    render(wrap(<NotificationsPanel />));

    fireEvent.click(await screen.findByRole("checkbox", { name: /Send me deadlines/ }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on WhatsApp updates" }));
    expect(await screen.findByText(/as soon as we switch them on/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send a test message" })).not.toBeInTheDocument();
  });

  const refused = (detail: string, code: string, extra: Record<string, unknown> = {}) =>
    Promise.resolve({
      data: undefined,
      error: { detail, code, ...extra },
      response: new Response(null, { status: 400 }),
    });

  it("confirms a new number with the code we send it", async () => {
    api.GET.mockImplementation(() => ok(withWhatsApp({ ...off, number: "", number_display: "" })));
    api.PUT.mockImplementationOnce(() =>
      refused("Enter the code we sent to this number on WhatsApp.", "code_required"),
    )
      .mockImplementationOnce(() =>
        refused("That code isn't right or has expired.", "invalid_code", {
          code_field: ["That code isn't right or has expired."],
        }),
      )
      .mockImplementationOnce(() => ok(withWhatsApp(on)));
    requestPhoneCode.mockResolvedValue({
      channel: "whatsapp",
      channels: ["whatsapp"],
      expires_at: "2026-12-25T10:10:00Z",
      resend_available_at: "2026-12-25T10:01:00Z",
      whatsapp_available_at: "2026-12-25T10:01:00Z",
    });
    render(wrap(<NotificationsPanel />));

    fireEvent.change(await screen.findByLabelText("Your WhatsApp number"), {
      target: { value: "0801 234 5678" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /Send me deadlines/ }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on WhatsApp updates" }));
    expect(await screen.findByText(/We sent a 6-digit code on WhatsApp/)).toBeInTheDocument();
    expect(requestPhoneCode).toHaveBeenCalledWith("0801 234 5678");

    fireEvent.change(screen.getByLabelText("Code"), { target: { value: "999999" } });
    expect(await screen.findByText("That code isn't right or has expired.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Code"), { target: { value: "123456" } });
    await waitFor(() =>
      expect(api.PUT).toHaveBeenLastCalledWith("/api/ai/v1/me/notifications/whatsapp/", {
        body: { number: "0801 234 5678", consent: true, code: "123456" },
      }),
    );
    expect(await screen.findByText(/Updates go to/)).toBeInTheDocument();
  });

  it("offers the verified sign-in number with one tap", async () => {
    api.GET.mockImplementation(() =>
      ok(
        withWhatsApp({
          ...off,
          number: "",
          number_display: "",
          account_number: "+2348031234567",
          account_number_display: "+234 803 123 4567",
        }),
      ),
    );
    api.PUT.mockImplementation(() => ok(withWhatsApp(on)));
    render(wrap(<NotificationsPanel />));

    fireEvent.click(
      await screen.findByRole("button", { name: "Use my sign-in number (+234 803 123 4567)" }),
    );
    expect(screen.getByLabelText("Your WhatsApp number")).toHaveValue("+234 803 123 4567");
    fireEvent.click(screen.getByRole("checkbox", { name: /Send me deadlines/ }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on WhatsApp updates" }));
    await waitFor(() =>
      expect(api.PUT).toHaveBeenCalledWith("/api/ai/v1/me/notifications/whatsapp/", {
        body: { number: "+234 803 123 4567", consent: true },
      }),
    );
    expect(requestPhoneCode).not.toHaveBeenCalled();
  });

  it("is also under Connections, where people look for it", async () => {
    api.GET.mockImplementation((url: string) =>
      url.includes("notifications/preferences") ? ok(withWhatsApp(off)) : ok(null),
    );
    render(wrap(<ConnectionsPanel />));
    expect(await screen.findByLabelText("Your WhatsApp number")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Gmail" })).toBeInTheDocument();
  });
});

describe("DevicesPanel", () => {
  it("shows an empty state when there are no devices", async () => {
    api.GET.mockImplementation(() => ok([]));
    render(wrap(<DevicesPanel />));
    expect(await screen.findByText("No devices yet")).toBeInTheDocument();
  });

  it("lists devices and removes one", async () => {
    api.GET.mockImplementation(() =>
      ok([
        {
          id: "d1",
          platform: "android",
          app_version: "1.2.0",
          last_seen_at: "2026-10-01T00:00:00Z",
        },
      ]),
    );
    api.DELETE.mockImplementation(() => ok(null, 204));
    render(wrap(<DevicesPanel />));
    expect(await screen.findByText("Android")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() =>
      expect(api.DELETE).toHaveBeenCalledWith(
        "/api/ai/v1/me/devices/{device_id}/",
        expect.objectContaining({ params: { path: { device_id: "d1" } } }),
      ),
    );
  });
});
