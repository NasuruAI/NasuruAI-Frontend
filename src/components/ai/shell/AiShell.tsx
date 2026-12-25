"use client";

/**
 * The Nasuru AI app frame (web.md §1): top bar, rail or bottom tabs, global
 * banners, the xl context panel and the ⌘K palette. Signed-out visitors go to
 * sign-in and come back here afterwards.
 */

import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Bell, Search } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type CSSProperties, useEffect } from "react";
import { HelpRouteContext, useHelpRouteState } from "@/lib/ai/help";
import { HelpAssistant } from "../help/HelpAssistant";
import { useSession } from "@/lib/auth/SessionProvider";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/shadcn/ui/sidebar";
import { BrandLockup, BrandMark } from "@/components/ai/Brand";
import { ThemeToggle } from "@/components/ai/ThemeToggle";
import { type PaletteResult, useCommandPalette } from "./usePalette";
import { WelcomeTour } from "../onboarding/WelcomeTour";
import { AppSidebar } from "./AppSidebar";
import { ContextPanelSlot } from "./ContextPanel";
import { GlobalBanners } from "./GlobalBanners";
import { AddPhonePrompt } from "@/components/ai/account/AddPhonePrompt";
import { NAV_MODULES } from "./nav";
import {
  AVATAR_BUTTON_CLASS,
  AVATAR_INITIALS_CLASS,
  NOTIFICATIONS_BUTTON_CLASS,
} from "./lazyPlaceholders";

/*
 * The top bar's three menus are Radix popper/menu code (~15 KB gzipped) that is
 * only needed on a tap, so they load right after first paint instead of on the
 * critical path. Each placeholder is the control's own frame, so nothing moves
 * when the real one swaps in.
 */
const DestinationSwitcher = dynamic(
  () => import("./DestinationSwitcher").then((m) => m.DestinationSwitcher),
  {
    ssr: false,
    loading: () => <span className="h-9 w-32 animate-pulse rounded-r-md bg-sunken" aria-hidden />,
  },
);
// Loaded the first time someone opens it: cmdk stays out of the first visit.
const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), {
  ssr: false,
});
const NotificationsBell = dynamic(() => import("./TopBarMenus").then((m) => m.NotificationsBell), {
  ssr: false,
  loading: () => (
    <span aria-hidden className={NOTIFICATIONS_BUTTON_CLASS}>
      <Bell className="size-5" />
    </span>
  ),
});
const AvatarMenu = dynamic(() => import("./TopBarMenus").then((m) => m.AvatarMenu), {
  ssr: false,
  loading: () => (
    <span aria-hidden className={AVATAR_BUTTON_CLASS}>
      <span className={AVATAR_INITIALS_CLASS} />
    </span>
  ),
});

/** What ⌘K can reach before the per-section searches exist. */
export const PALETTE_INDEX: PaletteResult[] = [
  {
    id: "action-offer",
    title: "Check an offer",
    detail: "Is a job offer or CoS genuine?",
    href: "/ai/check-offer",
    group: "Actions",
  },
  {
    id: "action-pack",
    title: "New answer pack from URL",
    detail: "Paste any job link",
    href: "/ai/packs/new",
    group: "Actions",
  },
  {
    id: "go-packs",
    title: "Answer packs",
    detail: "Go to",
    href: "/ai/packs",
    group: "Pages",
  },
  {
    id: "go-cv",
    title: "CV Studio",
    detail: "Your CV and cover letters",
    href: "/ai/cv",
    group: "Pages",
  },
  {
    id: "action-compare",
    title: "Compare all 7 countries",
    detail: "Free, doesn't switch",
    href: "/ai/compare",
    group: "Actions",
  },
  // Pages an action already reaches (Check offer) are listed once, as the action.
  ...NAV_MODULES.flatMap((module) => module.items)
    .filter((item) => item.href !== "/ai/check-offer")
    .map((item) => ({
      id: `go-${item.href}`,
      title: item.label,
      detail: item.detail ?? "Go to",
      href: item.href,
      group: "Pages",
    })),
];

export async function searchPalette(term: string): Promise<PaletteResult[]> {
  const needle = term.toLowerCase();
  return PALETTE_INDEX.filter((item) =>
    `${item.title} ${item.detail}`.toLowerCase().includes(needle),
  );
}

