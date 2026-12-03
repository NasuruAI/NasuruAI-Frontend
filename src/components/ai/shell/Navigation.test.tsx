import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BottomTabs, NavRail } from "./Navigation";

vi.mock("next/navigation", () => ({
  usePathname: () => "/ai/jobs/saved",
}));

vi.mock("@/lib/ai/shell", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/ai/shell")>();
  return { ...original, useEntitlements: () => ({ data: undefined }) };
});

describe("desktop sidebar navigation", () => {
  it("shows every section at once and marks the active page", () => {
    render(<NavRail />);

    // The current page (/ai/jobs/saved) is the one highlighted item.
    expect(screen.getByRole("link", { name: "Saved jobs" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    // No accordion to open: items from other groups are already on screen.
    expect(screen.getByRole("link", { name: "Scholarships" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Visa guide" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Documents" })).toBeInTheDocument();
  });
});

describe("mobile bottom bar", () => {
  it("marks the active primary tab and reaches the rest through More", async () => {
    const user = userEvent.setup();
    render(<BottomTabs />);

    // The current page (/ai/jobs/saved) lights up the Jobs tab.
    expect(screen.getByRole("link", { name: "Jobs" })).toHaveAttribute("aria-current", "page");

    // Everything else is one tap away under "More".
    const more = screen.getByRole("button", { name: "More" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);

    expect(more).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Saved jobs" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
