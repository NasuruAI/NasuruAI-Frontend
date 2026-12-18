"use client";

/**
 * Arrival checklist (web.md §11.5 "Arrival", web-build F12): registration,
 * bank, SIM, insurance by city, a first-90-days timeline, housing-scam
 * warnings called out on their own.
 */

import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { MapPin, TriangleAlert } from "lucide-react";
import { useState } from "react";
import {
  type ArrivalCategory,
  type ArrivalItem,
  useArrival,
  useSetArrivalDone,
} from "@/lib/ai/guidance";
import { DatePicker } from "@/components/shadcn/ui/date-picker";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { useDestination } from "@/lib/ai/shell";
import { PageHeader } from "../PageHeader";
import { COUNTRY_NAMES } from "../Flag";
import { daysBetween, formatDate, relativeDays } from "../evidence/format";
import { SourceLine } from "../evidence/Source";

const CATEGORY_LABEL: Record<ArrivalCategory, string> = {
  registration: "Registration",
  immigration: "Immigration status",
  bank: "Banking",
  health: "Health insurance and GP",
  tax: "Tax and social security",
  housing: "Housing",
  other: "Other",
};

const COUNTRIES = ["DE", "GB", "CA", "IE", "NL", "CH", "US"];

function Item({
  item,
  onToggle,
  loading,
}: {
  item: ArrivalItem;
  onToggle: (done: boolean) => void;
  loading: boolean;
}) {
  return (
    <li
      className={
        item.scam_warning
          ? "rounded-r-md border border-warning-line bg-warning-bg p-4"
          : "rounded-r-md border border-line p-4"
      }
    >
      <Field
        orientation="horizontal"
        className="min-h-11 items-start py-2.5"
        data-disabled={loading}
      >
        <Checkbox
          checked={Boolean(item.done_at)}
          onCheckedChange={(checked) => onToggle(checked === true)}
          disabled={loading}
        />
        <FieldContent>
          <FieldLabel className="text-body font-normal">{item.title}</FieldLabel>
          <FieldDescription>{item.detail}</FieldDescription>
        </FieldContent>
      </Field>
      {item.scam_warning && (
        <p className="mt-2 flex items-center gap-1.5 text-body-s font-semibold text-warning">
          <TriangleAlert aria-hidden className="size-4" /> Known scam pattern: read this carefully.
        </p>
      )}
      {item.due_by && (
        <p className="mt-1 text-body-s text-muted">
          Due {formatDate(item.due_by)} ({relativeDays(daysBetween(item.due_by))})
        </p>
      )}
      <SourceLine
        className="mt-2"
        source={{ name: "Official page", url: item.source_url, stale: item.stale }}
      />
    </li>
  );
}

export function ArrivalView() {
  const destination = useDestination();
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [arrivedOn, setArrivedOn] = useState("");
  const active = country || destination.data?.active?.country || "";
  const items = useArrival(active, city, arrivedOn);
  const setDone = useSetArrivalDone(active, city, arrivedOn);

  const grouped = new Map<ArrivalCategory, ArrivalItem[]>();
  for (const item of items.data ?? []) {
    grouped.set(item.category, [...(grouped.get(item.category) ?? []), item]);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Arrival"
        title="Your first weeks"
        lead="Registration, banking, health insurance and the scams to watch for, by city."
      />

      <div className="mt-6 grid max-w-xl gap-4 sm:grid-cols-3">
        <Field>
          <FieldLabel>Country</FieldLabel>
          <NativeSelect value={active} onChange={(event) => setCountry(event.target.value)}>
            <NativeSelectOption value="" disabled>
              Choose a country
            </NativeSelectOption>
            {COUNTRIES.map((code) => ({ value: code, label: COUNTRY_NAMES[code] ?? code })).map(
              (option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ),
            )}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel>
            City<span className="font-normal text-muted"> (optional)</span>
          </FieldLabel>
          <Input value={city} onChange={(event) => setCity(event.target.value)} />
        </Field>
        <Field>
          <FieldLabel>
            Arrival date<span className="font-normal text-muted"> (optional)</span>
          </FieldLabel>
          <DatePicker
            value={arrivedOn}
            onValueChange={setArrivedOn}
            clearable
            fromYear={new Date().getFullYear() - 2}
            toYear={new Date().getFullYear() + 3}
          />
        </Field>
      </div>

      <div className="mt-6">
        {!active ? null : items.isPending ? (
          <Skeleton className="h-40" />
        ) : !items.data?.length ? (
          <Empty>
            <EmptyMedia>
              <MapPin aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Nothing on record yet</EmptyTitle>
            <EmptyDescription>
              Our researchers haven&apos;t written this city&apos;s arrival checklist yet.
            </EmptyDescription>
          </Empty>
        ) : (
          <div className="space-y-6">
            {[...grouped.entries()].map(([category, categoryItems]) => (
              <section key={category}>
                <h2 className="text-h4 text-ink">{CATEGORY_LABEL[category]}</h2>
                <ul className="mt-3 space-y-3">
                  {categoryItems.map((item) => (
                    <Item
                      key={item.id}
                      item={item}
                      loading={setDone.isPending}
                      onToggle={(done) => setDone.mutate({ itemId: item.id, done })}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
