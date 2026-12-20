import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PublicAiChrome } from "./PublicAiChrome";

const { pathname } = vi.hoisted(() => ({ pathname: "/ai/programs" }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe("PublicAiChrome", () => {
  it("shows a Programs link to the public catalogue on AI public pages", () => {
    render(
      <PublicAiChrome>
        <main>Catalogue</main>
      </PublicAiChrome>,
    );

    const navigation = screen.getByRole("navigation", { name: "Main" });
    const programsLink = within(navigation).getByRole("link", { name: "Programs" });
    expect(programsLink).toHaveAttribute("href", "/ai/programs");
  });

  it("puts Sign in and the page links in a menu on phones, and closes it on a tap", async () => {
    render(
      <PublicAiChrome>
        <main>Catalogue</main>
      </PublicAiChrome>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = await screen.findByRole("navigation", { name: "Mobile" });
    expect(within(menu).getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/ai/login",
    );

    fireEvent.click(within(menu).getByRole("link", { name: "Pricing" }));
    await waitFor(() =>
      expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument(),
    );
  });
});