const SUGGESTIONS = PALETTE_INDEX.filter((item) => item.group === "Actions");

export function AiShell({ children }: { children: React.ReactNode }) {
  const { session, loading } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const palette = useCommandPalette();
  const helpRoute = useHelpRouteState();

  useEffect(() => {
    if (!loading && !session) router.replace(`/ai/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, session, router, pathname]);

  if (loading || !session) {
    return (
      <div className="p-8" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  return (
    <HelpRouteContext.Provider value={helpRoute}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-r-md focus:bg-surface focus:px-4 focus:py-2 focus:shadow-e2"
      >
        Skip to content
      </a>
      <SidebarProvider
        style={{ "--sidebar-width": "13.5rem", "--sidebar-width-icon": "3.25rem" } as CSSProperties}
      >
        {/* Account/sign-out live in the top-bar AvatarMenu, so the sidebar's own
            account row is hidden here to avoid showing it twice. */}
        <AppSidebar showAccount={false} />
        <SidebarInset className="min-w-0 bg-canvas">
          <header className="sticky top-0 z-30 flex h-16 min-w-0 items-center gap-1 border-b border-line bg-surface/90 px-2 shadow-e1 backdrop-blur-md sm:gap-2 sm:px-3 md:px-4">
            <SidebarTrigger className="size-9 shrink-0 text-ink" data-tour="nav" />
            {/* On desktop the brand lives in the sidebar; on mobile the sidebar is a
                closed sheet, so the header carries the brand there: the mark
                alone on phones, where every pixel of the bar is spoken for. */}
            <Link
              href="/ai/dashboard"
              className="flex shrink-0 items-center rounded-r-md px-1 py-1 md:hidden"
              aria-label="Nasuru AI, your dashboard"
            >
              <span className="sm:hidden">
                <BrandMark size="sm" />
              </span>
              <span className="hidden sm:contents">
                <BrandLockup name="Nasuru" size="sm" />
              </span>
            </Link>
            <div className="shrink-0 sm:ml-1">
              <DestinationSwitcher />
            </div>
            <div className="flex min-w-0 flex-1 justify-center">
              <button
                type="button"
                onClick={palette.open}
                className="hidden h-10 w-full max-w-sm items-center gap-2 rounded-full border border-line bg-sunken px-4 text-body text-subtle transition hover:border-line-strong hover:bg-surface md:flex"
              >
                <Search aria-hidden className="size-4" />
                <span className="flex-1 text-left">Search…</span>
                <kbd className="rounded-r-sm border border-line px-1.5 font-mono text-caption text-muted">
                  ⌘K
                </kbd>
              </button>
            </div>
            <button
              type="button"
              onClick={palette.open}
              aria-label="Search"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-r-md text-ink hover:bg-sunken md:hidden"
            >
              <Search aria-hidden className="size-5" />
            </button>
            {/* On phones the theme switch is in the account menu instead. */}
            <ThemeToggle className="hidden sm:inline-flex" />
            <span className="inline-flex shrink-0">
              <NotificationsBell />
            </span>
            <span data-tour="account" className="inline-flex shrink-0">
              <AvatarMenu />
            </span>
          </header>
          <GlobalBanners />
          <ContextPanelSlot>
            {(setSlot) => (
              <div className="relative flex flex-1">
                {/* A faint token-driven wash behind every page's header, for depth. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-brand-blue-soft/50 via-brand-blue-soft/10 to-transparent"
                />
                <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 md:px-6 lg:px-8">
                  {children}
                </main>
                <aside
                  ref={setSlot}
                  aria-label="Details"
                  className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-80 shrink-0 overflow-y-auto border-l border-line xl:[&:not(:empty)]:block"
                />
              </div>
            )}
          </ContextPanelSlot>
        </SidebarInset>
      </SidebarProvider>
      {palette.isOpen && (
        <CommandPalette
          controller={palette}
          search={searchPalette}
          suggestions={SUGGESTIONS}
          label="Search Nasuru AI"
          placeholder="Search pages and actions…"
        />
      )}
      <WelcomeTour userId={session.user.id} firstName={session.user.first_name} />
      <HelpAssistant />
      <AddPhonePrompt />
    </HelpRouteContext.Provider>
  );
}
