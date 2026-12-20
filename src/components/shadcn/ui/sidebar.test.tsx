import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";

const desktopWidth = window.innerWidth;
afterEach(() => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: desktopWidth });
});

describe("Sidebar on a phone", () => {
  it("closes once a link in it is followed", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 375 });
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="#plan" onClick={(event) => event.preventDefault()}>
                    Plan
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /toggle sidebar/i }));
    });
    const link = await screen.findByRole("link", { name: "Plan" });

    fireEvent.click(link);
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Plan" })).not.toBeInTheDocument(),
    );
  });
});
