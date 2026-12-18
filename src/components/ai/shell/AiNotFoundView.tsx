/**
 * The route-level 404 (web.md §14): one sentence and one action, never a dead
 * end. Used by both the public and signed-in `/ai` trees.
 */

import Link from "next/link";
import { Button } from "@/components/shadcn/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/shadcn/ui/empty";
import { Compass } from "lucide-react";

export function AiNotFoundView() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-16 md:px-8">
      <h1 className="sr-only">Page not found</h1>
      <Empty>
        <EmptyMedia>
          <Compass aria-hidden />
        </EmptyMedia>
        <EmptyTitle>We could not find that page</EmptyTitle>
        <EmptyDescription>
          The link may be old, or the page may have moved. Your plan and applications are still
          where you left them.
        </EmptyDescription>
        <EmptyContent>
          <Button asChild variant="outline">
            <Link href="/ai">Go to the start page</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
