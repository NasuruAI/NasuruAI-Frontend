"use client";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  ArrowLeft,
  CircleCheck,
  ClipboardCopy,
  ExternalLink,
  FileWarning,
  PenLine,
  Send,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAnnouncer } from "@/components/ui/Announcer";
import { ApiError } from "@/lib/api";
import {
  allAnswers,
  isBuilding,
  type Pack,
  packAsText,
  useJobCard,
  useJobDocuments,
  useMarkApplied,
  usePack,
  useRetryPack,
} from "@/lib/ai/packs";
import { TaskProgress, type ProgressStep } from "../evidence/Progress";
import { formatDate } from "../evidence/format";
import { ContextPanel } from "../shell/ContextPanel";
import { PackAnswerRow } from "./PackAnswerRow";
import { SourcePanel } from "./SourcePanel";
import { toast } from "sonner";

const ATS: Record<string, string> = { greenhouse: "Greenhouse", lever: "Lever", ashby: "Ashby" };

const sectionId = (name: string) => `section-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** "Reading the form ✓ → Answering 12 of 19… → Your pack". */
export function buildSteps(pack: Pick<Pack, "status" | "progress">): ProgressStep[] {
  const reading = pack.status === "queued" || pack.status === "reading_form";
  const progress = pack.progress;
  const count =
    progress?.total && progress.done !== undefined
      ? ` (${progress.done} of ${progress.total})`
      : "";
  return [
    { label: "Reading the form", state: reading ? "active" : "done" },
    {
      label: `Answering from your profile${count}`,
      state: reading ? "pending" : pack.status === "answering" ? "active" : "done",
    },
    { label: "Your pack", state: pack.status === "ready" ? "done" : "pending" },
  ];
}

function Summary({ pack }: { pack: Pack }) {
  const counts = pack.counts;
  const ready = (counts.filled ?? 0) + (counts.written ?? 0);
  const built = pack.completed_at ?? pack.created_at;
  const time = new Date(built).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-s text-muted">
      <span className="inline-flex items-center gap-1">
        <CircleCheck aria-hidden className="size-4 text-success" /> {ready} ready
      </span>
      {counts.you_answer > 0 && (
        <span className="inline-flex items-center gap-1">
          <PenLine aria-hidden className="size-4 text-warning" /> {counts.you_answer} you answer
        </span>
      )}
      {counts.upload > 0 && (
        <span className="inline-flex items-center gap-1">
          <Upload aria-hidden className="size-4" /> {counts.upload} file
          {counts.upload === 1 ? "" : "s"}
        </span>
      )}
      {counts.missing > 0 && <span>{counts.missing} not in your profile</span>}
      {pack.form?.ats && <span>{ATS[pack.form.ats] ?? pack.form.ats}</span>}
      {pack.status === "ready" && (
        <span>
          built {formatDate(built)} {time}
        </span>
      )}
    </p>
  );
}

function Failed({ pack }: { pack: Pack }) {
  const router = useRouter();
  const retry = useRetryPack();
  const [error, setError] = useState<string | null>(null);
  if (pack.error_code === "form_unsupported") {
    return (
      <Alert>
        <AlertTitle>This form needs the Nasuru extension</AlertTitle>
        <AlertDescription>{pack.error}</AlertDescription>
        <AlertAction>
          <Button asChild variant="outline" size="sm">
            <Link href="/ai/settings/extension">Set up the extension</Link>
          </Button>
        </AlertAction>
      </Alert>
    );
  }
  if (pack.error_code === "quota_exceeded") {
    return (
      <Alert variant="warning">
        <AlertTitle>{"You've used this month's answer packs"}</AlertTitle>
        <AlertDescription>
          {pack.error} You haven&apos;t been charged for this one.
        </AlertDescription>
        <AlertAction>
          <Link
            href="/ai/billing"
            className="font-semibold text-accent underline underline-offset-3"
          >
            See plans
          </Link>
        </AlertAction>
      </Alert>
    );
  }
  return (
    <>
      <ErrorToast title="We couldn't make this pack">
        {error ?? pack.error ?? "Something went wrong while reading the form."}
      </ErrorToast>
      <Alert variant="danger">
        <AlertTitle>{"We couldn't make this pack"}</AlertTitle>
        <AlertDescription>
          {error ?? pack.error ?? "Something went wrong while reading the form."}
        </AlertDescription>
        <AlertAction>
          <Button
            size="sm"
            variant="outline"
            loading={retry.isPending}
            onClick={() =>
              retry.mutate(pack.job, {
                onSuccess: (next) => router.push(`/ai/packs/${next.id}`),
                onError: (err) =>
                  setError(err instanceof ApiError ? err.message : "That didn't work. Try again."),
              })
            }
          >
            Try again
          </Button>
        </AlertAction>
      </Alert>
    </>
  );
}

/** Copy all as text, and Mark as applied (moves the card, schedules the follow-up). */
function Finish({ pack }: { pack: Pack }) {
  const { announce } = useAnnouncer();
  const card = useJobCard(pack.job);
  const mark = useMarkApplied();
  const [error, setError] = useState<string | null>(null);
  const applied = card.data?.state === "applied" || mark.data?.state === "applied";
  const appliedAt = mark.data?.applied_at ?? card.data?.applied_at;

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(packAsText(pack));
      announce(`Copied ${allAnswers(pack).length} answers as text`);
      toast("Copied all answers as a numbered list");
    } catch {
      announce("Couldn't copy. Try again.", true);
    }
  }

  return (
    <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5">
      <Button variant="outline" onClick={() => void copyAll()}>
        <ClipboardCopy aria-hidden className="size-4" />
        Copy all as text
      </Button>
      {applied ? (
        <p className="inline-flex items-center gap-1.5 text-body font-semibold text-success">
          <CircleCheck aria-hidden className="size-5" />
          Applied{appliedAt ? ` on ${formatDate(appliedAt)}` : ""}
        </p>
      ) : (
        <Button
          loading={mark.isPending}
          onClick={() => {
            setError(null);
            mark.mutate(pack.job, {
              onSuccess: () =>
                toast("Marked as applied. We'll remind you to follow up in 10 working days."),
              onError: (err) =>
                setError(err instanceof ApiError ? err.message : "That didn't save. Try again."),
            });
          }}
        >
          <Send aria-hidden className="size-4" />
          Mark as applied
        </Button>
      )}
      {error && (
        <p role="alert" className="w-full text-body-s text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** /ai/packs/[id] (web.md §8.1). */
export function PackView({ id }: { id: string }) {
  const pack = usePack(id);
  const documents = useJobDocuments(pack.data?.job);
  const [selected, setSelected] = useState<{ answer: string; sentence: number | null } | null>(
    null,
  );

  if (pack.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading the pack" className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }
  if (pack.isError) {
    return (
      <Empty>
        <EmptyMedia>
          <FileWarning />
        </EmptyMedia>
        <EmptyTitle>{"This pack isn't available"}</EmptyTitle>
        <EmptyDescription>
          It may have been removed.{" "}
          <Link href="/ai/packs" className="text-accent underline underline-offset-3">
            Your answer packs
          </Link>
        </EmptyDescription>
      </Empty>
    );
  }

  const data = pack.data;
  const building = isBuilding(data.status);
  const answers = allAnswers(data);
  const chosen = answers.find((answer) => answer.id === selected?.answer) ?? null;

  return (
    <>
      <Link
        href="/ai/packs"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> Answer packs
      </Link>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h1 className="font-display text-h1 text-balance text-ink">
            Answers for {data.employer} · {data.job_title}
          </h1>
          <Summary pack={data} />
        </div>
        {data.form?.apply_url && (
          <a
            href={data.form.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-r-md border border-field-line px-4 text-body font-semibold text-ink hover:bg-sunken"
          >
            Open form
            <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </header>

      {building && (
        <div className="mb-6">
          <TaskProgress title="Preparing your answers" steps={buildSteps(data)} />
        </div>
      )}
      {data.status === "failed" && (
        <div className="mb-6">
          <Failed pack={data} />
        </div>
      )}
      {data.form?.note && (
        <Alert className="mb-6">
          <AlertTitle>Some questions are only on the form itself</AlertTitle>
          <AlertDescription>{data.form.note}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-8">
        {data.sections.map((section) => (
          <section key={section.section} aria-labelledby={sectionId(section.section)}>
            <h2 id={sectionId(section.section)} className="mb-3 text-overline text-muted uppercase">
              {section.section}
            </h2>
            <div className="space-y-3">
              {section.answers.map((answer) => (
                <PackAnswerRow
                  key={answer.id}
                  packId={data.id}
                  jobId={data.job}
                  answer={answer}
                  documents={documents.data ?? []}
                  selected={selected?.answer === answer.id}
                  selectedSentence={selected?.answer === answer.id ? selected.sentence : null}
                  onSelect={(answerId, sentence) => setSelected({ answer: answerId, sentence })}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {data.status === "ready" && <Finish pack={data} />}

      <ContextPanel title="Source" open={chosen !== null} onClose={() => setSelected(null)}>
        <SourcePanel pack={data} answer={chosen} sentence={selected?.sentence ?? null} />
      </ContextPanel>
    </>
  );
}
