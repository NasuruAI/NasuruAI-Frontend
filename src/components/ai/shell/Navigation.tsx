"use client";

/**
 * Left rail (lg: 240 px with labels; md: 72 px icons with tooltips) and the
 * bottom tab bar below 768 px, which mirrors the mobile app (web.md §1.1-1.2).
 */

import { Menu, Smartphone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/ui/popover";
import { quotaLabel, useEntitlements } from "@/lib/ai/shell";
import { cx } from "../cx";

import { isActive, type NavItem, NAV_MODULES, PRIMARY_MOBILE_ITEMS } from "./nav";

/**
 * One destination in the rail. The active page lifts off the tinted rail as a
 * white "card" (surface + elevation) with a gold edge marker, so where you are
 * reads at a glance without a heavy filled block dominating the column.
 */
function RailLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={item.label}
      className={cx(
        "group relative flex h-10 min-w-0 items-center gap-2.5 rounded-r-md pr-2.5 pl-3 text-body-s whitespace-nowrap transition-[background-color,color,box-shadow] duration-m-fast ease-m",
        "md:justify-center md:pl-2.5 lg:justify-start lg:pl-3",
        active
          ? "bg-surface font-semibold text-ink shadow-e1"
          : "font-medium text-muted hover:bg-surface/70 hover:text-ink",
      )}
    >
      {active && (
        <span
          aria-hidden
          className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-brand-gold"
        />
      )}
      <Icon
        aria-hidden
        className={cx(
          "size-[1.125rem] shrink-0 transition-colors",
          active ? "text-accent" : "text-subtle group-hover:text-muted",
        )}
      />
      <span className="min-w-0 truncate md:sr-only lg:not-sr-only">{item.label}</span>
    </Link>
  );
}

/** "Plus · 2/∞": the tier and this month's answer-pack quota. */
export function PlanChip() {
  const { data } = useEntitlements();
  if (!data) return null;
  const quota = quotaLabel(data);
  return (
    <Link
      href="/ai/billing"
      className="flex h-10 min-w-0 items-center gap-2 rounded-r-md border border-brand-gold-line bg-brand-gold-soft px-2.5 text-body-s whitespace-nowrap transition-colors hover:border-brand-gold-deep md:justify-center lg:justify-start"
      title={`${data.plan.name} plan${quota ? `, ${quota} answer packs this month` : ""}`}
    >
      <span className="min-w-0 truncate font-semibold text-brand-gold-deep">{data.plan.name}</span>
      {quota && (
        <span className="text-metric-s tabular-nums text-brand-gold-deep md:hidden lg:inline">
          · {quota}
          <span className="sr-only"> answer packs this month</span>
        </span>
      )}
    </Link>
  );
}

function GetTheApp() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Get the app"
          className="flex h-10 w-full min-w-0 items-center gap-2 rounded-r-md px-2.5 text-body-s font-semibold whitespace-nowrap text-muted hover:bg-surface/70 hover:text-ink md:justify-center lg:justify-start"
        >
          <Smartphone aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 truncate md:sr-only lg:not-sr-only">Get the app</span>
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label="Get the app" className="w-64 text-body-s text-muted">
        The Android app is on its way: lighter on data, with offline answer packs. We&apos;ll let
        you know here when it&apos;s ready.
      </PopoverContent>
    </Popover>
  );
}

/**
 * The left rail. Every section is open at once — a scannable, scrollable map of
 * the product rather than an accordion that hides five groups behind one toggle.
 *
 * It reads as its own panel: a tinted `sunken` surface against the white content
 * area, quiet uppercase group labels on lg, and thin dividers standing in for
 * those labels on the 72 px md rail where only icons fit. The group that holds
 * the current page takes the accent colour, and the active item lifts out as a
 * white card (see RailLink), so the eye lands on "where am I" immediately.
 */
