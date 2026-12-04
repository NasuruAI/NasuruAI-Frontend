"use client";

/**
 * One ApplyBoard programme card with a "start an application" action, mapped
 * from a {@link PublicProgramme}. Shared by `/ai/my-application/new` and the
 * `/ai/study` "All programmes" tab so the two browse-and-apply surfaces stay
 * identical (DRY).
 */

import { type PublicProgramme } from "@/lib/public-programmes";
import { ApplyBoardProgrammeCard } from "../evidence";

function intakesFor(programme: PublicProgramme): string[] {
  const fromApplyboard = (programme.applyboard.program_intakes ?? [])
    .map((intake) => intake.startDate)
    .filter((value): value is string => Boolean(value));
  return [...new Set(fromApplyboard.length ? fromApplyboard : programme.intakes)];
}

function successChanceOf(programme: PublicProgramme): string | undefined {
  const score = programme.applyboard.success_score;
  if (typeof score === "string") return score;
  return score?.label ?? undefined;
}

export function ApplyBoardCatalogueCard({
  programme,
  creating,
  onCreate,
}: {
  programme: PublicProgramme;
  creating: boolean;
  /** (schoolId, programmeId, intake) — start an application for this programme. */
  onCreate: (schoolId: string, programmeId: string, intake: string) => void;
}) {
  const { school, applyboard } = programme;
  return (
    <ApplyBoardProgrammeCard
      schoolName={school.name}
      schoolLogo={school.logo_url || undefined}
      country={school.country_code ?? school.country_name ?? ""}
      province={school.province || undefined}
      city={school.city || undefined}
      name={programme.name}
      level={applyboard.program_level_label ?? programme.level}
      tuition={programme.tuition_amount === null ? null : Number(programme.tuition_amount)}
      currency={programme.tuition_currency}
      applicationFee={
        applyboard.application_fee === null || applyboard.application_fee === undefined
          ? null
          : Number(applyboard.application_fee)
      }
      minLength={applyboard.min_length ?? programme.duration_months}
      maxLength={applyboard.max_length ?? programme.duration_months}
      successChance={successChanceOf(programme)}
      tags={applyboard.tags}
      intakes={intakesFor(programme)}
      instantSubmission={applyboard.application_enabled ?? undefined}
      creating={creating}
      onCreate={(intake) => onCreate(school.id, programme.id, intake)}
    />
  );
}
