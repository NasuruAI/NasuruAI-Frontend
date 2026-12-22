"use client";

/**
 * My application (plan §8): the agency's own staff-reviewed submission and
 * document checklist for the paid service — moved under the AI shell's own
 * nav. Distinct from Track's self-serve board: a candidate does not add or
 * move these cards themselves, staff review every document. Same backend
 * (`/api/applications/*`, `/api/checklist-items/*`, `/api/schools/`) the old
 * `/dashboard` and `/applications/*` pages already used.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiErrorFrom } from "@/lib/api";
import type { Application, Checklist } from "@/types";
import type { components } from "./schema";
import { ai, unwrap } from "./client";

type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] };

export type School = {
  id: string;
  name: string;
  country_name: string | null;
  city: string;
  attributes: {
    applyboard?: {
      logo_url?: string;
      province?: string;
    };
  };
  programmes: {
    id: string;
    name: string;
    level: string;
    duration_months: number | null;
    tuition_amount: string | null;
    tuition_currency: string;
    intakes: string[];
    attributes: {
      applyboard?: {
        program_level_label?: string;
        min_length?: number | null;
        max_length?: number | null;
        application_fee?: number | null;
        program_intakes?: { startDate?: string }[];
        tags?: string[];
        success_score?: { label?: string };
        application_enabled?: boolean;
      };
    };
  }[];
};

const applicationsKey = ["ai", "my-applications"] as const;
const applicationKey = (id: string) => ["ai", "my-application", id] as const;
const checklistKey = (id: string) => ["ai", "my-application", id, "checklist"] as const;

export function useMyApplications() {
  return useQuery({
    queryKey: applicationsKey,
    queryFn: async () =>
      (await unwrap(ai.GET("/api/applications/"))) as unknown as Paginated<Application>,
  });
}

export function useMyApplication(id: string) {
  return useQuery({
    queryKey: applicationKey(id),
    queryFn: async () =>
      (await unwrap(
        ai.GET("/api/applications/{id}/", { params: { path: { id } } }),
      )) as unknown as Application,
    enabled: Boolean(id),
    retry: false,
  });
}

/**
 * A fresh application has no checklist until its requirement set is snapshotted
 * — for catalogue schools without a published set, a counsellor generates it
 * (the generate endpoint is staff-only). The backend answers that expected
 * state with a 404, which is *not* an error: we resolve it to `null` (so no
 * scary global toast fires) and poll until the checklist lands, so it appears
 * on its own the moment the counsellor prepares it.
 */
export function useMyChecklist(applicationId: string) {
  return useQuery({
    queryKey: checklistKey(applicationId),
    queryFn: async (): Promise<Checklist | null> => {
      const { data, error, response } = await ai.GET("/api/applications/{id}/checklist/", {
        params: { path: { id: applicationId } },
      });
      if (response.status === 404) return null;
      if (!response.ok) throw apiErrorFrom(response.status, error);
      return data as unknown as Checklist;
    },
    enabled: Boolean(applicationId),
    // While it is still being prepared, re-check every 20s so a student who
    // leaves the page open sees it the moment staff generate it.
    refetchInterval: (query) => (query.state.data ? false : 20_000),
  });
}

/** The candidate's live application for one programme, if any — so a
 * programme page offers "View application" instead of a second one. */
export function useMyApplicationFor(programmeId: string) {
  return useQuery({
    queryKey: [...applicationsKey, "programme", programmeId] as const,
    queryFn: async () => {
      const page = (await unwrap(
        ai.GET("/api/applications/", {
          params: { query: { programme: programmeId } as never },
        }),
      )) as unknown as Paginated<Application>;
      return (page.results ?? []).find((application) => !CLOSED.has(application.status)) ?? null;
    },
    enabled: Boolean(programmeId),
  });
}

/** Statuses after which an application is over (``Application.CLOSED_STATUSES``). */
const CLOSED = new Set(["rejected", "visa_refused", "enrolled", "withdrawn"]);

export function useSchools(search: string, page: number) {
  return useQuery({
    queryKey: ["ai", "schools", search, page] as const,
    queryFn: async () =>
      (await unwrap(
        ai.GET("/api/schools/", {
          params: { query: { search, page, page_size: 25 } as never },
        }),
      )) as unknown as Paginated<School>,
    staleTime: 10 * 60 * 1000,
  });
}

export function useCreateMyApplication() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { school: string; programme?: string; intake: string }) =>
      unwrap(ai.POST("/api/applications/", { body })).then(
        (result) => result as unknown as Application,
      ),
    onSuccess: () => void client.invalidateQueries({ queryKey: applicationsKey }),
  });
}

/** Multipart, so no JSON content type — the backend reads `file` and an
 * optional `title`, not documented in the generated schema's request type. */
export function useUploadChecklistDocument(applicationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, file, title }: { itemId: string; file: File; title?: string }) => {
      const form = new FormData();
      form.append("file", file);
      if (title) form.append("title", title);
      return unwrap(
        ai.POST("/api/checklist-items/{id}/upload/", {
          params: { path: { id: itemId } },
          body: form as never,
          bodySerializer: (body) => body as unknown as BodyInit,
        }),
      );
    },
    onSuccess: () => void client.invalidateQueries({ queryKey: checklistKey(applicationId) }),
  });
}

/** Save answers to an item's questions, or mark a task done; it then goes for review. */
export function useAnswerChecklistItem(applicationId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      itemId,
      data,
      note,
    }: {
      itemId: string;
      data?: Record<string, string | number | boolean>;
      note?: string;
    }) =>
      unwrap(
        ai.POST("/api/checklist-items/{id}/answer/", {
          params: { path: { id: itemId } },
          body: { data, note } as never,
        }),
      ),
    onSuccess: () => void client.invalidateQueries({ queryKey: checklistKey(applicationId) }),
  });
}

export type ItemSources = components["schemas"]["ItemSources"];
export type SourceDocument = components["schemas"]["SourceDocument"];

const sourcesKey = (itemId: string) => ["my-application", "sources", itemId] as const;

/**
 * Documents the student already has that could meet a requirement (from
 * onboarding, written by Nasuru, or sent with another application), and what
 * Nasuru can write for it. Polls while a document is still being written.
 */
export function useItemSources(itemId: string, enabled = true) {
  return useQuery({
    queryKey: sourcesKey(itemId),
    queryFn: () =>
      unwrap(
        ai.GET("/api/checklist-items/{id}/sources/", { params: { path: { id: itemId } } }),
      ) as Promise<ItemSources>,
    enabled: enabled && Boolean(itemId),
    refetchInterval: (query) =>
      query.state.data?.documents?.some((doc) => doc.status === "queued") ? 3000 : false,
  });
}

/** Use a document the student already has for a requirement; it goes for review. */
export function useAttachSource(applicationId: string, itemId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { origin: SourceDocument["origin"]; id: string }) =>
      unwrap(
        ai.POST("/api/checklist-items/{id}/attach/", {
          params: { path: { id: itemId } },
          body,
        }),
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: checklistKey(applicationId) });
      void client.invalidateQueries({ queryKey: sourcesKey(itemId) });
    },
  });
}

/** Have Nasuru write a requirement's document (a CV, a statement of purpose). */
export function useBuildForItem(itemId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      unwrap(
        ai.POST("/api/checklist-items/{id}/build/", { params: { path: { id: itemId } } }),
      ) as Promise<SourceDocument>,
    onSuccess: () => void client.invalidateQueries({ queryKey: sourcesKey(itemId) }),
  });
}
