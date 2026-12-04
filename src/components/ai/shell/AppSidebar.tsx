"use client";

/**
 * The signed-in left navigation, built on shadcn/ui's Sidebar: collapsible to
 * an icon rail, grouped by the jobs a candidate needs to get done, with
 * tooltips in the collapsed state and keyboard toggle (⌘/Ctrl+B) for free.
 * Driven by the same NAV_MODULES the rest of the shell uses.
 */

import { ChevronsUpDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLockup } from "@/components/ui/Brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/shadcn/ui/sidebar";
import { isActive, NAV_MODULES } from "./nav";

export function AppSidebar({ currentPath }: { currentPath?: string }) {
  const live = usePathname();
  const pathname = currentPath ?? live;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-2">
        <Link
          href="/ai/plan"
          aria-label="Nasuru AI home"
          className="flex items-center gap-2 rounded-md px-1.5 py-1.5"
        >
          <BrandLockup
            name="Nasuru AI"
            size="sm"
            className="group-data-[collapsible=icon]:hidden"
          />
          <span className="hidden size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary font-display text-sm font-bold text-sidebar-primary-foreground group-data-[collapsible=icon]:flex">
            N
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {NAV_MODULES.map((module) => (
          <SidebarGroup key={module.id}>
            <SidebarGroupLabel>{module.label}</SidebarGroupLabel>
            <SidebarMenu>
              {module.items.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(pathname, item.href)}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <Icon aria-hidden />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Upgrade your plan">
              <Link href="/ai/billing">
                <Sparkles aria-hidden />
                <span>Free plan · Upgrade</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Account" className="h-12">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">
                EO
              </span>
              <span className="grid flex-1 leading-tight">
                <span className="truncate font-semibold">Emeka O.</span>
                <span className="truncate text-xs text-muted-foreground">emeka@email.com</span>
              </span>
              <ChevronsUpDown aria-hidden className="ml-auto size-4" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
