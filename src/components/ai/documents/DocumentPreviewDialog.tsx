"use client";

/**
 * View a vault document in an expanded preview, without leaving the page.
 *
 * The file is fetched as a blob from the same signed-download endpoint the
 * download action uses (`me/documents/{id}/download/`), turned into an object
 * URL and shown inline — a PDF in an <object>, an image in an <img> — with a
 * download fallback for anything a browser can't render. The object URL is
 * revoked when the dialog closes, so nothing leaks.
 */

import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Download, FileWarning } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { ai } from "@/lib/ai/client";

function isPdf(type: string, filename: string): boolean {
  return type === "application/pdf" || filename.toLowerCase().endsWith(".pdf");
}

function isImage(type: string, filename: string): boolean {
  return type.startsWith("image/") || /\.(png|jpe?g|gif|webp|avif)$/i.test(filename);
}

export function DocumentPreviewDialog({
  documentId,
  title,
  filename = "",
  open,
  onOpenChange,
}: {
  documentId: string;
  title: string;
  filename?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Keyed by the document being shown, and only ever set asynchronously (after
  // the fetch) or in cleanup — never synchronously in the effect body — so a
  // re-open always refetches a fresh object URL rather than a revoked one.
  const [loaded, setLoaded] = useState<{
    forId: string;
    url: string | null;
    type: string;
    error: boolean;
  }>({ forId: "", url: null, type: "", error: false });

  useEffect(() => {
    if (!open) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    void (async () => {
      try {
        const { data } = await ai.GET("/api/ai/v1/me/documents/{document_id}/download/", {
          params: { path: { document_id: documentId } },
          parseAs: "blob",
        });
        if (cancelled) return;
        const blob = data as unknown as Blob;
        objectUrl = URL.createObjectURL(blob);
        setLoaded({ forId: documentId, url: objectUrl, type: blob.type, error: false });
      } catch {
        if (!cancelled) setLoaded({ forId: documentId, url: null, type: "", error: true });
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setLoaded({ forId: "", url: null, type: "", error: false });
    };
  }, [open, documentId]);

  const ready = loaded.forId === documentId;
  const url = ready ? loaded.url : null;
  const type = ready ? loaded.type : "";
  const error = ready ? loaded.error : false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[94vh] w-[96vw] max-w-[60rem] flex-col gap-4 p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{filename || "Your uploaded document"}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-auto rounded-r-md border border-line bg-sunken">
          {error ? (
            <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
              <FileWarning aria-hidden className="size-8 text-muted" />
              <p className="text-body-s text-muted">
                We couldn&apos;t show this file here. You can download it instead.
              </p>
            </div>
          ) : !url ? (
            <Skeleton className="h-[70vh] w-full" />
          ) : isImage(type, filename) ? (
            // eslint-disable-next-line @next/next/no-img-element -- object URL, not a remote asset
            <img src={url} alt={title} className="mx-auto max-h-[78vh] w-auto" />
          ) : isPdf(type, filename) ? (
            <object
              data={url}
              type="application/pdf"
              className="h-[78vh] w-full"
              aria-label={title}
            >
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-body-s text-muted">
                  Your browser can&apos;t preview this PDF. Download it to read it.
                </p>
              </div>
            </object>
          ) : (
            <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="text-body-s text-muted">
                This file type can&apos;t be previewed here. Download it to open it.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          {url && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const link = document.createElement("a");
                link.href = url;
                link.download = filename || title;
                link.click();
              }}
            >
              <Download aria-hidden className="size-4" />
              Download
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
