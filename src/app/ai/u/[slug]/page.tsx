import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicProfilePage } from "@/components/ai/profile/PublicProfilePage";
import { fetchPublicProfile } from "@/lib/ai/public-profile";
import { SITE_NAME } from "@/lib/seo";

/**
 * /ai/u/[slug]: a candidate's shareable profile. It's a person's details, so
 * search engines are asked not to list it; the link still previews properly
 * where it's shared (WhatsApp, LinkedIn, email).
 */
export async function generateMetadata(props: PageProps<"/ai/u/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const profile = await fetchPublicProfile(slug).catch(() => null);
  if (!profile) return { title: `Profile not found · ${SITE_NAME}`, robots: { index: false } };
  const title = profile.headline ? `${profile.name} · ${profile.headline}` : profile.name;
  const description =
    profile.about.slice(0, 200) || `${profile.name}'s experience, education and skills.`;
  return {
    title: `${title} · ${SITE_NAME}`,
    description,
    robots: { index: false, follow: false },
    openGraph: { type: "profile", title, description, siteName: SITE_NAME },
    twitter: { card: "summary", title, description },
  };
}

export default async function SharedProfilePage(props: PageProps<"/ai/u/[slug]">) {
  const { slug } = await props.params;
  const profile = await fetchPublicProfile(slug);
  if (!profile) notFound();
  return <PublicProfilePage profile={profile} />;
}
