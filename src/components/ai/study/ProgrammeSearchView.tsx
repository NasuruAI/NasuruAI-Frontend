"use client";

import { Badge } from "@/components/shadcn/ui/badge";
import { Alert, AlertAction, AlertTitle, ErrorToast } from "@/components/shadcn/ui/alert";
import { Button, buttonVariants } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Award, GraduationCap, SlidersHorizontal, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { Switch } from "@/components/shadcn/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/ui/tabs";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { ApiError } from "@/lib/api";
import { useCreateMyApplication, useMyApplications } from "@/lib/ai/my-application";
import { useMe } from "@/lib/ai/shell";
import {
  ADMISSIBLE_PILL,
  DEFAULT_STUDY_FILTERS,
  filterChips,
  INTAKE_WITHIN_OPTIONS,
  STUDY_LEVEL_LABEL,
  STUDY_LEVELS,
  type StudyFilters,
  type StudySort,
  useMyGrade,
  useProgrammes,
} from "@/lib/ai/study";
import { COUNTRY_NAMES } from "../Flag";
import { ProgrammeCard } from "../evidence/cards";
import { ProgrammeCatalogue } from "@/components/marketing/ProgrammeCatalogue";
import { ApplyBoardCatalogueCard } from "../my-application/ApplyBoardCatalogueCard";
import { ApplicationsList } from "../my-application/MyApplicationsView";
import { toast } from "sonner";

const SORTS: { value: StudySort; label: string }[] = [
  { value: "cost_after_scholarships", label: "Lowest cost after scholarships" },
  { value: "cost", label: "Lowest cost" },
  { value: "deadline", label: "Soonest deadline" },
  { value: "name", label: "Name" },
];

const INTAKE_OPTIONS = [
  { value: "", label: "Any time" },
  ...INTAKE_WITHIN_OPTIONS.map((days) => ({ value: String(days), label: `Within ${days} days` })),
];

/** How your degree result converts, shown once above the results (principle A4). */
function GradeBanner() {
  const grade = useMyGrade();
  const converted = grade.data?.converted;
  if (!converted) return null;
  return (
    <div className="mb-4 rounded-r-md border border-info-line bg-info-bg p-4 text-body-s text-info">
      <p className="font-semibold">
        Your {converted.as_written || "degree"} converts to{" "}
        {converted.uk_class_label ?? converted.uk_class ?? "an equivalent grade"}
        {converted.german_grade && ` · German grade ${converted.german_grade}`}.
      </p>
      {converted.indicative && <p className="mt-1">{converted.working}</p>}
    </div>
  );
}

/** /ai/study (web.md §10.1): programmes you can get into, by total cost. */
/** The same grid as the public programmes page (ProgrammeCatalogue). */
const RESULTS_GRID = "grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3";

type StudyView = "foryou" | "all" | "applications";

