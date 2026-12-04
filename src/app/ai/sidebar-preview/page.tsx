"use client";

/**
 * TEMPORARY preview route for reviewing the shadcn/ui-based AppSidebar in
 * isolation before it replaces the production shell navigation. Visit
 * /ai/sidebar-preview with `npm run dev`. It is not in PublicAiChrome's
 * allowlist, so it renders on a bare light canvas with no marketing header.
 * Delete this route once the sidebar is wired into AiShell.
 */

import type { CSSProperties } from "react";
import { AppSidebar } from "@/components/ai/shell/AppSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/shadcn/ui/sidebar";

export default function SidebarPreviewPage() {
  return (
    <SidebarProvider style={{ "--sidebar-width": "13.5rem" } as CSSProperties}>
      <AppSidebar currentPath="/ai/jobs" />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4 lg:px-6">
          <SidebarTrigger className="-ml-1" />
          <div className="h-5 w-px bg-line" />
          <div className="flex flex-col">
            <span className="text-overline uppercase text-subtle">Find work</span>
            <span className="font-display text-base font-semibold text-ink">Jobs</span>
          </div>
        </header>

        <div className="mx-auto w-full max-w-4xl px-4 py-10 lg:px-8">
          <p className="text-overline uppercase text-subtle">Sidebar preview</p>
          <h1 className="mt-2 font-display text-h1 text-balance text-ink">
            Verified jobs in Germany, matched to your profile
          </h1>
          <p className="mt-3 max-w-prose text-body-l text-muted">
            This page exists only to preview the new shadcn-powered navigation. Toggle the rail with
            the button in the header, by dragging the thin rail on its right edge, or with{" "}
            <kbd className="rounded border border-line bg-sunken px-1.5 py-0.5 text-xs">
              ⌘/Ctrl + B
            </kbd>
            . On a narrow screen it opens as a slide-over sheet.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-r-md border border-line bg-surface p-5 shadow-e1">
                <div className="h-4 w-24 rounded bg-sunken" />
                <div className="mt-3 h-6 w-3/4 rounded bg-sunken" />
                <div className="mt-2 h-4 w-1/2 rounded bg-sunken" />
                <div className="mt-5 h-9 w-28 rounded-r-sm bg-brand-blue-soft" />
              </div>
            ))}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
