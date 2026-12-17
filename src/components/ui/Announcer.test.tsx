import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiErrorFrom } from "@/lib/api";
import { AnnouncerProvider } from "./Announcer";

afterEach(() => {
  vi.useRealTimers();
});

const renderShell = () =>
  render(
    <AnnouncerProvider>
      <p>Page content</p>
    </AnnouncerProvider>,
  );

describe("API error toasts", () => {
  it("shows the backend detail in a site-wide error toast", async () => {
    renderShell();

    act(() => {
      apiErrorFrom(401, {
        detail: "Invalid email or password.",
        code: "invalid_credentials",
      });
    });

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
  });

  it("does not toast expected MFA step-up responses", () => {
    renderShell();

    act(() => {
      apiErrorFrom(401, {
        detail: "Enter the code from your authenticator app.",
        code: "mfa_required",
      });
    });

    expect(
      screen.queryByText("Enter the code from your authenticator app."),
    ).not.toBeInTheDocument();
  });

  it("shows one toast for a burst of identical failures", async () => {
    renderShell();

    act(() => {
      apiErrorFrom(500, { detail: "The server is having a moment." });
      apiErrorFrom(500, { detail: "The server is having a moment." });
      apiErrorFrom(500, { detail: "The server is having a moment." });
    });

    expect(await screen.findAllByText("The server is having a moment.")).toHaveLength(1);
  });

  it("automatically dismisses error toasts after five seconds", () => {
    vi.useFakeTimers();
    renderShell();

    act(() => {
      apiErrorFrom(400, { detail: "No payment gateway is active for NGN." });
    });
    // Sonner renders a new toast on the next timer tick.
    act(() => vi.advanceTimersByTime(1));

    const message = () => screen.queryByText("No payment gateway is active for NGN.");
    expect(message()).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(4900));
    expect(message()).toBeInTheDocument();
    // Five seconds, plus Sonner's short exit animation before it unmounts.
    act(() => vi.advanceTimersByTime(1000));
    expect(message()).not.toBeInTheDocument();
  });
});
