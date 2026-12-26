import { Button } from "@/components/shadcn/ui/button";
import { ArrowRight, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, optimisable } from "@/components/ai/articles/ArticleCard";
import { JsonLd } from "@/components/ai/articles/JsonLd";
import { RichText } from "@/components/ai/articles/RichText";
import { Flag } from "@/components/ai/Flag";
import {
  articlePath,
  formatDate,
  getGuide,
  listGuides,
  type Post,
  type PostSummary,
  plainText,
  postCountry,
  REVALIDATE_SECONDS,
} from "@/lib/blog";
import { SITE_NAME, absoluteUrl } from "@/lib/seo";

/**
 * /ai/articles/[slug]: one guide from the backend blog. Pages are cached and
 * refreshed every few minutes, so an edit in the blog shows up without a
 * deploy; a guide published after the build is rendered on its first visit.
 */
export const revalidate = 300;

export async function generateStaticParams() {
  return (await listGuides()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<"/ai/articles/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getGuide(slug);
  if (!post) return {};
  const url = articlePath(post.slug);
  return {
    title: `${post.seo_title} · Nasuru AI`,
    description: post.seo_description,
    alternates: { canonical: post.canonical_url || url },
    robots: post.noindex ? { index: false } : undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.seo_description,
      url,
      siteName: SITE_NAME,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      section: post.category?.name,
      images: post.hero_image ? [{ url: post.hero_image, alt: post.hero_alt ?? "" }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.seo_description,
    },
  };
}

const CTA = {
  title: "Find out if you qualify for this route",
  text: "Answer a few questions and Nasuru checks you against these rules, then shows what you still need. Free, no card.",
  label: "Check your eligibility free",
  href: "/ai/tools/eligibility",
};

type TocEntry = { level: number; text: string; anchor: string };

function structuredData(post: Post) {
  const url = absoluteUrl(articlePath(post.slug));
  const publisher = {
    "@type": "Organization",
    name: SITE_NAME,
    logo: { "@type": "ImageObject", url: absoluteUrl("/icon.png") },
  };
  const data: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.seo_description,
      image: post.hero_image ? [post.hero_image] : undefined,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      author: {
        "@type": "Organization",
        name: `${SITE_NAME} research team`,
        url: absoluteUrl("/ai/trust"),
      },
      publisher,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
  ];
  if (post.faqs.length > 0) {
    data.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: plainText(faq.answer) },
      })),
    });
  }
  data.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/ai") },
      { "@type": "ListItem", position: 2, name: "Guides", item: absoluteUrl("/ai/articles") },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  });
  return data;
}

export default async function ArticlePage(props: PageProps<"/ai/articles/[slug]">) {
  const { slug } = await props.params;
  const post = await getGuide(slug);
  if (!post) notFound();
  const country = postCountry(post);
  const toc = ((post.toc as TocEntry[] | null) ?? []).filter((entry) => entry.level === 2);
  const related = post.related as unknown as PostSummary[];

  return (
    <main id="main" className="bg-canvas">
      {structuredData(post).map((data) => (
        <JsonLd key={String(data["@type"])} data={data} />
      ))}

      <article className="mx-auto max-w-3xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-body-s text-muted">
            <li>
              <Link href="/ai" className="underline-offset-4 hover:text-ink hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/ai/articles"
                className="underline-offset-4 hover:text-ink hover:underline"
              >
                Guides
              </Link>
            </li>
            {post.category && (
              <>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-ink">
                  {post.category.name}
                </li>
              </>
            )}
          </ol>
        </nav>

        <header className="mt-6">
          {post.category && (
            <p className="flex items-center gap-2 text-body-s font-semibold text-muted">
              {country && <Flag country={country} size={20} />}
              {country ? `${post.category.name} route guide` : post.category.name}
            </p>
          )}
          <h1 className="mt-3 text-display-xl text-balance">{post.title}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-s text-muted">
            <span>
              Updated <time dateTime={post.updated_at}>{formatDate(post.updated_at)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden className="size-4" />
              {post.reading_minutes ?? 1} min read
            </span>
            <span>By the {SITE_NAME} research team</span>
          </p>
        </header>

        {post.hero_image && (
          <figure className="mt-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-sunken">
              <Image
                src={post.hero_image}
                alt={post.hero_alt ?? ""}
                fill
                priority
                unoptimized={!optimisable(post.hero_image)}
                sizes="(min-width: 768px) 720px, 100vw"
                className="object-cover"
              />
            </div>
            {(post.hero_caption || post.hero_credit) && (
              <figcaption className="mt-2 text-caption text-muted">
                {post.hero_caption}
                {post.hero_caption && post.hero_credit && " · "}
                {post.hero_credit}
              </figcaption>
            )}
          </figure>
        )}

        {toc.length > 2 && (
          <nav aria-labelledby="contents" className="mt-10">
            <h2 id="contents" className="text-h4">
              In this guide
            </h2>
            <ol className="mt-3 grid gap-1 text-body-s">
              {toc.map((entry) => (
                <li key={entry.anchor}>
                  <a
                    href={`#${entry.anchor}`}
                    className="inline-flex min-h-8 items-center text-accent underline underline-offset-4"
                  >
                    {entry.text}
                  </a>
                </li>
              ))}
              {post.faqs.length > 0 && (
                <li>
                  <a
                    href="#faq"
                    className="inline-flex min-h-8 items-center text-accent underline underline-offset-4"
                  >
                    Frequently asked questions
                  </a>
                </li>
              )}
            </ol>
          </nav>
        )}

        {/* Rendered and sanitised by the backend (apps/blog/rendering.py). */}
        <div
          className="post-body mt-8 [&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24"
          dangerouslySetInnerHTML={{ __html: post.body_html }}
        />

        {post.faqs.length > 0 && (
          <section aria-labelledby="faq" className="mt-12">
            <h2 id="faq" className="scroll-mt-24 text-h2">
              Frequently asked questions
            </h2>
            <div className="mt-5 divide-y divide-line border-y border-line">
              {post.faqs.map((faq) => (
                <div key={faq.id} className="py-5">
                  <h3 className="text-h4">{faq.question}</h3>
                  <p className="mt-2 leading-relaxed text-ink">
                    <RichText text={faq.answer} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <aside className="mt-14 rounded-3xl bg-ink px-6 py-8 text-ink-inverse sm:px-8">
          <p className="text-h3 text-balance">{CTA.title}</p>
          <p className="mt-2 leading-relaxed text-ink-inverse/80">{CTA.text}</p>
          <Button asChild size="lg" className="mt-5">
            <Link href={CTA.href}>
              {CTA.label}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Button>
        </aside>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className="border-t border-line bg-sunken">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <h2 id="related" className="text-h2">
              Related guides
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <ArticleCard post={item} />
                </li>
              ))}
            </ul>
            <p className="mt-8">
              <Link
                href="/ai/articles"
                className="font-semibold text-accent underline underline-offset-4"
              >
                Browse all visa guides
              </Link>
            </p>
          </div>
        </section>
      )}
    </main>
  );
}

export { REVALIDATE_SECONDS };
