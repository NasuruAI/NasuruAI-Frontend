"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/ui/alert";
import { Badge, type BadgeVariant } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  UploadCloud,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { useAnnouncer } from "@/components/ai/Announcer";
import { ApiError } from "@/lib/api";
import { MD, useMediaQuery } from "@/lib/ai/media";
import {
  useMyApplication,
  useMyChecklist,
  useUploadChecklistDocument,
} from "@/lib/ai/my-application";
import type { Application, ChecklistItem, ChecklistItemStatus } from "@/types";
import { cx } from "../cx";
import { AnswerForm, AnswerSummary, MarkTaskDone } from "./AnswerForm";
import { DocumentSources } from "./DocumentSources";

const STATUS_LABEL: Record<ChecklistItemStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  uploaded: "Uploaded",
  pending_review: "In review",
  verified: "Verified",
  rejected: "Needs attention",
  waived: "Waived",
  not_applicable: "Not applicable",
};

function statusLabel(item: ChecklistItem): string {
  if (item.evidence_type === "task" && item.status === "not_started") return "To do";
  return STATUS_LABEL[item.status] ?? item.status_display;
}

/** Where an item stands, from the candidate's side: what they still owe
 * ("attention" is a rejected upload to replace), what our team is checking, and
 * what's approved. */
type BucketKey = "attention" | "todo" | "review" | "done";

function bucketOf(status: ChecklistItemStatus): BucketKey {
  if (status === "rejected") return "attention";
  if (status === "uploaded" || status === "pending_review") return "review";
  if (status === "verified" || status === "waived" || status === "not_applicable") return "done";
  return "todo";
}

/** The portal's three groups: Pending (yours to do, rejected first), In review, Approved. */
const GROUPS: {
  key: "pending" | "review" | "done";
  label: string;
  buckets: BucketKey[];
  icon: typeof FileText;
  header: string;
}[] = [
  {
    key: "pending",
    label: "Pending",
    buckets: ["attention", "todo"],
    icon: Clock,
    header: "border-warning-line bg-warning-bg text-warning",
  },
  {
    key: "review",
    label: "In review by Nasuru",
    buckets: ["review"],
    icon: CircleDashed,
    header: "border-info-line bg-info-bg text-info",
  },
  {
    key: "done",
    label: "Approved",
    buckets: ["done"],
    icon: CircleCheck,
    header: "border-success-line bg-success-bg text-success",
  },
];

/** Whose move it is, as the chip on an item's details says it. */
const OWNER: Record<BucketKey, { label: string; tone: BadgeVariant }> = {
  attention: { label: "Needs another look", tone: "danger" },
  todo: { label: "To be completed by you", tone: "warning" },
  review: { label: "In review by Nasuru", tone: "info" },
  done: { label: "Approved", tone: "success" },
};

/** Validate a chosen file against the item's rules; returns a message or null. */
function fileProblem(item: ChecklistItem, file: File): string | null {
  const maxBytes = item.max_file_size_mb * 1024 * 1024;
  if (file.size > maxBytes)
    return `This file is too large. The limit is ${item.max_file_size_mb}MB.`;
  const accepted = item.accepted_file_types ?? [];
  if (accepted.length) {
    const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!accepted.includes(extension)) return `Accepted file types: ${accepted.join(", ")}.`;
  }
  return null;
}

/** The upload modal: requirement brief, a drop zone, a staged file, then Submit
 * — mirroring the portal's "Upload Documents" dialog. */
