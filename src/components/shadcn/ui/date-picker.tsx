"use client";

/**
 * Date picker: shadcn's Popover + Calendar pattern. Values are ISO dates
 * ("2027-03-14", or "" for none) so they drop straight into forms and API
 * payloads, as the native date input's did. Month and year dropdowns make a
 * distant date (a birth date, next year's deadline) two taps away. Inside a
 * `Field` the trigger is labelled and described like any control.
 */

import { cn } from "@/lib/utils";
import { format, isValid, parseISO } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { useState } from "react";

import { Calendar } from "@/components/shadcn/ui/calendar";
import { useFieldControl } from "@/components/shadcn/ui/field-context";
import { controlClass } from "@/components/shadcn/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/ui/popover";

function toDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const date = parseISO(value);
  return isValid(date) ? date : undefined;
}

function DatePicker({
  value,
  onValueChange,
  placeholder = "Pick a date",
  fromYear,
  toYear,
  clearable = false,
  disabled,
  className,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-label": ariaLabel,
}: {
  /** ISO date ("YYYY-MM-DD"), or "" / null for none. */
  value: string | null | undefined;
  onValueChange: (value: string) => void;
  placeholder?: string;
  /** Range of the year dropdown. Defaults to 100 years back to 10 ahead. */
  fromYear?: number;
  toYear?: number;
  /** Show a button that clears the date (for optional filters). */
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-label"?: string;
}) {
  const control = useFieldControl({ id, "aria-describedby": describedBy, "aria-invalid": invalid });
  const [open, setOpen] = useState(false);
  const selected = toDate(value);
  const thisYear = new Date().getFullYear();

  return (
    <div className={cn("relative w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={ariaLabel}
            disabled={disabled}
            {...control}
            className={cn(
              controlClass,
              "flex h-11 items-center gap-2 text-left",
              clearable && selected && "pr-11",
              !selected && "text-subtle",
            )}
          >
            <CalendarIcon aria-hidden className="size-5 shrink-0 text-muted" />
            <span className="min-w-0 flex-1 truncate">
              {selected ? format(selected, "d MMMM yyyy") : placeholder}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            selected={selected}
            defaultMonth={selected}
            startMonth={new Date(fromYear ?? thisYear - 100, 0)}
            endMonth={new Date(toYear ?? thisYear + 10, 11)}
            onSelect={(date) => {
              onValueChange(date ? format(date, "yyyy-MM-dd") : "");
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {clearable && selected && !disabled && (
        <button
          type="button"
          aria-label="Clear date"
          onClick={() => onValueChange("")}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-sm text-muted hover:text-ink"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

export { DatePicker };
