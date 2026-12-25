import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider } from "@/components/shadcn/ui/sidebar";
import { ai } from "@/lib/ai/client";
import { makeQueryClient } from "@/lib/ai/QueryProvider";
import { AppSidebar, premiumState } from "./AppSidebar";

vi.mock("@/lib/ai/client", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/client")>();
  return { ...original, ai: { GET: vi.fn() } };
});
vi.mock("next/navigation", () => ({ usePathname: () => "/ai/plan" }));

const api = ai as unknown as { GET: ReturnType<typeof vi.fn> };
afterEach(() => vi.resetAllMocks());

function renderSidebar(plan: { code: string; name: string }) {
  api.GET.mockImplementation(() =>
    Promise.resolve({
      data: { plan, subscription: null, period: "2026-12", meters: {}, features: {} },
      response: new Response(null, { status: 200 }),
    }),
  );
  render(
    <QueryClientProvider client={makeQueryClient()}>
      <SidebarProvider>
        <AppSidebar showAccount={false} />
      </SidebarProvider>
    </QueryClientProvider>,
  );
}

describe("the sidebar's premium card", () => {
  it("asks free users to upgrade", async () => {
    renderSidebar({ code: "free", name: "Free" });
    expect(await screen.findByText("Go Premium")).toBeInTheDocument();
  });

  it("never asks a paying user to upgrade, and shows their plan instead", async () => {
    renderSidebar({ code: "pro", name: "Pro" });
    expect(await screen.findByText("Pro plan")).toBeInTheDocument();
    expect(screen.queryByText("Go Premium")).not.toBeInTheDocument();
    expect(screen.queryByText("Upgrade Now")).not.toBeInTheDocument();
  });

  it("shows nothing while the plan is still loading", async () => {
    api.GET.mockImplementation(() => new Promise(() => {}));
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <SidebarProvider>
          <AppSidebar showAccount={false} />
        </SidebarProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(api.GET).toHaveBeenCalled());
    expect(screen.queryByText("Go Premium")).not.toBeInTheDocument();
    expect(premiumState(undefined)).toEqual({ kind: "unknown" });
  });
});
