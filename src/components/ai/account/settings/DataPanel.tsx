"use client";

/**
 * Settings → Your data (web.md §12): export everything Nasuru AI holds, or
 * erase it. Erasure is irreversible, so it asks for a password and the
 * exact phrase before it does anything.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Download, ShieldAlert } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import { formatBytes } from "@/components/shadcn/ui/file-upload";
import { Field, FieldLabel } from "@/components/shadcn/ui/field";
import { Input } from "@/components/shadcn/ui/input";
import { PasswordInput } from "@/components/shadcn/ui/password-input";
import { ApiError } from "@/lib/api";
import {
  downloadExport,
  useDataExports,
  useRequestErasure,
  useRequestExport,
} from "@/lib/ai/account";
import { formatDate } from "../../evidence/format";

const STATUS_LABEL: Record<string, string> = {
  pending: "Preparing…",
  ready: "Ready",
  failed: "Failed",
};

function ErasureDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const erase = useRequestErasure();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function submit() {
    setError(null);
    erase.mutate(
      { password, confirm },
      {
        onSuccess: () => setDone(true),
        onError: (err) =>
          setError(err instanceof ApiError ? err.message : "That didn't work. Try again."),
      },
    );
  }

  if (done) {
    return (
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) onClose();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Your data is being erased</AlertDialogTitle>
            <AlertDialogDescription>
              Your files are now unreadable. Everything is deleted within minutes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                onClose();
              }}
            >
              Done
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Erase your Nasuru AI data</AlertDialogTitle>
          <AlertDialogDescription>
            This can&apos;t be undone. Your profile, documents, applications and everything else
            built from them are deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-3">
          <Field>
            <FieldLabel>Your password</FieldLabel>
            <PasswordInput value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          <Field>
            <FieldLabel>{'Type "DELETE MY DATA" to confirm'}</FieldLabel>
            <Input value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          </Field>
          {error && <ErrorToast title={error} />}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={erase.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={erase.isPending}
            aria-busy={erase.isPending}
            onClick={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            Erase everything
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DataPanel() {
  const exports = useDataExports();
  const requestExport = useRequestExport();
  const [erasing, setErasing] = useState(false);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-h3 text-ink">Export your data</h2>
        <p className="mt-1 text-body-s text-muted">
          Everything Nasuru AI holds about you, as a download. Ready within a few minutes.
        </p>
        <Button
          className="mt-3"
          loading={requestExport.isPending}
          onClick={() => requestExport.mutate()}
        >
          <Download aria-hidden className="size-4" />
          Request an export
        </Button>
        {exports.isPending ? (
          <Skeleton className="mt-4 h-16" />
        ) : exports.data && exports.data.length > 0 ? (
          <ul className="mt-4 divide-y divide-line rounded-r-md border border-line">
            {exports.data.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-ink">
                    {STATUS_LABEL[item.status] ?? item.status}
                  </p>
                  <p className="text-body-s text-muted">
                    {formatDate(item.created_at)}
                    {item.size_bytes !== null && ` · ${formatBytes(item.size_bytes)}`}
                  </p>
                </div>
                {item.status === "ready" && (
                  <Button variant="outline" size="sm" onClick={() => downloadExport(item.id)}>
                    Download
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section>
        <h2 className="text-h3 text-ink">Erase your data</h2>
        <p className="mt-1 text-body-s text-muted">
          Deletes your Nasuru AI profile, documents and everything built from them. This can&apos;t
          be undone.
        </p>
        <Button className="mt-3" variant="destructive" onClick={() => setErasing(true)}>
          <ShieldAlert aria-hidden className="size-4" />
          Erase my data
        </Button>
      </section>

      <ErasureDialog open={erasing} onClose={() => setErasing(false)} />
    </div>
  );
}
