"use client";

import { Toggle } from "@/components/shadcn/ui/toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/ui/alert";
import { Badge, type BadgeVariant } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  ClipboardList,
  Clock,
  Download,
  FileText,
  Loader2,
  MoreVertical,
  UploadCloud,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { useAnnouncer } from "@/components/ui/Announcer";
import { ApiError } from "@/lib/api";
import {
  useMyApplication,
  useMyChecklist,
  useUploadChecklistDocument,
} from "@/lib/ai/my-application";
import type { ChecklistItem, ChecklistItemStatus } from "@/types";
import { cx } from "../cx";

const STATUS_TONE: Record<ChecklistItemStatus, BadgeVariant> = {
  verified: "success",
  pending_review: "info",
  uploaded: "info",
  in_progress: "warning",
  rejected: "danger",
  waived: "neutral",
  not_applicable: "neutral",
  not_started: "neutral",
};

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

/** The four review states the checklist is grouped and filtered by, modelled on
 * the application portal's Pending / In review / Approved / Rejected buckets. */
type BucketKey = "attention" | "todo" | "review" | "done";

function bucketOf(status: ChecklistItemStatus): BucketKey {
  if (status === "rejected") return "attention";
  if (status === "uploaded" || status === "pending_review") return "review";
  if (status === "verified" || status === "waived" || status === "not_applicable") return "done";
  return "todo";
}

const BUCKETS: {
  key: BucketKey;
  label: string;
  tone: BadgeVariant;
  icon: typeof FileText;
  header: string;
}[] = [
  {
    key: "attention",
    label: "Needs attention",
    tone: "danger",
    icon: CircleAlert,
    header: "border-danger-line bg-danger-bg text-danger",
  },
  {
    key: "todo",
    label: "To do",
    tone: "warning",
    icon: CircleDashed,
    header: "border-warning-line bg-warning-bg text-warning",
  },
  {
    key: "review",
    label: "In review",
    tone: "info",
    icon: Clock,
    header: "border-info-line bg-info-bg text-info",
  },
  {
    key: "done",
    label: "Verified",
    tone: "success",
    icon: CircleCheck,
    header: "border-success-line bg-success-bg text-success",
  },
];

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