export function ProgrammeSearchView() {
  const me = useMe();
  const router = useRouter();
  const create = useCreateMyApplication();
  const panelId = useId();
  const [view, setView] = useState<StudyView>("foryou");
  const applications = useMyApplications();
  const applicationCount = applications.data?.count ?? applications.data?.results?.length;
  const [draft, setDraft] = useState("");
  const [filters, setFilters] = useState<StudyFilters>(DEFAULT_STUDY_FILTERS);
  const [moreOpen, setMoreOpen] = useState(false);
  const [page, setPage] = useState(1);
  const programmes = useProgrammes(filters, page);

  const country = me.data?.destination
    ? (COUNTRY_NAMES[me.data.destination] ?? me.data.destination)
    : "";
  const chips = filterChips(filters);

  function update(changes: Partial<StudyFilters>) {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(1);
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    update({ q: draft });
  }

  function createApplication(schoolId: string, programmeId: string, intake: string) {
    create.mutate(
      { school: schoolId, programme: programmeId || undefined, intake },
      {
        onSuccess: (application) => router.push(`/ai/my-application/${application.id}`),
        onError: (err) =>
          toast.error(
            err instanceof ApiError
              ? (Object.values(err.fieldErrors)[0]?.[0] ?? err.message)
              : "We couldn't start this application. Try again.",
          ),
      },
    );
  }

  const data = programmes.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.count / data.page_size)) : 1;
  const photo = me.data?.destination ? COUNTRY_PHOTO[me.data.destination] : undefined;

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
        <div className="relative flex flex-col gap-4 p-6 text-ink-inverse sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div className="max-w-xl">
            <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
              Study
            </p>
            <h1 className="mt-2 font-display text-display-l text-balance">
              {country
                ? `Programmes you can get into in ${country}`
                : "Programmes you can get into"}
            </h1>
            <p className="mt-2 text-body text-ink-inverse/80">
              Ranked by total cost after scholarships, not by who pays us.
            </p>
          </div>
          <Link
            href="/ai/study/scholarships"
            className={buttonVariants({ variant: "gold", size: "sm", className: "shrink-0" })}
          >
            <Award aria-hidden className="size-4" />
            Scholarships
          </Link>
        </div>
      </section>

      <Tabs value={view} onValueChange={(value) => setView(value as StudyView)}>
        <TabsList aria-label="Programme view" className="mb-5 h-10 max-w-full overflow-x-auto">
          <TabsTrigger value="foryou" className="px-4">
            For you
          </TabsTrigger>
          <TabsTrigger value="all" className="px-4">
            All programmes
          </TabsTrigger>
          <TabsTrigger value="applications" className="gap-1.5 px-4">
            My applications
            {applicationCount ? (
              <span className="rounded-full bg-accent-soft px-1.5 text-caption font-semibold text-accent tabular-nums">
                {applicationCount}
              </span>
            ) : null}
          </TabsTrigger>
        </TabsList>
        <TabsContent value={view}>
          {view === "applications" ? (
            <ApplicationsList
              empty={
                <>
                  Find a programme under{" "}
                  <button
                    type="button"
                    onClick={() => setView("foryou")}
                    className="font-semibold text-accent underline underline-offset-3"
                  >
                    For you
                  </button>{" "}
                  and press Apply. Each application you start shows up here with its checklist.
                </>
              }
            />
          ) : view === "foryou" ? (
            <>
              <GradeBanner />

              <form
                role="search"
                onSubmit={submitSearch}
                className="space-y-3 rounded-r-md border border-line bg-surface p-4 shadow-e1"
              >
                <Field>
                  <FieldLabel className="sr-only">Search programmes</FieldLabel>
                  <Input
                    type="search"
                    placeholder="Search programme or subject"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                </Field>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Field className="w-48">
                    <FieldLabel>Level</FieldLabel>
                    <NativeSelect
                      value={filters.level}
                      onChange={(event) =>
                        update({ level: event.target.value as StudyFilters["level"] })
                      }
                    >
                      {[
                        { value: "", label: "Any level" },
                        ...STUDY_LEVELS.map((level) => ({
                          value: level,
                          label: STUDY_LEVEL_LABEL[level],
                        })),
                      ].map((option) => (
                        <NativeSelectOption key={option.value} value={option.value}>
                          {option.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field className="w-56">
                    <FieldLabel>Sort</FieldLabel>
                    <NativeSelect
                      value={filters.sort}
                      onChange={(event) => update({ sort: event.target.value as StudySort })}
                    >
                      {SORTS.map((option) => (
                        <NativeSelectOption key={option.value} value={option.value}>
                          {option.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                    <FieldLabel className="text-body font-normal">
                      {"Include programmes you're not admissible for"}
                    </FieldLabel>
                    <Switch
                      checked={filters.includeNotAdmissible}
                      onCheckedChange={(includeNotAdmissible) => update({ includeNotAdmissible })}
                    />
                  </Field>
                </div>

                {moreOpen && (
                  <div
                    id={panelId}
                    className="grid gap-x-6 gap-y-3 border-t border-line pt-3 sm:grid-cols-2"
                  >
                    <Field>
                      <FieldLabel>Subject</FieldLabel>
                      <Input
                        value={filters.subject}
                        onChange={(event) => update({ subject: event.target.value })}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>City</FieldLabel>
                      <Input
                        value={filters.city}
                        onChange={(event) => update({ city: event.target.value })}
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Language of instruction</FieldLabel>
                      <Input
                        value={filters.language}
                        onChange={(event) => update({ language: event.target.value })}
                      />
                      <FieldDescription>e.g. en, de</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel>Total cost under (₦)</FieldLabel>
                      <Input
                        type="number"
                        min={0}
                        value={filters.tuitionMax ?? ""}
                        onChange={(event) =>
                          update({
                            tuitionMax: event.target.value ? Number(event.target.value) : null,
                          })
                        }
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Next intake deadline</FieldLabel>
                      <NativeSelect
                        value={filters.intakeWithin ? String(filters.intakeWithin) : ""}
                        onChange={(event) =>
                          update({
                            intakeWithin: event.target.value ? Number(event.target.value) : null,
                          })
                        }
                      >
                        {INTAKE_OPTIONS.map((option) => (
                          <NativeSelectOption key={option.value} value={option.value}>
                            {option.label}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    </Field>
                    <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                      <FieldLabel className="text-body font-normal">
                        Leads to post-study work
                      </FieldLabel>
                      <Switch
                        checked={filters.postStudyWork}
                        onCheckedChange={(postStudyWork) => update({ postStudyWork })}
                      />
                    </Field>
                    <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                      <FieldLabel className="text-body font-normal">
                        A scholarship you could hold
                      </FieldLabel>
                      <Switch
                        checked={filters.hasScholarships}
                        onCheckedChange={(hasScholarships) => update({ hasScholarships })}
                      />
                    </Field>
                  </div>
                )}

                <Button
                  type="button"
                  variant="tertiary"
                  size="sm"
                  aria-expanded={moreOpen}
                  aria-controls={moreOpen ? panelId : undefined}
                  onClick={() => setMoreOpen(!moreOpen)}
                >
                  <SlidersHorizontal aria-hidden className="size-4" />
                  {moreOpen ? "Fewer filters" : "More filters"}
                  {chips.length > 0 && ` (${chips.length})`}
                </Button>
              </form>

              {chips.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <h2 className="sr-only">Filters applied</h2>
                  {chips.map((chip) => (
                    <Badge
                      key={chip.key}
                      variant="outline"
                      className="h-9 gap-1.5 pr-0 pl-3 text-body-s"
                    >
                      {chip.label}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${chip.label}`}
                        onClick={() => update(chip.clear)}
                      >
                        <X aria-hidden />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}

              <p role="status" className="mt-4 mb-3 text-body-s text-muted">
                {data && (
                  <>
                    <span className="font-semibold text-ink tabular-nums">
                      {data.count.toLocaleString("en-GB")}
                    </span>{" "}
                    programme{data.count === 1 ? "" : "s"}
                    {!filters.includeNotAdmissible && data.not_shown.not_admissible > 0 && (
                      <> · {data.not_shown.not_admissible} hidden (not admissible)</>
                    )}
                  </>
                )}
              </p>

              {programmes.isPending ? (
                <div
                  className={RESULTS_GRID}
                  role="status"
                  aria-busy="true"
                  aria-label="Loading programmes"
                >
                  {Array.from({ length: 6 }, (_, index) => (
                    <Skeleton key={index} className="h-64 w-full" />
                  ))}
                </div>
              ) : programmes.isError ? (
                <>
                  <ErrorToast title="We couldn't load programmes." />
                  <Alert variant="danger">
                    <AlertTitle>{"We couldn't load programmes."}</AlertTitle>
                    <AlertAction>
                      <Button size="sm" variant="outline" onClick={() => void programmes.refetch()}>
                        Try again
                      </Button>
                    </AlertAction>
                  </Alert>
                </>
              ) : !data?.results.length ? (
                <Empty>
                  <EmptyMedia>
                    <GraduationCap />
                  </EmptyMedia>
                  <EmptyTitle>No programmes match</EmptyTitle>
                  <EmptyDescription>
                    Try a different level, or include programmes you&apos;re not admissible for yet.
                  </EmptyDescription>
                </Empty>
              ) : (
                <>
                  <h2 className="sr-only">Results</h2>
                  <ol className={RESULTS_GRID} aria-label="Programmes">
                    {data.results.map((programme) => (
                      <li key={programme.id} className="h-full">
                        <ProgrammeCard
                          name={programme.name}
                          institution={programme.institution.name}
                          city={programme.institution.city}
                          totalNaira={Number(programme.cost.after_scholarships_ngn)}
                          admissible={ADMISSIBLE_PILL[programme.admissibility]}
                          deadline={programme.next_intake?.deadline ?? undefined}
                          postStudyWork={programme.flags.post_study_work ?? false}
                          recommended={programme.recommended}
                          trainingPay={programme.training_pay || undefined}
                          germanLevel={programme.german_level || undefined}
                          href={`/ai/study/${programme.id}`}
                        />
                      </li>
                    ))}
                  </ol>
                  {totalPages > 1 && (
                    <nav
                      aria-label="Pages"
                      className="mt-6 flex items-center justify-between gap-3"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                      >
                        Previous
                      </Button>
                      <span className="text-body-s text-muted tabular-nums">
                        Page {page} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => setPage(page + 1)}
                      >
                        Next
                      </Button>
                    </nav>
                  )}
                </>
              )}
            </>
          ) : (
            <section aria-label="All study programmes">
              <h2 className="font-display text-2xl text-ink">All programmes</h2>
              <p className="mt-2 mb-5 max-w-3xl text-body text-muted">
                Browse the full school and programme catalogue, including options not yet assessed
                for your profile.
              </p>
              <ProgrammeCatalogue
                basePath="/ai/study"
                resultsTitle="Browse all programmes"
                renderCard={(programme) => (
                  <ApplyBoardCatalogueCard
                    programme={programme}
                    creating={create.isPending}
                    onCreate={createApplication}
                  />
                )}
              />
            </section>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
