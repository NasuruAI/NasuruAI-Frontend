"use client";

/**
 * Left rail (lg: 240 px with labels; md: 72 px icons with tooltips) and the
 * bottom tab bar below 768 px, which mirrors the mobile app (web.md §1.1-1.2).
 */

import { ChevronDown, Menu, Smartphone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { quotaLabel, useEntitlements } from "@/lib/ai/shell";
import { cx } from "../cx";
import { Sheet } from "../Dialog";
import { Popover } from "../Popover";
import { activeModule, isActive, type NavItem, NAV_MODULES, PRIMARY_MOBILE_ITEMS } from "./nav";

function RailLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={item.label}
      className={cx(
        "relative flex h-10 min-w-0 items-center gap-2 rounded-r-md px-2.5 text-sm font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-m-fast ease-m hover:translate-x-0.5",
        "md:justify-center lg:justify-start",
        active
          ? "bg-brand-blue-soft text-brand-blue-deep"
          : "text-muted hover:bg-sunken hover:text-ink",
      )}
    >
      {active && (
        <span
          aria-hidden
          className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-brand-gold"
        />
      )}
      <Icon aria-hidden className={cx("size-5 shrink-0", active && "text-accent")} />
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
      className="flex h-10 min-w-0 items-center gap-2 rounded-r-md border border-line px-2.5 text-body-s whitespace-nowrap hover:bg-sunken md:justify-center lg:justify-start"
      title={`${data.plan.name} plan${quota ? `, ${quota} answer packs this month` : ""}`}
    >
      <span className="min-w-0 truncate font-semibold text-ink">{data.plan.name}</span>
      {quota && (
        <span className="text-metric-s tabular-nums text-muted md:hidden lg:inline">
          · {quota}
          <span className="sr-only"> answer packs this month</span>
        </span>
      )}
    </Link>
  );
}

function GetTheApp() {
  return (
    <Popover
      label="Get the app"
      trigger={(props) => (
        <button
          type="button"
          {...props}
          title="Get the app"
          className="flex h-10 w-full min-w-0 items-center gap-2 rounded-r-md px-2.5 text-body-s font-semibold whitespace-nowrap text-muted hover:bg-sunken hover:text-ink md:justify-center lg:justify-start"
        >
          <Smartphone aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 truncate md:sr-only lg:not-sr-only">Get the app</span>
        </button>
      )}
    >
      <p className="w-60 p-2 text-body-s text-muted">
        The Android app is on its way: lighter on data, with offline answer packs. We&apos;ll let
        you know here when it&apos;s ready.
      </p>
    </Popover>
  );
}

export function NavRail({ offset = 0 }: { offset?: number }) {
  const pathname = usePathname();
  const [expansion, setExpansion] = useState(() => ({
    pathname,
    id: activeModule(pathname)?.id ?? null,
  }));
  const expandedModule =
    expansion.pathname === pathname ? expansion.id : (activeModule(pathname)?.id ?? null);

  return (
    <nav
      aria-label="Main"
      style={{ height: `calc(100dvh - 4rem - ${offset}px)` }}
      className="sticky top-16 hidden w-[72px] shrink-0 flex-col gap-1.5 overflow-y-auto border-r border-line p-3 md:flex lg:w-64"
    >
      {NAV_MODULES.map((module) => {
        const Icon = module.icon;
        const active = module.items.some((item) => isActive(pathname, item.href));
        const expanded = expandedModule === module.id;
        const listId = `nav-module-${module.id}`;
        return (
          <section key={module.id}>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={listId}
              title={module.label}
              onClick={() => setExpansion({ pathname, id: expanded ? null : module.id })}
              className={cx(
                "relative flex h-10 w-full min-w-0 items-center gap-2 rounded-r-md px-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-m-fast ease-m",
                "md:justify-center lg:justify-start",
                active ? "bg-brand-blue-soft text-brand-blue-deep" : "text-ink hover:bg-sunken",
              )}
            >
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-brand-gold"
                />
              )}
              <Icon aria-hidden className={cx("size-5 shrink-0", active && "text-accent")} />
              <span className="min-w-0 flex-1 truncate md:sr-only lg:not-sr-only">
                {module.label}
              </span>
              <ChevronDown
                aria-hidden
                className={cx(
                  "ml-auto hidden size-4 shrink-0 transition-transform lg:block",
                  expanded && "rotate-180",
                )}
              />
            </button>
            <ul id={listId} hidden={!expanded} className="mt-1 space-y-0.5 lg:pl-3">
              {module.items.map((item) => (
                <li key={item.href}>
                  <RailLink item={item} pathname={pathname} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="mt-auto space-y-1 pt-4">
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
        onClose={() => setMoreOpen(false)}
        title="Menu"
        description="Everything in Nasuru AI, in one tap."
      >
        <AllSections pathname={pathname} onNavigate={() => setMoreOpen(false)} />
      </Sheet>
    </>
  );
}
