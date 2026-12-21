"use client";

/**
 * Destination switcher (web.md §1.1, US-002/US-003): the flag and country;
 * a popover with "Compare all 7" (free, never a switch) and "Switch
 * destination…", which opens the consequence dialog with the date the next
 * switch is allowed.
 */

import { Alert, AlertDescription, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/shadcn/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/shadcn/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { ApiError } from "@/lib/api";
import { DESTINATIONS, useChooseDestination, useDestination } from "@/lib/ai/shell";

import { COUNTRY_NAMES, Flag } from "../Flag";

import { cx } from "../cx";

export function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function DestinationSwitcher({ compact = false }: { compact?: boolean }) {
  const { data, isLoading } = useDestination();
  const [switching, setSwitching] = useState(false);
  const active = data?.active?.country;

  if (isLoading)
    return <span className="h-9 w-14 animate-pulse rounded-r-md bg-sunken sm:w-32" aria-hidden />;
  if (!active) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/ai/start/destination">
          <span className="sm:hidden">Destination</span>
          <span className="hidden sm:inline">Choose a destination</span>
        </Link>
      </Button>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-r-md px-1.5 text-body font-semibold text-ink hover:bg-sunken sm:gap-2 sm:px-2"
          >
            <Flag country={active} />
            {/* Phones show the flag alone; the name stays for screen readers. */}
            <span className={cx("sr-only", !compact && "sm:not-sr-only")}>
              {COUNTRY_NAMES[active] ?? active}
            </span>
            <span className="sr-only">: change destination</span>
            <ChevronDown aria-hidden className="size-4 text-muted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="text-caption font-normal text-muted">
            Your destination is <strong className="text-ink">{COUNTRY_NAMES[active]}</strong>.
            Everything you see is about it.
          </DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link href="/ai/compare" className="flex-col items-start gap-0 font-semibold">
              Compare all 7
              <span className="text-caption font-normal text-muted">
                Free. Doesn&apos;t switch anything.
              </span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="font-semibold" onSelect={() => setSwitching(true)}>
            Switch destination…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <SwitchDialog
        open={switching}
        onClose={() => setSwitching(false)}
        current={active}
        nextAllowedAt={data?.next_switch_allowed_at ?? null}
        inGrace={data?.in_first_choice_grace ?? false}
      />
    </>
  );
}

export function SwitchDialog({
  open,
  onClose,
  current,
  nextAllowedAt,
  inGrace,
}: {
  open: boolean;
  onClose: () => void;
  current: string;
  nextAllowedAt: string | null;
  inGrace: boolean;
}) {
  const choose = useChooseDestination();
  const [target, setTarget] = useState<string | null>(null);
  const locked = nextAllowedAt !== null && new Date(nextAllowedAt) > new Date();
  const conflict = choose.error instanceof ApiError && choose.error.status === 409;

  function close() {
    setTarget(null);
    choose.reset();
    onClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Switch destination?</DialogTitle>
          <DialogDescription>
            {inGrace
              ? "You chose this destination less than a day ago, so you can change it freely."
              : `Your ${COUNTRY_NAMES[current]} pipeline is archived, read-only. You can switch back after 30 days and restore it.`}
          </DialogDescription>
        </DialogHeader>
        {locked ? (
          <Alert>
            <AlertTitle>{`You can switch again on ${formatDate(nextAllowedAt as string)}`}</AlertTitle>
            <AlertDescription>
              One switch every 30 days keeps your plan and applications consistent. Compare all 7 is
              free in the meantime.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <FieldSet>
              <FieldLegend variant="label">New destination</FieldLegend>
              <RadioGroup value={target ?? ""} onValueChange={setTarget}>
                {DESTINATIONS.filter((code) => code !== current)
                  .map((code) => ({
                    value: code,
                    label: (
                      <span className="inline-flex items-center gap-2">
                        <Flag country={code} />
                        {COUNTRY_NAMES[code]}
                      </span>
                    ),
                  }))
                  .map((option) => (
                    <Field
                      key={option.value}
                      orientation="horizontal"
                      className="min-h-11 items-start py-2.5"
                    >
                      <RadioGroupItem value={option.value} />
                      <FieldLabel className="text-body font-normal">{option.label}</FieldLabel>
                    </Field>
                  ))}
              </RadioGroup>
            </FieldSet>
            {choose.error && (
              <ErrorToast title={conflict ? "Not yet" : "The switch didn't go through"}>
                {choose.error.message}
              </ErrorToast>
            )}
          </>
        )}
        <DialogFooter>
          {locked ? (
            <Button variant="outline" onClick={close}>
              Got it
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={close} disabled={choose.isPending}>
                Cancel
              </Button>
              <Button
                disabled={!target}
                loading={choose.isPending}
                onClick={() => target && choose.mutate(target, { onSuccess: close })}
              >
                {target ? `Switch to ${COUNTRY_NAMES[target]}` : "Switch"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