function UploadDialog({
  item,
  applicationId,
  open,
  onClose,
}: {
  item: ChecklistItem;
  applicationId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { announce } = useAnnouncer();
  const upload = useUploadChecklistDocument(applicationId);

  function choose(next: File | undefined) {
    if (!next) return;
    const problem = fileProblem(item, next);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setFile(next);
  }

  function submit() {
    if (!file) return;
    announce(`Uploading ${item.label}`);
    upload.mutate(
      { itemId: item.id, file },
      {
        onSuccess: () => {
          announce(`${item.label} uploaded`);
          setFile(null);
          onClose();
        },
        onError: (err) =>
          setError(
            err instanceof ApiError
              ? (err.fieldErrors.file?.[0] ?? err.message)
              : "That upload didn't go through. Check your connection and try again.",
          ),
      },
    );
  }

  const accept = item.accepted_file_types?.join(",") || undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item.label}</DialogTitle>
          <DialogDescription>
            Upload the file this requirement asks for. Our team checks it before it counts as
            verified.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pb-2">
          {item.help_text && (
            <p className="rounded-r-md border border-line bg-sunken p-3 text-body-s text-muted">
              {item.help_text}
            </p>
          )}

          {item.status === "rejected" && item.rejection_reason && (
            <Alert variant="warning">
              <AlertTitle>Needs another look</AlertTitle>
              <AlertDescription>{item.rejection_reason}</AlertDescription>
            </Alert>
          )}

          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              choose(event.dataTransfer.files?.[0]);
            }}
            className={cx(
              "flex cursor-pointer flex-col items-center gap-2 rounded-r-lg border-2 border-dashed px-6 py-8 text-center transition-colors duration-m-fast ease-m",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
              dragging ? "border-accent bg-accent-soft" : "border-field-line hover:bg-sunken",
            )}
          >
            <UploadCloud aria-hidden className="size-8 text-muted" />
            <span className="font-semibold text-ink">Drag and drop, or choose a file</span>
            <span className="text-caption text-subtle">
              {item.accepted_file_types?.length
                ? `${item.accepted_file_types.join(", ")} · up to ${item.max_file_size_mb}MB`
                : `Up to ${item.max_file_size_mb}MB`}
            </span>
            <input
              type="file"
              accept={accept}
              className="sr-only"
              onChange={(event) => {
                choose(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>

          {file && (
            <div className="flex items-center gap-3 rounded-r-md border border-line bg-surface p-3">
              <FileText aria-hidden className="size-5 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate font-semibold text-ink">{file.name}</span>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-body-s font-semibold text-accent hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          {error && (
            <p role="alert" className="text-body-s text-danger">
              {error}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={upload.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} loading={upload.isPending} disabled={!file}>
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Shown while an application has no checklist yet: a counsellor is snapshotting
 * the exact requirements. The view polls in the background, so this resolves to
 * the real checklist on its own — the copy says so, and the animation signals
 * live, in-progress work rather than a dead end.
 */
function ChecklistPreparing({ schoolName }: { schoolName: string }) {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="overflow-hidden rounded-r-lg border border-line bg-surface shadow-e1"
    >
      <div className="relative flex flex-col items-center gap-4 px-6 py-10 text-center">
        <span
          aria-hidden
          className="relative flex size-16 items-center justify-center rounded-full bg-brand-blue-soft"
        >
          <span className="absolute inset-0 rounded-full border-2 border-brand-blue/30 border-t-brand-blue motion-safe:animate-spin" />
          <ClipboardList className="size-7 text-brand-blue-deep" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="flex items-center justify-center gap-2 font-display text-h4 text-ink">
            <Loader2 aria-hidden className="size-4 text-brand-blue motion-safe:animate-spin" />
            Preparing your checklist
          </h2>
          <p className="text-body-s text-muted">
            A Nasuru counsellor is putting together the exact documents {schoolName} needs. This
            page updates on its own the moment it&apos;s ready — no need to refresh.
          </p>
        </div>
      </div>
      {/* Placeholder rows that hint at the checklist taking shape. */}
      <ul className="divide-y divide-line border-t border-line" aria-hidden>
        {[0, 1, 2].map((row) => (
          <li key={row} className="flex items-center gap-3 p-4">
            <span className="size-5 shrink-0 rounded-full bg-sunken motion-safe:animate-pulse" />
            <span
              className="h-3 rounded-r-sm bg-sunken motion-safe:animate-pulse"
              style={{ width: `${70 - row * 12}%` }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The application's journey, after the portal's stepper: where it is now. */
const STAGES = [
  "Application created",
  "Preparing documents",
  "Review by Nasuru",
  "Submitted to school",
  "School decision",
  "Visa",
  "Arrival",
] as const;

const STAGE_OF_STATUS: Record<string, number> = {
  draft: 1,
  preparing: 1,
  ready_to_submit: 2,
  submitted: 3,
  additional_info: 3,
  offer: 4,
  conditional_offer: 4,
  rejected: 4,
  accepted_offer: 4,
  visa_applied: 5,
  visa_granted: 5,
  visa_refused: 5,
  enrolled: 7,
  withdrawn: 1,
};

function StageStepper({ status }: { status: string }) {
  const current = STAGE_OF_STATUS[status] ?? 1;
  return (
    <section
      aria-label="Application progress"
      className="rounded-r-lg border border-line bg-surface p-4 shadow-e1 sm:p-5"
    >
      {/* Phones: the step you're on, and how far along that is. */}
      <p className="text-body-s text-muted md:hidden">
        Step {Math.min(current + 1, STAGES.length)} of {STAGES.length}:{" "}
        <span className="font-semibold text-ink">
          {STAGES[Math.min(current, STAGES.length - 1)]}
        </span>
      </p>
      <ol className="mt-3 flex gap-1 md:hidden" aria-hidden>
        {STAGES.map((stage, index) => (
          <li
            key={stage}
            className={cx(
              "h-1.5 flex-1 rounded-full",
              index < current ? "bg-success" : index === current ? "bg-accent" : "bg-sunken",
            )}
          />
        ))}
      </ol>
      {/* Tablet and up: every stage, ticked off as it's done. */}
      <ol className="hidden md:flex">
        {STAGES.map((stage, index) => {
          const done = index < current;
          const now = index === current;
          return (
            <li
              key={stage}
              aria-current={now ? "step" : undefined}
              className="relative flex flex-1 flex-col items-center text-center"
            >
              {index > 0 && (
                <span
                  aria-hidden
                  className={cx(
                    "absolute top-3 right-1/2 left-[-50%] h-0.5",
                    index <= current ? "bg-success" : "bg-line",
                  )}
                />
              )}
              <span
                className={cx(
                  "relative flex size-6 items-center justify-center rounded-full border-2 bg-surface",
                  done && "border-success bg-success text-ink-inverse",
                  now && "border-accent",
                  !done && !now && "border-line",
                )}
              >
                {done ? (
                  <Check aria-hidden className="size-3.5" />
                ) : now ? (
                  <span aria-hidden className="size-2 rounded-full bg-accent" />
                ) : null}
              </span>
              <span
                className={cx(
                  "mt-2 px-1 text-caption leading-tight",
                  now ? "font-semibold text-ink" : "text-muted",
                )}
              >
                {stage}
                <span className="sr-only">{done ? " (done)" : now ? " (current)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** One requirement's details: what it is, where it stands, and the next move. */
function RequirementDetail({
  item,
  applicationId,
  inDialog = false,
}: {
  item: ChecklistItem;
  applicationId: string;
  /** Opened over the list on a phone: the title is the dialog's own. */
  inDialog?: boolean;
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const bucket = bucketOf(item.status);
  const owner = OWNER[bucket];
  const takesFile = item.evidence_type === "document" || item.evidence_type === "document_and_form";
  const canUpload = takesFile && item.status !== "verified" && item.status !== "waived";
  const current = item.document?.current ?? null;
  const [editing, setEditing] = useState(false);
  const hasQuestions =
    (item.evidence_type === "form" || item.evidence_type === "document_and_form") &&
    (item.questions?.length ?? 0) > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={owner.tone}>{owner.label}</Badge>
        {!item.is_required && <Badge variant="neutral">Optional</Badge>}
        {item.priority === "high" && bucket !== "done" && <Badge variant="danger">Priority</Badge>}
      </div>
      <div>
        {inDialog ? (
          <DialogTitle className="font-display text-h3 text-ink">{item.label}</DialogTitle>
        ) : (
          <h2 className="font-display text-h3 text-ink">{item.label}</h2>
        )}
        <p className="mt-0.5 text-caption text-subtle">
          {item.category_name}
          {item.due_date && <> · Due {new Date(item.due_date).toLocaleDateString()}</>}
        </p>
      </div>
      {(item.description || item.help_text) && (
        <div className="space-y-2 text-body text-muted">
          {item.description && <p className="whitespace-pre-line">{item.description}</p>}
          {item.help_text && <p className="text-body-s">{item.help_text}</p>}
        </div>
      )}

      {item.status === "rejected" && item.rejection_reason && (
        <Alert variant="warning">
          <AlertTitle>Needs another look</AlertTitle>
          <AlertDescription>{item.rejection_reason}</AlertDescription>
        </Alert>
      )}

      {current && (
        <div className="flex items-center gap-3 rounded-r-md border border-line bg-sunken p-3">
          <FileText aria-hidden className="size-5 shrink-0 text-muted" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink">{current.original_filename}</p>
            <p className="text-caption text-subtle">
              Version {current.version} · uploaded{" "}
              {new Date(current.created_at).toLocaleDateString()}
            </p>
          </div>
          {current.download_url && (
            <a
              href={current.download_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
            >
              View
              <ExternalLink aria-hidden className="size-3.5" />
              <span className="sr-only"> {item.label} (opens in a new tab)</span>
            </a>
          )}
        </div>
      )}

      {bucket === "done" ? (
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-body-s font-semibold text-success">
            <CircleCheck aria-hidden className="size-4" />
            {item.status === "verified"
              ? "Checked and approved. Nothing more to do."
              : item.status_display}
          </p>
          {hasQuestions && item.data && <AnswerSummary item={item} />}
        </div>
      ) : (
        <div className="space-y-3">
          {canUpload && bucket !== "review" && (
            <DocumentSources item={item} applicationId={applicationId} />
          )}
          {canUpload && (
            <Button
              variant={bucket === "review" ? "default" : "outline"}
              onClick={() => setUploadOpen(true)}
            >
              <UploadCloud aria-hidden className="size-4" />
              {item.status === "rejected" || current ? "Replace" : "Upload a file"}
            </Button>
          )}
          {bucket === "review" && (
            <p className="text-body-s text-muted">
              Our team is checking this. We&apos;ll tell you if anything needs changing.
            </p>
          )}
          {hasQuestions &&
            (editing || bucket !== "review" ? (
              <AnswerForm
                item={item}
                applicationId={applicationId}
                onDone={() => setEditing(false)}
              />
            ) : (
              <div className="space-y-2">
                <AnswerSummary item={item} />
                <Button variant="outline" onClick={() => setEditing(true)}>
                  Change answers
                </Button>
              </div>
            ))}
          {!hasQuestions &&
            (item.evidence_type === "form" || item.evidence_type === "document_and_form") && (
              <p className="text-body-s text-muted">
                Your counsellor sends you this questionnaire to fill in.
              </p>
            )}
          {item.evidence_type === "task" &&
            (bucket === "review" ? null : (
              <>
                <p className="text-body-s text-muted">
                  This is a step to do, not a file to upload. Tell us when it&apos;s done and your
                  counsellor will tick it off.
                </p>
                <MarkTaskDone item={item} applicationId={applicationId} />
              </>
            ))}
          {item.evidence_type === "external" && (
            <p className="text-body-s text-muted">
              This is handled outside Nasuru. Your counsellor will guide you through it.
            </p>
          )}
        </div>
      )}

      {canUpload && (
        <UploadDialog
          item={item}
          applicationId={applicationId}
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
        />
      )}
    </div>
  );
}

/** A row in the requirements list; selecting it shows its details. */
function RequirementRow({
  item,
  selected,
  onSelect,
}: {
  item: ChecklistItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const bucket = bucketOf(item.status);
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cx(
          "flex min-h-14 w-full items-center gap-3 rounded-r-md border bg-surface p-3 text-left transition-colors duration-m-fast ease-m",
          "focus-visible:outline-2 focus-visible:outline-focus",
          selected ? "border-accent shadow-e1" : "border-line hover:bg-sunken",
        )}
      >
        <span
          aria-hidden
          className={cx(
            "flex size-8 shrink-0 items-center justify-center rounded-full",
            bucket === "attention" ? "bg-danger-bg text-danger" : "bg-sunken text-muted",
          )}
        >
          {bucket === "attention" ? (
            <CircleAlert className="size-4" />
          ) : (
            <FileText className="size-4" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{item.label}</span>
          <span className="block text-caption text-subtle">
            {bucket === "attention" ? "Needs another look" : statusLabel(item)}
            {!item.is_required && " · optional"}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-4 shrink-0 text-subtle" />
      </button>
    </li>
  );
}

/**
 * The requirements, as the application portal lays them out: a list grouped
 * Pending / In review / Approved, and the chosen item's details. On a tablet or
 * desktop the details sit beside the list; on a phone they open over it.
 */
function RequirementsBoard({
  items,
  applicationId,
}: {
  items: ChecklistItem[];
  applicationId: string;
}) {
  const beside = useMediaQuery(MD);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openOnPhone, setOpenOnPhone] = useState(false);

  const groups = useMemo(
    () =>
      GROUPS.map((group) => ({
        group,
        items: items
          .filter((item) => group.buckets.includes(bucketOf(item.status)))
          .sort(
            (a, b) =>
              group.buckets.indexOf(bucketOf(a.status)) - group.buckets.indexOf(bucketOf(b.status)),
          ),
      })).filter((entry) => entry.items.length > 0),
    [items],
  );
  const ordered = groups.flatMap((entry) => entry.items);
  const selected = ordered.find((item) => item.id === selectedId) ?? ordered[0] ?? null;

  function choose(item: ChecklistItem) {
    setSelectedId(item.id);
    if (!beside) setOpenOnPhone(true);
  }

  return (
    <div className="md:grid md:grid-cols-[minmax(15rem,20rem)_minmax(0,1fr)] md:items-start md:gap-6">
      <div className="space-y-4">
        {groups.map(({ group, items: rows }) => {
          const Icon = group.icon;
          return (
            <details
              key={group.key}
              open
              className="overflow-hidden rounded-r-lg border border-line bg-sunken"
            >
              <summary
                className={cx(
                  "flex cursor-pointer list-none items-center gap-2 border-b px-4 py-3 font-semibold",
                  "[&::-webkit-details-marker]:hidden",
                  group.header,
                )}
              >
                <Icon aria-hidden className="size-4.5" />
                <span>{group.label}</span>
                <span className="tabular-nums opacity-80">({rows.length})</span>
              </summary>
              <ul className="space-y-2 p-2">
                {rows.map((item) => (
                  <RequirementRow
                    key={item.id}
                    item={item}
                    selected={beside && selected?.id === item.id}
                    onSelect={() => choose(item)}
                  />
                ))}
              </ul>
            </details>
          );
        })}
      </div>

      {beside && selected && (
        <section
          aria-label="Requirement details"
          className="sticky top-20 rounded-r-lg border border-line bg-surface p-5 shadow-e1"
        >
          <RequirementDetail key={selected.id} item={selected} applicationId={applicationId} />
        </section>
      )}

      {!beside && selected && (
        <Dialog open={openOnPhone} onOpenChange={setOpenOnPhone}>
          <DialogContent>
            <DialogDescription className="sr-only">Requirement details</DialogDescription>
            <RequirementDetail
              key={selected.id}
              item={selected}
              applicationId={applicationId}
              inDialog
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function SchoolMark({ application }: { application: Application }) {
  if (application.school_logo_url) {
    return (
      // A school's own logo from its host; next/image would need every host listed.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={application.school_logo_url}
        alt=""
        className="size-14 shrink-0 rounded-r-md border border-line bg-white object-contain p-1"
      />
    );
  }
  const initials = application.school_name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className="flex size-14 shrink-0 items-center justify-center rounded-r-md bg-brand-blue-soft font-display text-h4 text-brand-blue-deep"
    >
      {initials || "?"}
    </span>
  );
}

/** /ai/my-application/[id]: one application, laid out like an application portal. */
export function ApplicationDetailView({ id }: { id: string }) {
  const application = useMyApplication(id);
  const checklist = useMyChecklist(id);

  if (application.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading your application" className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (application.isError) {
    return (
      <Empty>
        <EmptyMedia>
          <ArrowLeft />
        </EmptyMedia>
        <EmptyTitle>{"We couldn't find that application"}</EmptyTitle>
        <EmptyDescription>
          <Link href="/ai/my-application" className="text-accent underline underline-offset-3">
            Back to my application
          </Link>
        </EmptyDescription>
      </Empty>
    );
  }

  const data = application.data;
  const list = checklist.data;
  const attention = list?.items.filter((item) => item.status === "rejected").length ?? 0;
  const outstanding = list ? list.required_count - list.verified_count : 0;

  return (
    <>
      <Link
        href="/ai/my-application"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> My application
      </Link>

      <header className="mb-5 flex items-start gap-4">
        <SchoolMark application={data} />
        <div className="min-w-0">
          <p className="text-body-s text-muted">
            {data.school_name}
            {data.school_city && ` · ${data.school_city}`}
          </p>
          <h1 className="mt-0.5 font-display text-h1 text-balance text-ink">
            {data.programme_name ?? data.school_name}
          </h1>
          <dl className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-body-s">
            <div className="flex gap-1.5">
              <dt className="text-muted">App ID:</dt>
              <dd className="font-semibold text-ink tabular-nums">
                {data.id.slice(0, 8).toUpperCase()}
              </dd>
            </div>
            {data.intake && (
              <div className="flex gap-1.5">
                <dt className="text-muted">Intake:</dt>
                <dd className="font-semibold text-ink">{data.intake}</dd>
              </div>
            )}
            <div>
              <dt className="sr-only">Status</dt>
              <dd>
                <Badge variant="info">{data.status_display}</Badge>
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="space-y-5">
        <StageStepper status={data.status} />

        {attention > 0 && (
          <Alert variant="warning">
            <AlertTitle>
              {attention === 1
                ? "A document needs another look"
                : `${attention} documents need another look`}
            </AlertTitle>
            <AlertDescription>
              Open {attention === 1 ? "it" : "each one"} under Pending to see what to fix, then
              upload a new version.
            </AlertDescription>
          </Alert>
        )}

        {!list ? (
          <ChecklistPreparing schoolName={data.school_name} />
        ) : (
          <>
            <section className="rounded-r-lg border border-line bg-surface p-5 shadow-e1">
              <Progress
                value={list.verified_count}
                max={Math.max(list.required_count, 1)}
                label={`${list.verified_count} of ${list.required_count} required documents verified`}
              />
              {list.percent_uploaded > list.percent_complete && (
                <p className="mt-3 text-caption text-subtle">
                  {list.uploaded_count} uploaded · {list.verified_count} verified. The bar counts
                  verified documents only, so it moves once our team has checked each one.
                </p>
              )}
              {outstanding === 0 && list.required_count > 0 && (
                <p className="mt-3 text-body-s font-semibold text-success">
                  Everything required has been verified.
                </p>
              )}
            </section>

            <section aria-labelledby="requirements-heading" className="space-y-3">
              <h2 id="requirements-heading" className="font-display text-h3 text-ink">
                Requirements
              </h2>
              {list.items.length ? (
                <RequirementsBoard items={list.items} applicationId={id} />
              ) : (
                <Empty>
                  <EmptyMedia>
                    <ClipboardList />
                  </EmptyMedia>
                  <EmptyTitle>No requirements yet</EmptyTitle>
                  <EmptyDescription>
                    Your counsellor adds them when they&apos;re confirmed.
                  </EmptyDescription>
                </Empty>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}
