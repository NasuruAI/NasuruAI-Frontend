"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { useCreateMyApplication } from "@/lib/ai/my-application";
import { ProgrammeCatalogue } from "@/components/marketing/ProgrammeCatalogue";
import { PageHeader } from "../PageHeader";
import { useToast } from "../Toast";
import { ApplyBoardCatalogueCard } from "./ApplyBoardCatalogueCard";

/** /ai/my-application/new: browse the full programme catalogue (same search and
 * pagination as /ai/programs) and start an application from a programme card. */
export function NewApplicationView() {
  const router = useRouter();
  const create = useCreateMyApplication();
  const toast = useToast();

  function createApplication(schoolId: string, programmeId: string, intake: string) {
    create.mutate(
      { school: schoolId, programme: programmeId || undefined, intake },
      {
        onSuccess: (application) => router.push(`/ai/my-application/${application.id}`),
        onError: (err) =>
          toast({
            message:
              err instanceof ApiError
                ? (Object.values(err.fieldErrors)[0]?.[0] ?? err.message)
                : "We couldn't start this application. Try again.",
          }),
      },
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <Link
        href="/ai/my-application"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> My application
      </Link>
      <PageHeader
        eyebrow="Manage applications"
        title="Choose a programme"
        lead="Compare school programmes, fees, locations, and available intakes. We'll build your checklist when you create an application."
      />

      <ProgrammeCatalogue
        basePath="/ai/my-application/new"
        resultsTitle="Programmes"
        renderCard={(programme) => (
          <ApplyBoardCatalogueCard
            programme={programme}
            creating={create.isPending}
            onCreate={createApplication}
          />
        )}
      />
    </div>
  );
}
