/**
 * The travel design language, as reusable pieces.
 *
 * These implement the patterns from the brand's travel reference — the feature
 * strip, quick-action tiles, showcase (destination-style) cards, section headers
 * with a "see all" link, and the floating assistant button — so every page that
 * adopts the look shares one implementation rather than re-deriving it.
 *
 * Everything here is content-agnostic: pages pass Nasuru's real content in. Only
 * the visual treatment comes from the reference. Built on the design tokens, so
 * light/dark and the palette are correct by construction.
 */

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, type LucideIcon } from "lucide-react";
import { cx } from "@/components/ui/cx";
import { FavoriteButton } from "./FavoriteButton";

/* ------------------------------------------------------------------ header -- */

export function SectionHeader({
  title,
  href,
  linkLabel = "See all",
  className,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cx("flex items-end justify-between gap-4", className)}>
      <h2 className="text-h2 font-extrabold tracking-tight text-ink">{title}</h2>
      {href ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-body-s font-bold text-accent hover:gap-1.5"
        >
          {linkLabel}
          <ArrowRight className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------- feature strip -- */

export type Feature = { icon: LucideIcon; title: string; sub: string };

/** The light-red rounded trust bar: icon + two-line label, repeated across. */
export function FeatureStrip({ items, className }: { items: Feature[]; className?: string }) {
  return (
    <div
      className={cx(
        "grid gap-4 rounded-3xl bg-brand-blue-soft p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4",
        className,
      )}
    >
      {items.map(({ icon: Icon, title, sub }) => (
        <div key={title} className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-accent shadow-e1">
            <Icon className="size-5" strokeWidth={2.2} />
          </span>
          <span className="min-w-0">
            <span className="block text-body-s font-bold text-ink">{title}</span>
            <span className="block text-caption text-muted">{sub}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- quick actions -- */

export type QuickAction = { icon: LucideIcon; label: string; href: string };

/** The tile grid echoing the reference's Flights/Hotels/… quick launchers. */
export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {actions.map(({ icon: Icon, label, href }) => (
        <Link
          key={label}
          href={href}
          className="group flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-5 text-center shadow-e1 transition hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-e2"
        >
          <span className="grid size-12 place-items-center rounded-full bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-on-accent">
            <Icon className="size-6" strokeWidth={2.2} />
          </span>
          <span className="text-body-s font-bold text-ink">{label}</span>
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- showcase card -- */

export type Showcase = {
  href: string;
  image: string;
  imageAlt: string;
  place: string;
  title: string;
  tag?: string;
  badge?: string;
};

/** A destination-style card: photo, favourite heart, pin + place, a tag line. */
export function ShowcaseCard({ item }: { item: Showcase }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface shadow-e1 transition hover:-translate-y-0.5 hover:shadow-e2">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {item.badge ? (
          <span className="absolute top-3 left-3 rounded-full bg-brand-gold-on-ink px-2.5 py-1 text-caption font-bold text-ink shadow-e1">
            {item.badge}
          </span>
        ) : null}
        <FavoriteButton label={item.title} />
      </div>
      <div className="p-4">
        <p className="flex items-center gap-1 text-caption font-semibold text-muted">
          <MapPin className="size-3.5 text-accent" strokeWidth={2.4} />
          {item.place}
        </p>
        <h3 className="mt-1 text-h4 font-bold text-ink">
          <Link href={item.href} className="before:absolute before:inset-0">
            {item.title}
          </Link>
        </h3>
        {item.tag ? (
          <p className="mt-0.5 text-body-s font-semibold text-accent">{item.tag}</p>
        ) : null}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- assistant -- */

/**
 * The floating "ask the assistant" button from the reference, lower-right. A
 * plain link to Nasuru's AI, so it costs no JavaScript.
 */
export function AssistantFab({ href = "/ai" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Ask Nasuru AI"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-accent py-3 pr-5 pl-4 font-bold text-on-accent shadow-e3 transition hover:bg-accent-hover"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 0 1-.9-3.8A8.38 8.38 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z" />
      </svg>
      <span className="hidden sm:inline">Ask Nasuru</span>
    </Link>
  );
}
