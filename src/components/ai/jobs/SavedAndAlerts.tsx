"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Badge } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { ArrowLeft, Bell, Bookmark, Search } from "lucide-react";
import Link from "next/link";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { Switch } from "@/components/shadcn/ui/switch";
import { useAnnouncer } from "@/components/ai/Announcer";
import {
  filterChips,
  filtersFromSearch,
  type JobSearch,
  useAlertHistory,
  useAlertSettings,
  useDeleteSearch,
  useJobSearches,
  useSavedJobs,
  useSaveJob,
  useUpdateAlerts,
  useUpdateSearch,
  useWorkRoutes,
} from "@/lib/ai/jobs";
import { useMe } from "@/lib/ai/shell";
import { JobCard } from "../evidence/cards";
import { formatDate } from "../evidence/format";
import { SalaryText, SourceCredit } from "./parts";

function Back() {
  return (
    <Link
      href="/ai/jobs"
      className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
    >
      <ArrowLeft aria-hidden className="size-4" /> Jobs
    </Link>
  );
}

/** /ai/jobs/saved: kept even after a job closes, marked so. */
export function SavedJobsView() {
  const saved = useSavedJobs();
  const save = useSaveJob();
  return (
    <>
      <Back />
      <h1 className="mb-6 font-display text-h1 text-ink">Saved jobs</h1>
      {saved.isPending ? (
        <Skeleton className="h-44 w-full" />
      ) : saved.isError ? (
        <ErrorToast title="We couldn't load your saved jobs." />
      ) : !saved.data.length ? (
        <Empty>
          <EmptyMedia>
            <Bookmark />
          </EmptyMedia>
          <EmptyTitle>Nothing saved yet</EmptyTitle>
          <EmptyDescription>
            Save a job from the list (or press s) and it waits for you here.
          </EmptyDescription>
        </Empty>
      ) : (
        <>
          <h2 className="sr-only">Your saved jobs</h2>
          <ul className="space-y-3">
            {saved.data.map((job) => (
              <li key={job.id}>
                {!job.available && (
                  <Badge variant="warning" className="mb-2">
                    {job.closed ? "Closed" : "No longer listed"}
                  </Badge>
                )}
                <JobCard
                  title={job.title}
                  employer={job.employer}
                  location={job.location_text}
                  salaryLine={<SalaryText job={job} />}
                  trust={job.trust_score ?? 0}
                  postedAt={job.posted_at ?? undefined}
                  saved
                  href={`/ai/jobs/${job.id}`}
                  credit={<SourceCredit job={job} />}
                  onSave={() =>
                    save.mutate(
                      { id: job.id, saved: false },
                      { onSuccess: () => void saved.refetch() },
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

const MIN_FIT = [50, 60, 70, 80, 90].map((value) => ({
  value: String(value),
  label: `${value} or more`,
}));
const MAX_JOBS = [1, 3, 5, 10, 20].map((value) => ({
  value: String(value),
  label: `${value} job${value === 1 ? "" : "s"}`,
}));

/** Saved searches: each one an alert rule when its alerts are on (web.md §7.1). */
function SavedSearches({ enabled }: { enabled: boolean }) {
  const me = useMe();
  const searches = useJobSearches();
  const routes = useWorkRoutes(me.data?.destination);
  const update = useUpdateSearch();
  const remove = useDeleteSearch();
  const { announce } = useAnnouncer();
  const routeNames = Object.fromEntries(
    (routes.data ?? []).map((route) => [route.code, route.name]),
  );
  const list = searches.data ?? [];
  const alerting = list.filter((search) => search.alerts).length;

  function summary(search: JobSearch): string {
    const chips = filterChips(filtersFromSearch(search), routeNames);
    return chips.length
      ? chips.map((chip) => chip.label).join(" · ")
      : "Every verified job in your destination";
  }

  return (
    <section aria-labelledby="saved-searches" className="mt-8 max-w-xl">
      <h2 id="saved-searches" className="text-h3 text-ink">
        Saved searches
      </h2>
      <p className="mt-1 mb-3 text-body-s text-muted">
        {!enabled
          ? "Alerts are off, so saved searches send nothing until you turn them on."
          : alerting
            ? `The digest follows ${alerting === 1 ? "this search" : `these ${alerting} searches`}: jobs that match none of them aren't sent.`
            : "No search is alerting, so the digest covers every new job that fits you well."}
      </p>
      {searches.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : searches.isError ? (
        <ErrorToast title="We couldn't load your saved searches." />
      ) : !list.length ? (
        <Empty>
          <EmptyMedia>
            <Search />
          </EmptyMedia>
          <EmptyTitle>No saved searches</EmptyTitle>
          <EmptyDescription>
            On the jobs page, set your filters and choose Save this search.
          </EmptyDescription>
        </Empty>
      ) : (
        <ul className="divide-y divide-line rounded-r-md border border-line">
          {list.map((search) => (
            <li key={search.id} className="space-y-2 px-4 py-3">
              <div>
                <p className="font-semibold text-ink">{search.name}</p>
                <p className="text-body-s text-muted">{summary(search)}</p>
              </div>
              <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                <FieldLabel className="text-body font-normal">
                  <span className="sr-only">{search.name}: </span>Alerts
                </FieldLabel>
                <Switch
                  checked={Boolean(search.alerts)}
                  onCheckedChange={(alerts) => update.mutate({ id: search.id, alerts })}
                />
              </Field>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/ai/jobs?search=${search.id}`}
                  className="text-body-s font-semibold text-accent underline underline-offset-3"
                >
                  Show jobs<span className="sr-only"> for {search.name}</span>
                </Link>
                <Button
                  size="sm"
                  variant="tertiary"
                  loading={remove.isPending && remove.variables === search.id}
                  onClick={() =>
                    remove.mutate(search.id, {
                      onSuccess: () => announce(`Deleted the search ${search.name}`),
                    })
                  }
                >
                  Delete<span className="sr-only"> {search.name}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {(update.isError || remove.isError) && <ErrorToast title="That didn't save. Try again." />}
    </section>
  );
}

/** /ai/jobs/alerts: new matches, at most one digest a day, never the same job twice (US-204). */
export function JobAlertsView() {
  const settings = useAlertSettings();
  const update = useUpdateAlerts();
  const history = useAlertHistory();
  const data = settings.data;

  return (
    <>
      <Back />
      <h1 className="font-display text-h1 text-ink">Job alerts</h1>
      <p className="mt-2 mb-6 max-w-[65ch] text-body-l text-muted">
        When new verified jobs fit you well, we send one digest a day at most, and never the same
        job twice.
      </p>
      {settings.isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : settings.isError || !data ? (
        <ErrorToast title="We couldn't load your alert settings." />
      ) : (
        <section
          aria-labelledby="alert-settings"
          className="max-w-xl space-y-5 rounded-r-md border border-line bg-surface p-5"
        >
          <h2 id="alert-settings" className="sr-only">
            Settings
          </h2>
          <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
            <FieldLabel className="text-body font-normal">Send me job alerts</FieldLabel>
            <Switch
              checked={Boolean(data.enabled)}
              onCheckedChange={(enabled) => update.mutate({ enabled })}
            />
          </Field>
          <Field>
            <FieldLabel>Only jobs with a fit of</FieldLabel>
            <NativeSelect
              value={String(data.min_fit ?? 70)}
              disabled={!data.enabled}
              onChange={(event) => update.mutate({ min_fit: Number(event.target.value) })}
            >
              {MIN_FIT.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel>At most, per digest</FieldLabel>
            <NativeSelect
              value={String(data.max_jobs ?? 5)}
              disabled={!data.enabled}
              onChange={(event) => update.mutate({ max_jobs: Number(event.target.value) })}
            >
              {MAX_JOBS.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <p className="text-body-s text-muted">
            Choose WhatsApp, push or email in{" "}
            <Link
              href="/ai/settings/notifications"
              className="text-accent underline underline-offset-3"
            >
              notification settings
            </Link>
            .{data.last_digest_on && ` Last digest: ${formatDate(data.last_digest_on)}.`}
          </p>
          <p role="status" className="min-h-5 text-body-s text-muted">
            {update.isPending ? "Saving…" : update.isError ? "" : update.isSuccess ? "Saved" : ""}
          </p>
          {update.isError && <ErrorToast title="That didn't save. Try again." />}
        </section>
      )}

      <SavedSearches enabled={Boolean(data?.enabled)} />

      <section aria-labelledby="alert-history" className="mt-8 max-w-xl">
        <h2 id="alert-history" className="mb-3 text-h3 text-ink">
          Sent to you
        </h2>
        {history.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : !history.data?.length ? (
          <Empty>
            <EmptyMedia>
              <Bell />
            </EmptyMedia>
            <EmptyTitle>No alerts yet</EmptyTitle>
            <EmptyDescription>
              Your first digest arrives when a new job fits you well.
            </EmptyDescription>
          </Empty>
        ) : (
          <ul className="divide-y divide-line rounded-r-md border border-line">
            {history.data.map((sent) => (
              <li
                key={`${sent.job}-${sent.digest_on}`}
                className="flex items-baseline gap-3 px-4 py-3"
              >
                <span className="min-w-0 flex-1">
                  <Link
                    href={`/ai/jobs/${sent.job}`}
                    className="font-semibold text-ink hover:underline hover:underline-offset-3"
                  >
                    {sent.title}
                  </Link>
                  <span className="block text-body-s text-muted">{sent.employer}</span>
                </span>
                <span className="text-body-s text-muted tabular-nums">
                  {sent.fit_score} fit · {formatDate(sent.digest_on)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