function ChecklistRow({ item, applicationId }: { item: ChecklistItem; applicationId: string }) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const isTask = item.evidence_type === "task";
  const canUpload = !isTask && item.status !== "verified" && item.status !== "waived";
  const download = item.document?.current?.download_url ?? null;
  const actionLabel = item.status === "rejected" || item.document ? "Replace" : "Upload";

  return (
    <li className="flex flex-wrap items-start gap-3 p-4 sm:flex-nowrap sm:items-center">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sunken text-muted"
      >
        <FileText className="size-4.5" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-ink">{item.label}</h3>
          {!item.is_required && <span className="text-caption text-subtle">optional</span>}
          {item.priority === "high" && item.status !== "verified" && (
            <Badge variant="danger">priority</Badge>
          )}
        </div>
        {item.help_text && <p className="mt-0.5 text-body-s text-muted">{item.help_text}</p>}
        {item.due_date && (
          <p className="mt-0.5 text-caption text-subtle">
            Due {new Date(item.due_date).toLocaleDateString()}
          </p>
        )}
        {item.status === "rejected" && item.rejection_reason && (
          <div className="mt-2">
            <Alert variant="warning">
              <AlertTitle>Needs another look</AlertTitle>
              <AlertDescription>{item.rejection_reason}</AlertDescription>
            </Alert>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Badge variant={STATUS_TONE[item.status] ?? "neutral"}>{statusLabel(item)}</Badge>
        {canUpload && (
          <Button size="sm" variant="outline" onClick={() => setUploadOpen(true)}>
            {actionLabel}
          </Button>
        )}
        {download && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Actions for ${item.label}`}
                className="flex size-9 items-center justify-center rounded-r-sm text-muted hover:bg-sunken"
              >
                <MoreVertical aria-hidden className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <a href={download} target="_blank" rel="noopener noreferrer">
                  <Download aria-hidden className="text-muted" /> View upload
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {canUpload && (
        <UploadDialog
          item={item}
          applicationId={applicationId}
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
        />
      )}
    </li>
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

/** One collapsible status group — header with count, rows inside. */
function BucketSection({
  bucket,
  items,
  applicationId,
}: {
  bucket: (typeof BUCKETS)[number];
  items: ChecklistItem[];
  applicationId: string;
}) {
  const Icon = bucket.icon;
  return (
    <details open className="overflow-hidden rounded-r-lg border border-line bg-surface shadow-e1">
      <summary
        className={cx(
          "flex cursor-pointer list-none items-center gap-2 border-b px-4 py-3 font-semibold",
          "[&::-webkit-details-marker]:hidden",
          bucket.header,
        )}
      >
        <Icon aria-hidden className="size-4.5" />
        <span>{bucket.label}</span>
        <span className="tabular-nums opacity-80">({items.length})</span>
      </summary>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <ChecklistRow key={item.id} item={item} applicationId={applicationId} />
        ))}
      </ul>
    </details>
  );
}

/** /ai/my-application/[id]: one school's status and its staff-reviewed checklist. */
export function ApplicationDetailView({ id }: { id: string }) {
  const application = useMyApplication(id);
  const checklist = useMyChecklist(id);
  const [filter, setFilter] = useState<BucketKey | "all">("all");

  const counts = useMemo(() => {
    const base: Record<BucketKey, number> = { attention: 0, todo: 0, review: 0, done: 0 };
    for (const item of checklist.data?.items ?? []) base[bucketOf(item.status)] += 1;
    return base;
  }, [checklist.data]);

  const sections = useMemo(() => {
    const byBucket = new Map<BucketKey, ChecklistItem[]>();
    for (const item of checklist.data?.items ?? []) {
      const key = bucketOf(item.status);
      byBucket.set(key, [...(byBucket.get(key) ?? []), item]);
    }
    return BUCKETS.map((bucket) => ({ bucket, items: byBucket.get(bucket.key) ?? [] })).filter(
      (section) => section.items.length > 0 && (filter === "all" || filter === section.bucket.key),
    );
  }, [checklist.data, filter]);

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
  const outstanding = list ? list.required_count - list.verified_count : 0;

  return (
    <>
      <Link
        href="/ai/my-application"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> My application
      </Link>

      <header className="mb-6">
        <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
          {data.school_name}
        </p>
        <h1 className="mt-1 font-display text-h1 text-balance text-ink">
          {data.programme_name ?? data.school_name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-s text-muted">
          {data.intake && <span>{data.intake}</span>}
          <span aria-hidden>·</span>
          <Badge variant="info">{data.status_display}</Badge>
        </div>
      </header>

      {!list ? (
        <ChecklistPreparing schoolName={data.school_name} />
      ) : (
        <div className="space-y-6">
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

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter requirements">
            <Toggle
              variant="chip"
              pressed={filter === "all"}
              onPressedChange={() => setFilter("all")}
            >
              All ({list.items.length})
            </Toggle>
            {BUCKETS.map(
              (bucket) =>
                counts[bucket.key] > 0 && (
                  <Toggle
                    key={bucket.key}
                    variant="chip"
                    pressed={filter === bucket.key}
                    onPressedChange={() => setFilter(bucket.key)}
                  >
                    {bucket.label} ({counts[bucket.key]})
                  </Toggle>
                ),
            )}
          </div>

          {sections.length === 0 ? (
            <Empty>
              <EmptyMedia>
                <CircleCheck />
              </EmptyMedia>
              <EmptyTitle>Nothing here</EmptyTitle>
              <EmptyDescription>No requirements match this filter.</EmptyDescription>
            </Empty>
          ) : (
            <div className="space-y-4">
              {sections.map(({ bucket, items }) => (
                <BucketSection key={bucket.key} bucket={bucket} items={items} applicationId={id} />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
