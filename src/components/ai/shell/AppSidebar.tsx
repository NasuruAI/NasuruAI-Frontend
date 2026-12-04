"use client";

/**
 * The signed-in left navigation, built on shadcn/ui's Sidebar: collapsible to
 * an icon rail, grouped by the jobs a candidate needs to get done, with
 * tooltips in the collapsed state and keyboard toggle (⌘/Ctrl+B) for free.
 * Driven by the same NAV_MODULES the rest of the shell uses.
 */

import { ChevronRight, ChevronsUpDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/shadcn/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/shadcn/ui/sidebar";
import { BrandLockup } from "@/components/ui/Brand";
import { isActive, NAV_MODULES } from "./nav";

/**
 * Active row: a brand-blue wash, accent text/icon, and a thin accent marker on
 * the left edge so the current page reads at a glance instead of the flat gray
 * default. The marker is hidden in the collapsed icon rail.
 */
const ACTIVE_NAV_CLASS =
  "relative data-[active=true]:bg-brand-blue-soft data-[active=true]:font-semibold data-[active=true]:text-accent " +
  "data-[active=true]:before:absolute data-[active=true]:before:inset-y-1.5 data-[active=true]:before:left-0 " +
  "data-[active=true]:before:w-0.5 data-[active=true]:before:rounded-full data-[active=true]:before:bg-accent " +
  "group-data-[collapsible=icon]:before:hidden";

export function AppSidebar({
  currentPath,
  showAccount = true,
}: {
  currentPath?: string;
  /** The static account row. Hidden in-app, where the real account menu lives in the top bar. */
  showAccount?: boolean;
}) {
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
        {NAV_MODULES.map((module, index) => (
          <Collapsible key={module.id} defaultOpen={index === 0} className="group/collapsible">
            <SidebarGroup>
              <SidebarGroupLabel
                asChild
                className="cursor-pointer text-subtle transition hover:text-ink"
              >
                <CollapsibleTrigger>
                  {module.label}
                  <ChevronRight
                    aria-hidden
                    className="ml-auto size-4 shrink-0 text-subtle transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                  />
                </CollapsibleTrigger>
              </SidebarGroupLabel>
              <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                <SidebarGroupContent>
                  <SidebarMenu>
                    {module.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive(pathname, item.href)}
                            tooltip={item.label}
                            className={ACTIVE_NAV_CLASS}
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
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Upgrade your plan"
              className="h-auto gap-2.5 border border-brand-gold-line bg-brand-gold-soft py-2 text-brand-gold-deep hover:bg-brand-gold-soft hover:text-brand-gold-deep group-data-[collapsible=icon]:py-2"
            >
              <Link href="/ai/billing">
                <Sparkles aria-hidden className="text-brand-gold" />
                <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="font-semibold">Upgrade your plan</span>
                  <span className="text-xs text-brand-gold-deep/80">
                    Free plan &middot; unlock more
                  </span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {showAccount && (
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
          )}
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
