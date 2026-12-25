/**
 * The shareable profile: a portfolio page anyone with the link can open, and
 * a resume when printed. The page itself is rendered on the server (link
 * previews need the name), so its fetch is plain; the settings use the app's
 * client and hooks.
 */

import { API_BASE_URL } from "@/lib/api";

export type ProfileSection =
  "work" | "education" | "certification" | "test_score" | "language" | "skill";

/** In the order a CV lists them. */
export const PROFILE_SECTIONS: { key: ProfileSection; label: string }[] = [
  { key: "work", label: "Work experience" },
  { key: "education", label: "Education" },
  { key: "certification", label: "Certifications" },
  { key: "skill", label: "Skills" },
  { key: "language", label: "Languages" },
  { key: "test_score", label: "Test scores" },
];

type Entry = Record<string, unknown>;

export type PublicProfile = {
  name: string;
  first_name: string;
  headline: string;
  about: string;
  email: string;
  phone: string;
  sections: Partial<Record<ProfileSection, Entry[]>>;
  updated_at: string;
};

export type PublicProfileSettings = {
  enabled: boolean;
  slug: string;
  url: string;
  headline: string;
  suggested_headline: string;
  about: string;
  show_email: boolean;
  show_phone: boolean;
  has_verified_phone: boolean;
  sections: ProfileSection[];
  view_count: number;
  last_viewed_at: string | null;
};

/** The public page's data, or null when it's off or the link has changed. */
export async function fetchPublicProfile(slug: string): Promise<PublicProfile | null> {
  const response = await fetch(`${API_BASE_URL}/api/ai/v1/profiles/${encodeURIComponent(slug)}/`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Profile ${response.status}`);
  return (await response.json()) as PublicProfile;
}
