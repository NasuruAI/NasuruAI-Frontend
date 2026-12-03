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

describe("desktop module navigation", () => {
  it("expands the active module and switches dropdowns", async () => {
    const user = userEvent.setup();
    render(<NavRail />);

    const workModule = screen.getByRole("button", { name: "Find work" });
    const studyModule = screen.getByRole("button", { name: "Explore study" });
    expect(workModule).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Saved jobs" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await user.click(studyModule);
    expect(workModule).toHaveAttribute("aria-expanded", "false");
    expect(studyModule).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Scholarships" })).toBeInTheDocument();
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
