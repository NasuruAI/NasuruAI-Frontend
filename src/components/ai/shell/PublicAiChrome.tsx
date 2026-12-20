"use client";

import { Button } from "@/components/shadcn/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/ui/sheet";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLockup } from "@/components/ai/Brand";
import { ThemeToggle } from "@/components/ai/ThemeToggle";
import { SkipLink } from "../SkipLink";

const PUBLIC_PREFIXES = [
  "/ai/tools",
  "/ai/programs",
  "/ai/articles",
  "/ai/how-it-works",
  "/ai/how-ranking-works",
  "/ai/pricing",
  "/ai/changes",
  "/ai/countries",
  "/ai/guides",
  "/ai/scams",
  "/ai/trust",
  "/ai/share",
  "/ai/kit",
];

function isPublicPage(pathname: string): boolean {
  return (
    pathname === "/ai" ||
    PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

const MAIN_LINKS = [
  { href: "/ai/tools", label: "Free tools" },
  { href: "/ai/programs", label: "Programs" },
  { href: "/ai/articles", label: "Guides" },
  { href: "/ai/how-it-works", label: "How it works" },
  { href: "/ai/pricing", label: "Pricing" },
] as const;

/**
 * Phones get the brand, the one call to action and a menu; the theme toggle,
 * Sign in and the page links live in the sheet so nothing pushes past the edge.
 */
function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="icon-sm" variant="tertiary" aria-label="Open menu" className="sm:hidden">
          <Menu aria-hidden className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(20rem,85vw)]">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col px-4">
          {MAIN_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center border-b border-line text-body text-ink"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/ai/login"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center text-body font-semibold text-accent"
          >
            Sign in
          </Link>
        </nav>
        <div className="mt-auto flex items-center justify-between border-t border-line px-4 py-3">
          <span className="text-body-s text-muted">Theme</span>
          <ThemeToggle />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 shadow-e1 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link href="/ai" aria-label="Nasuru AI home" className="min-w-0 shrink">
          <BrandLockup name="Nasuru AI" size="sm" className="whitespace-nowrap" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {MAIN_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-muted transition hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link
            href="/ai/login"
            className="hidden rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap text-accent transition hover:bg-accent-soft sm:inline-flex"
          >
            Sign in
          </Link>
          <Button asChild size="sm" className="rounded-full px-3 whitespace-nowrap sm:px-4">
            <Link href="/ai/signup">Start free</Link>
          </Button>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-7 text-sm text-muted sm:px-6">
        <Link href="/ai" aria-label="Nasuru AI home">
          <BrandLockup name="Nasuru AI" size="sm" className="whitespace-nowrap" />
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/ai/tools" className="transition hover:text-ink">
            Free tools
          </Link>
          <Link href="/ai/programs" className="transition hover:text-ink">
            Programs
          </Link>
          <Link href="/ai/articles" className="transition hover:text-ink">
            Visa guides
          </Link>
          <Link href="/ai/how-ranking-works" className="transition hover:text-ink">
            How ranking works
          </Link>
          <Link href="/ai/trust" className="transition hover:text-ink">
            Trust &amp; sources
          </Link>
          <Link href="/ai/pricing" className="transition hover:text-ink">
            Pricing
          </Link>
          <Link href="/ai/login" className="transition hover:text-ink">
            Sign in
          </Link>
        </nav>
        <p className="w-full text-xs text-subtle sm:w-auto">
          Nasuru AI — your move abroad, checked.
        </p>
      </div>
    </footer>
  );
}

export function PublicAiChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublic = isPublicPage(pathname);

  return (
    <>
      {isPublic && (
        <>
          <SkipLink />
          <PublicHeader />
        </>
      )}
      {children}
      {isPublic && <PublicFooter />}
    </>
  );
}
