"use client";

import { Alert, AlertAction, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Award, Star } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { useMe } from "@/lib/ai/shell";
import {
  scholarshipValueText,
  STUDY_LEVEL_LABEL,
  STUDY_LEVELS,
  useScholarships,
} from "@/lib/ai/study";
import { COUNTRY_NAMES } from "../Flag";
import { ScholarshipCard } from "../evidence/cards";

/** /ai/study/scholarships (web.md §10.3): scholarships you could hold. */
export function ScholarshipsView() {
  const me = useMe();
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState("");
  const activeCountry = country || me.data?.destination || "";
  const scholarships = useScholarships(activeCountry, level);

  function card(scholarship: NonNullable<typeof scholarships.data>[number]) {
    return (
      <ScholarshipCard
        name={scholarship.name}
        sponsor={scholarship.provider}
        value={scholarshipValueText(scholarship)}
        awards={scholarship.awards_count ?? undefined}
        deadline={scholarship.deadline ?? undefined}
        returnHome={Boolean(scholarship.return_home_required)}
        href={`/ai/study/scholarships/${scholarship.id}?country=${activeCountry}&level=${level}`}
      />
    );
  }

  const results = scholarships.data ?? [];
  const featured = results.filter((scholarship) => scholarship.featured);
  const rest = results.filter((scholarship) => !scholarship.featured);
  const photo = activeCountry ? COUNTRY_PHOTO[activeCountry] : undefined;
  const countryName = activeCountry ? (COUNTRY_NAMES[activeCountry] ?? activeCountry) : undefined;

  return (
    <>
      <section className="relative mb-5 overflow-hidden rounded-r-lg shadow-e2">
        {photo && (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 60rem, 100vw"
            className="object-cover"
            priority
          />
        )}
        <div
          aria-hidden
          className={
            photo
              ? "absolute inset-0 bg-gradient-to-br from-ink via-ink/85 to-brand-blue-deep/70"
              : "absolute inset-0 bg-gradient-to-br from-ink to-brand-blue-deep"
          }
        />
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
        />
        <div className="relative p-6 text-ink-inverse sm:p-8">
          <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
            Study
          </p>
          <h1 className="mt-2 font-display text-display-l text-balance">
            {countryName
              ? `Scholarships you could hold in ${countryName}`
              : "Scholarships you could hold"}
          </h1>
          <p className="mt-2 max-w-xl text-body text-ink-inverse/80">
            Only ones open to your nationality and level, with their deadline.
          </p>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap gap-4 rounded-r-md border border-line bg-surface p-4">
        <Field className="w-56">
          <FieldLabel>Destination</FieldLabel>
          <NativeSelect value={country} onChange={(event) => setCountry(event.target.value)}>
            {[
              { value: "", label: "Your destination" },
              ...Object.entries(COUNTRY_NAMES).map(([code, name]) => ({
                value: code,
                label: name,
              })),
            ].map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field className="w-48">
          <FieldLabel>Level</FieldLabel>
          <NativeSelect value={level} onChange={(event) => setLevel(event.target.value)}>
            {[
              { value: "", label: "Any level" },
              ...STUDY_LEVELS.map((value) => ({ value, label: STUDY_LEVEL_LABEL[value] })),
            ].map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      </div>

      {scholarships.isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading scholarships">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : scholarships.isError ? (
        <>
          <ErrorToast title="We couldn't load scholarships." />
          <Alert variant="danger">
            <AlertTitle>{"We couldn't load scholarships."}</AlertTitle>
            <AlertAction>
              <Button size="sm" variant="outline" onClick={() => void scholarships.refetch()}>
                Try again
              </Button>
            </AlertAction>
          </Alert>
        </>
      ) : !results.length ? (
        <Empty>
          <EmptyMedia>
            <Award />
          </EmptyMedia>
          <EmptyTitle>No scholarships match</EmptyTitle>
          <EmptyDescription>Try a different destination or level.</EmptyDescription>
        </Empty>
      ) : (
        <div className="space-y-8">
          {featured.length > 0 && (
            <section aria-labelledby="featured-scholarships-heading">
              <h2
                id="featured-scholarships-heading"
                className="mb-3 flex items-center gap-2 font-display text-h4 text-ink"
              >
                <Star aria-hidden className="size-4.5 text-brand-gold-deep" /> Featured scholarships
              </h2>
              <ol
                className="space-y-3 rounded-r-md border border-brand-gold-line bg-brand-gold-soft/40 p-3"
                aria-label="Featured scholarships"
              >
                {featured.map((scholarship) => (
                  <li key={scholarship.id}>{card(scholarship)}</li>
                ))}
              </ol>
            </section>
          )}

          {rest.length > 0 && (
            <section aria-labelledby="all-scholarships-heading">
              <h2 id="all-scholarships-heading" className="sr-only">
                {featured.length ? "More scholarships" : "Results"}
              </h2>
              <ol className="space-y-3" aria-label="Scholarships">
                {rest.map((scholarship) => (
                  <li key={scholarship.id}>{card(scholarship)}</li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </>
  );
}
