import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ai/articles/ArticleCard";
import { JsonLd } from "@/components/ai/articles/JsonLd";
import { articlePath, FEATURED_TAG, listGuides, postCountry } from "@/lib/blog";
import { SITE_NAME, absoluteUrl } from "@/lib/seo";

const TITLE = "Visa guides for Nigerians: Canada, UK, Germany and US";
const DESCRIPTION =
  "Step-by-step guides to every route to Canada, the UK, Germany and the US: Express Entry, study and work permits, Skilled Worker, Blue Card, Ausbildung and more.";

export const metadata: Metadata = {
  title: `${TITLE} · Nasuru AI`,
  description: DESCRIPTION,
  alternates: { canonical: "/ai/articles" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "/ai/articles",
    siteName: SITE_NAME,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/** Refreshed from the blog every few minutes; no deploy needed for an edit. */
export const revalidate = 300;

const COUNTRIES = [
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
] as const;

export default async function ArticlesPage() {
  const guides = await listGuides();
  const featured = guides.filter((post) => post.tags.some((tag) => tag.slug === FEATURED_TAG));
  return (
    <main id="main" className="bg-canvas">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE,
          description: DESCRIPTION,
          url: absoluteUrl("/ai/articles"),
          mainEntity: {
            "@type": "ItemList",
            itemListElement: guides.map((post, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: absoluteUrl(articlePath(post.slug)),
              name: post.title,
            })),
          },
        }}
      />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <header className="max-w-3xl">
          <p className="text-overline font-semibold text-accent uppercase">Route guides</p>
          <h1 className="mt-3 text-display-xl text-balance">{TITLE}</h1>
          <p className="mt-5 text-body-l leading-relaxed text-muted">
            Exactly what each route takes, step by step, written for people applying from Nigeria.
            Every fee and rule links to the official government page it comes from.
          </p>
          <nav aria-label="Guides by country" className="mt-6 flex flex-wrap gap-2">
            {COUNTRIES.map((country) => (
              <Link
                key={country.code}
                href={`#${country.code.toLowerCase()}`}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-body-s font-semibold text-ink transition hover:border-line-strong"
              >
                {country.name} guides
              </Link>
            ))}
          </nav>
        </header>

        {guides.length === 0 && (
          <p className="mt-14 text-body-l text-muted">
            The guides are being updated. Please check back in a few minutes.
          </p>
        )}

        {featured.length > 0 && (
          <section aria-labelledby="featured" className="mt-14">
            <h2 id="featured" className="text-h2">
              Featured guides
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {featured.map((post, index) => (
                <li key={post.slug}>
                  <ArticleCard post={post} priority={index === 0} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {COUNTRIES.map((country) => {
          const list = guides.filter((post) => postCountry(post) === country.code);
          if (list.length === 0) return null;
          return (
            <section
              key={country.code}
              id={country.code.toLowerCase()}
              aria-labelledby={`${country.code}-heading`}
              className="mt-16 scroll-mt-24"
            >
              <h2 id={`${country.code}-heading`} className="text-h2">
                {country.name}
              </h2>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((post) => (
                  <li key={post.slug}>
                    <ArticleCard post={post} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
