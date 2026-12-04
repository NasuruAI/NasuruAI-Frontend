"use client";

/**
 * A one-time, dismissible pop-up on the /ai landing page highlighting the
 * scholarships an admin has marked *featured* (web.md §10.3). It draws from the
 * public `study/scholarships/featured/` endpoint, so it shows to visitors who
 * aren't signed in too. Shown at most once per browser session.
 */

import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { scholarshipValueText, useFeaturedScholarships } from "@/lib/ai/study";
import { ScholarshipCard } from "../evidence/cards";

const SEEN_KEY = "nasuru:featured-scholarships-seen";

export function FeaturedScholarshipPopup() {
  const { data } = useFeaturedScholarships();
  const scholarships = (data ?? []).slice(0, 3);

  // Read "already seen this session" once, on the client only. On the server
  // (and the first hydration render) this is treated as seen, which matches the
  // closed initial state — and data hasn't loaded yet either, so there's no
  // hydration mismatch.
  const [alreadySeen] = useState(() => {
    if (typeof window === "undefined") return true;
    return sessionStorage.getItem(SEEN_KEY) === "1";
  });
  const [dismissed, setDismissed] = useState(false);

  const open = !alreadySeen && !dismissed && scholarships.length > 0;

  // Remember it was shown so it won't reappear this session. This effect only
  // writes to storage — it never calls setState — so re-renders stay clean.
  useEffect(() => {
    if (open) sessionStorage.setItem(SEEN_KEY, "1");
  }, [open]);

  if (scholarships.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && setDismissed(true)}>
      <DialogContent className="flex max-h-[90vh] w-[95vw] max-w-lg flex-col gap-4 p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star aria-hidden className="size-5 text-brand-gold-deep" /> Scholarships open now
          </DialogTitle>
          <DialogDescription>
            Funding you could hold while you study. Check your eligibility in a minute.
          </DialogDescription>
        </DialogHeader>

        <ul className="min-h-0 flex-1 space-y-3 overflow-auto" aria-label="Featured scholarships">
          {scholarships.map((scholarship) => (
            <li key={scholarship.id}>
              <ScholarshipCard
                name={scholarship.name}
                sponsor={scholarship.provider}
                value={scholarshipValueText(scholarship)}
                awards={scholarship.awards_count ?? undefined}
                deadline={scholarship.deadline ?? undefined}
                returnHome={Boolean(scholarship.return_home_required)}
                href={`/ai/study/scholarships/${scholarship.id}`}
              />
            </li>
          ))}
        </ul>

        <Link
          href="/ai/study/scholarships"
          onClick={() => setDismissed(true)}
          className="inline-flex items-center gap-1.5 self-start text-body-s font-semibold text-accent hover:underline"
        >
          See all scholarships
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </DialogContent>
    </Dialog>
  );
}
