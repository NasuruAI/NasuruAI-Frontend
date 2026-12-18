"use client";

/**
 * Ctrl/Cmd-K search, built on the shadcn Command (cmdk) inside a Dialog. The
 * shell passes its `search` (pages and actions) and quick-action suggestions.
 *
 * cmdk gives the accessible combobox for free: DOM focus stays in the input
 * while the arrow keys move `aria-activedescendant` across the options, and
 * the Dialog traps focus, closes on Escape or a click away, and hands focus
 * back to whatever opened it. Filtering is the server's job, so cmdk's own
 * filter is off and the selection is controlled.
 */

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/shadcn/ui/command";
import type { PaletteController, PaletteResult } from "./usePalette";

export type { PaletteController, PaletteResult } from "./usePalette";
export { useCommandPalette } from "./usePalette";

type PaletteOptions = {
  search: (term: string) => Promise<PaletteResult[]>;
  /** Shown before anything is typed, e.g. "Check an offer". */
  suggestions?: PaletteResult[];
  label: string;
  placeholder?: string;
};

/** Two characters is the floor; one would match nearly everything. */
const MIN_TERM = 2;

export function CommandPalette({
  controller,
  ...options
}: { controller: PaletteController } & PaletteOptions) {
  // Mounted only while open, so every open starts from a clean slate.
  if (!controller.isOpen) return null;
  return <PaletteDialog close={controller.close} {...options} />;
}

function PaletteDialog({
  close,
  search,
  suggestions = [],
  label,
  placeholder = "Search…",
}: { close: () => void } & PaletteOptions) {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<PaletteResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState("");

  const trimmed = term.trim();
  const searched = trimmed.length >= MIN_TERM;

  useEffect(() => {
    if (!searched) return;
    let cancelled = false;
    // Debounced: people type fast, and a search per keystroke is wasted work.
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const found = await search(trimmed).catch(() => [] as PaletteResult[]);
        if (cancelled) return;
        setResults(found);
        setSelected(found[0]?.id ?? "");
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed, searched, search]);

  // A stale result list must never show while the term is too short to search.
  const visible = searched ? results : suggestions;
  const active = visible.some((result) => result.id === selected)
    ? selected
    : (visible[0]?.id ?? "");

  const groups: { name: string; items: PaletteResult[] }[] = [];
  for (const result of visible) {
    const last = groups[groups.length - 1];
    if (last && last.name === result.group) last.items.push(result);
    else groups.push({ name: result.group, items: [result] });
  }

  function choose(result: PaletteResult) {
    close();
    router.push(result.href);
  }

  return (
    <CommandDialog
      open
      onOpenChange={(next) => {
        if (!next) close();
      }}
      title={label}
      description="Find a page or an action, then press Enter to open it."
      showCloseButton={false}
      className="top-[10vh] translate-y-0 gap-0 sm:max-w-xl"
      commandProps={{
        label,
        shouldFilter: false,
        loop: true,
        value: active,
        onValueChange: setSelected,
      }}
    >
      <CommandInput value={term} onValueChange={setTerm} placeholder={placeholder} />

      <div aria-live="polite" className="sr-only">
        {searching
          ? "Searching"
          : searched
            ? results.length > 0
              ? `${results.length} results`
              : "No results"
            : ""}
      </div>

      <CommandList className="max-h-80">
        {searched && !searching && <CommandEmpty>Nothing matches “{trimmed}”.</CommandEmpty>}
        {groups.map((group) => (
          <CommandGroup key={group.name} heading={group.name}>
            {group.items.map((result) => (
              <CommandItem key={result.id} value={result.id} onSelect={() => choose(result)}>
                <div className="min-w-0">
                  <p className="text-body-s font-medium text-ink">{result.title}</p>
                  <p className="text-caption text-muted">{result.detail}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>

      <p className="border-t border-line px-4 py-2 text-caption text-subtle">
        <kbd className="font-mono">↑</kbd> <kbd className="font-mono">↓</kbd> to move ·{" "}
        <kbd className="font-mono">Enter</kbd> to open · <kbd className="font-mono">Esc</kbd> to
        close
      </p>
    </CommandDialog>
  );
}
