"use client";

/**
 * The signed-in left navigation, built on shadcn/ui's Sidebar: collapsible to
 * an icon rail, grouped by the jobs a candidate needs to get done, with
 * tooltips in the collapsed state and keyboard toggle (⌘/Ctrl+B) for free.
 * Driven by the same NAV_MODULES the rest of the shell uses.
 */

import { ArrowRight, ChevronRight, ChevronsUpDown, Crown, X } from "lucide-react";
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
  useSidebar,
} from "@/components/shadcn/ui/sidebar";
import { buttonVariants } from "@/components/shadcn/ui/button";
import { BrandLockup } from "@/components/ai/Brand";
import { useEntitlements } from "@/lib/ai/shell";
import { isActive, NAV_MODULES } from "./nav";

/**
 * Who sees the upgrade card: only people we know are on the free plan. While
 * the plan is loading (or couldn't be read) nothing shows, so a paying
 * candidate never sees "Go Premium" flash up.
 */
export function premiumState(plan: { code: string; name: string } | undefined) {
  if (!plan) return { kind: "unknown" as const };
  return plan.code === "free"
    ? { kind: "free" as const }
    : { kind: "paid" as const, name: plan.name };
}

/**
 * Active row: a solid red pill with white label and icon (the icon is
 * currentColor, so `text-on-accent` whitens it too) — the current page reads at
 * a glance, matching the travel reference. Inactive rows are quiet until hover.
 * Taller rows and a softer radius give the rail a more modern, spacious feel.
 */
const NAV_ITEM_CLASS =
  "h-10 gap-3 rounded-xl font-medium transition-colors " +
  "data-[active=true]:bg-accent data-[active=true]:font-semibold data-[active=true]:text-on-accent " +
  "data-[active=true]:shadow-e1 data-[active=true]:hover:bg-accent-hover data-[active=true]:hover:text-on-accent";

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
  const { isMobile, setOpenMobile } = useSidebar();
  const premium = premiumState(useEntitlements().data?.plan);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-2">
        <Link
          href="/ai/dashboard"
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
        {/* The phone drawer has no other close control besides tapping outside it. */}
        {isMobile && (
          <button
            type="button"
            onClick={() => setOpenMobile(false)}
            aria-label="Close menu"
            className="absolute top-3 right-2 inline-flex size-10 items-center justify-center rounded-full text-muted hover:bg-sunken hover:text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        )}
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
                            className={NAV_ITEM_CLASS}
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
        {/* Premium upsell: a cream card when expanded, a single crown button in
            the collapsed icon rail. Modelled on the travel reference. On short
            screens (phones, small laptops) it folds into one row so the nav
            above keeps the room. */}
        {premium.kind === "paid" && (
          <Link
            href="/ai/billing"
            className="flex items-center gap-2.5 rounded-2xl border border-brand-gold-line bg-brand-gold-soft p-2.5 group-data-[collapsible=icon]:hidden"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-gold-on-ink text-ink shadow-e1">
              <Crown aria-hidden className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-sm font-bold text-ink">
                {premium.name} plan
              </span>
              <span className="block text-xs text-brand-gold-deep">Manage subscription</span>
            </span>
          </Link>
        )}
        {premium.kind === "free" && (
          <div className="relative overflow-hidden rounded-2xl border border-brand-gold-line bg-brand-gold-soft p-4 text-center group-data-[collapsible=icon]:hidden short:flex short:items-center short:gap-2.5 short:p-2.5 short:text-left">
            <span className="mx-auto grid size-10 place-items-center rounded-full bg-brand-gold-on-ink text-ink shadow-e1 short:mx-0 short:size-8 short:shrink-0">
              <Crown aria-hidden className="size-5 short:size-4" />
            </span>
            <p className="mt-2.5 font-display text-sm font-bold text-ink short:mt-0 short:min-w-0 short:flex-1 short:truncate">
              Go Premium
            </p>
            <p className="mt-0.5 text-xs leading-snug text-brand-gold-deep short:hidden">
              Get exclusive perks and better deals.
            </p>
            <Link
              href="/ai/billing"
              className={buttonVariants({
                variant: "gold",
                size: "sm",
                className: "mt-3 w-full short:mt-0 short:size-8 short:shrink-0 short:px-0",
              })}
            >
              {/* Arrow only in the compact strip; the name stays for screen readers. */}
              <span className="short:sr-only">Upgrade Now</span>
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            {/* Brand wave flourish along the card's base. */}
            <svg
              aria-hidden
              viewBox="0 0 240 48"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-7 w-full short:hidden"
            >
              <path
                d="M0 30 Q 70 10 140 24 T 240 20 L240 48 L0 48 Z"
                fill="var(--brand-gold-on-ink)"
                opacity="0.35"
              />
              <path
                d="M0 38 Q 80 20 150 32 T 240 30 L240 48 L0 48 Z"
                fill="var(--accent)"
                opacity="0.85"
              />
            </svg>
          </div>
        )}

        <SidebarMenu
          className={
            premium.kind === "unknown" ? "hidden" : "hidden group-data-[collapsible=icon]:flex"
          }
        >
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip={premium.kind === "paid" ? `${premium.name} plan` : "Go Premium"}
              className="justify-center bg-brand-gold-soft text-brand-gold-deep hover:bg-brand-gold-soft hover:text-brand-gold-deep"
            >
              <Link href="/ai/billing">
                <Crown aria-hidden className="text-brand-gold-on-ink" />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {showAccount && (
          <SidebarMenu>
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
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
