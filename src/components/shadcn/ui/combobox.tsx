"use client";

/**
 * A searched combobox for long lists (occupations, programmes): shadcn's
 * Popover + Command pattern, with the search done by the caller (debounced,
 * latest-wins) instead of filtering a fixed list. The trigger looks like a
 * field and, inside a `Field`, is labelled and described like any control.
 */

import { cn } from "@/lib/utils";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/shadcn/ui/command";
import { useFieldControl } from "@/components/shadcn/ui/field-context";
import { controlClass } from "@/components/shadcn/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/ui/popover";

export type ComboboxOption = {
  value: string;
  label: string;
  /** Shown in mono beside the label, e.g. an occupation code. */
  code?: string;
  description?: string;
};

function Combobox({
  value,
  onValueChange,
  search,
  placeholder = "Choose…",
  searchPlaceholder = "Type to search",
  minChars = 2,
  noResults = "Nothing matches that.",
  disabled,
  className,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-label": ariaLabel,
}: {
  value: ComboboxOption | null;
  onValueChange: (option: ComboboxOption | null) => void;
  /** Called (debounced) with the typed text; returns matching options. */
  search: (query: string) => Promise<ComboboxOption[]>;
  /** Shown on the trigger when nothing is chosen. */
  placeholder?: string;
  searchPlaceholder?: string;
  minChars?: number;
  noResults?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-label"?: string;
}) {
  const control = useFieldControl({ id, "aria-describedby": describedBy, "aria-invalid": invalid });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);
  const contentId = useId();
  const ready = query.trim().length >= minChars;

  useEffect(() => {
    if (!open || !ready) return;
    const ticket = ++latest.current;
    const timer = setTimeout(() => {
      setLoading(true);
      search(query.trim())
        .then((found) => {
          if (ticket === latest.current) setOptions(found); // a newer search wins
        })
        .catch(() => {
          if (ticket === latest.current) setOptions([]);
        })
        .finally(() => {
          if (ticket === latest.current) setLoading(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [query, open, ready, search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-controls={contentId}
          aria-expanded={open}
          aria-label={ariaLabel}
          disabled={disabled}
          {...control}
          className={cn(
            controlClass,
            "flex h-11 items-center justify-between gap-2 text-left",
            !value && "text-subtle",
            className,
          )}
        >
          <span className="min-w-0 truncate">
            {value ? (
              <>
                {value.label}
                {value.code && (
                  <span className="ml-2 font-mono text-body-s text-muted">{value.code}</span>
                )}
              </>
            ) : (
              placeholder
            )}
          </span>
          {loading ? (
            <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-muted" />
          ) : (
            <ChevronDown aria-hidden className="size-5 shrink-0 text-muted" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        id={contentId}
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-72 p-0"
      >
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder={searchPlaceholder} />
          <CommandList>
            {!ready ? (
              <p className="px-3 py-6 text-center text-body-s text-muted">
                Type at least {minChars} letters.
              </p>
            ) : loading && options.length === 0 ? (
              <p className="px-3 py-6 text-center text-body-s text-muted">Searching…</p>
            ) : (
              <>
                <CommandEmpty>{noResults}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => {
                    const selected = value?.value === option.value;
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        onSelect={() => {
                          onValueChange(selected ? null : option);
                          setOpen(false);
                        }}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block">
                            {option.label}
                            {option.code && (
                              <span className="ml-2 font-mono text-body-s text-muted">
                                {option.code}
                              </span>
                            )}
                          </span>
                          {option.description && (
                            <span className="block text-body-s text-muted">
                              {option.description}
                            </span>
                          )}
                        </span>
                        <Check
                          aria-hidden
                          className={cn("mt-0.5 size-4 text-primary", !selected && "invisible")}
                        />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { Combobox };
