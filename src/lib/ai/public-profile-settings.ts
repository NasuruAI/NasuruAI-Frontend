"use client";

/** The candidate's own controls for their shareable profile. */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ai, unwrap } from "./client";
import type { ProfileSection, PublicProfileSettings } from "./public-profile";

const KEY = ["ai", "public-profile"] as const;
const PATH = "/api/ai/v1/me/public-profile/" as const;

export function usePublicProfileSettings() {
  return useQuery({
    queryKey: KEY,
    queryFn: () => unwrap(ai.GET(PATH)) as unknown as Promise<PublicProfileSettings>,
  });
}

export type PublicProfileChanges = Partial<{
  enabled: boolean;
  headline: string;
  about: string;
  show_email: boolean;
  show_phone: boolean;
  sections: ProfileSection[];
}>;

export function useUpdatePublicProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: PublicProfileChanges) =>
      unwrap(
        ai.PATCH(PATH, { body: changes as never }),
      ) as unknown as Promise<PublicProfileSettings>,
    onSuccess: (data) => client.setQueryData(KEY, data),
  });
}

/** Replace the link, so copies of the old one stop working. */
export function useNewProfileLink() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      unwrap(ai.POST(`${PATH}new-link/`)) as unknown as Promise<PublicProfileSettings>,
    onSuccess: (data) => client.setQueryData(KEY, data),
  });
}