export function NavRail({ offset = 0 }: { offset?: number }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      style={{ height: `calc(100dvh - 4rem - ${offset}px)` }}
      className="sticky top-16 hidden w-[72px] shrink-0 flex-col overflow-y-auto border-r border-line bg-sunken px-3 py-4 md:flex lg:w-64"
    >
      <div className="flex-1 space-y-5">
        {NAV_MODULES.map((module, index) => {
          const Icon = module.icon;
          const groupActive = module.items.some((item) => isActive(pathname, item.href));
          return (
            <section key={module.id} aria-labelledby={`nav-group-${module.id}`}>
              {index > 0 && <hr aria-hidden className="mb-5 border-line md:block lg:hidden" />}
              <p
                id={`nav-group-${module.id}`}
                className="mb-1.5 flex items-center gap-2 px-3 md:hidden lg:flex"
              >
                <Icon
                  aria-hidden
                  className={cx("size-4 shrink-0", groupActive ? "text-accent" : "text-subtle")}
                />
                <span
                  className={cx(
                    "text-overline uppercase",
                    groupActive ? "text-accent" : "text-subtle",
                  )}
                >
                  {module.label}
                </span>
              </p>
              <ul className="space-y-0.5">
                {module.items.map((item) => (
                  <li key={item.href}>
                    <RailLink item={item} pathname={pathname} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="mt-4 space-y-1 border-t border-line pt-3">
        <PlanChip />
        <GetTheApp />
      </div>
    </nav>
  );
}

/** The grouped list of every destination, shown inside the mobile "More" sheet
 * and reused nowhere else — the desktop rail has its own accordion. */
function AllSections({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  return (
    <nav aria-label="All sections" className="space-y-6">
      {NAV_MODULES.map((module) => (
        <div key={module.id}>
          <p className="mb-2 px-1 text-overline text-muted uppercase">{module.label}</p>
          <ul className="space-y-0.5">
            {module.items.map((item) => {
              const itemActive = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={itemActive ? "page" : undefined}
                    onClick={onNavigate}
                    className={cx(
                      "flex min-h-11 items-center gap-3 rounded-r-md px-3 text-sm font-semibold",
                      itemActive
                        ? "bg-brand-blue-soft text-brand-blue-deep"
                        : "text-ink hover:bg-sunken",
                    )}
                  >
                    <Icon
                      aria-hidden
                      className={cx("size-5 shrink-0", itemActive ? "text-accent" : "text-muted")}
                    />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.detail && (
                      <span className="truncate text-body-s font-normal text-muted">
                        {item.detail}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/**
 * The bottom bar below md: four primary destinations plus "More", which opens a
 * bottom sheet with every section. Four big tabs read far better on a phone than
 * six cramped ones, and "More" keeps everything one tap away.
 */
export function BottomTabs() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const onPrimary = PRIMARY_MOBILE_ITEMS.some((item) => isActive(pathname, item.href));

  const tab =
    "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold transition-colors duration-m-fast ease-m";
  const marker = (
    <span
      aria-hidden
      className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-brand-gold"
    />
  );

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-5">
          {PRIMARY_MOBILE_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(tab, active ? "text-accent" : "text-muted hover:text-ink")}
                >
                  {active && marker}
                  <Icon aria-hidden className="size-5" />
                  <span className="max-w-full truncate px-0.5">{label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen(true)}
              className={cx(tab, !onPrimary ? "text-accent" : "text-muted hover:text-ink")}
            >
              {!onPrimary && marker}
              <Menu aria-hidden className="size-5" />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>

      <Sheet
        open={moreOpen}
        onOpenChange={(next) => {
          if (!next) setMoreOpen(false);
        }}
      >
        <SheetContent side="right" className="w-full gap-0 sm:max-w-[400px]">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="font-display text-h3">Menu</SheetTitle>
            <SheetDescription>Everything in Nasuru AI, in one tap.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <AllSections pathname={pathname} onNavigate={() => setMoreOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
