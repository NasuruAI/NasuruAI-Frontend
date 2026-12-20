import { Button } from "@/components/shadcn/ui/button";
import { AlertTriangle, ArrowRight, Check, Clock, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ai/articles/ArticleCard";
import { JsonLd } from "@/components/ai/articles/JsonLd";
import { RichText } from "@/components/ai/articles/RichText";
import { Flag } from "@/components/ai/Flag";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import {
  ARTICLES,
  articlePath,
  formatDate,
  getArticle,
  readingMinutes,
  relatedArticles,
} from "@/lib/articles";
import { plainText } from "@/lib/articles/text";
import { SITE_NAME, absoluteUrl } from "@/lib/seo";

/** Only the guides we wrote exist; anything else is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata(props: PageProps<"/ai/articles/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const article = getArticle(slug);
  if (!article) return {};
  const url = articlePath(article.slug);
  return {
    title: `${article.title} · Nasuru AI`,
    description: article.description,
    keywords: article.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url,
      siteName: SITE_NAME,
      publishedTime: article.published,
      modifiedTime: article.updated,
      section: article.countryName,
      tags: article.keywords,
      images: [{ url: COUNTRY_PHOTO[article.country], alt: article.countryName }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
    },
  };
}

const DEFAULT_CTA = {
  title: "Find out if you qualify for this route",
  text: "Answer a few questions and Nasuru checks you against these rules, then shows what you still need. Free, no card.",
  label: "Check your eligibility free",
  href: "/ai/tools/eligibility",
};

const SECTION_LINKS = [
  { id: "steps", label: "Step-by-step procedure" },
  { id: "documents", label: "Documents you need" },
  { id: "costs", label: "What it costs" },
  { id: "faq", label: "Frequently asked questions" },
  { id: "sources", label: "Official sources" },
];

function structuredData(slug: string) {
  const article = getArticle(slug)!;
  const url = absoluteUrl(articlePath(article.slug));
  const publisher = {
    "@type": "Organization",
    name: SITE_NAME,
    url: absoluteUrl("/ai"),
    logo: { "@type": "ImageObject", url: absoluteUrl("/icon.png") },
  };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.description,
      image: [COUNTRY_PHOTO[article.country]],
      datePublished: article.published,
      dateModified: article.updated,
      author: {
        "@type": "Organization",
        name: `${SITE_NAME} research team`,
        url: absoluteUrl("/ai/trust"),
      },
      publisher,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      keywords: article.keywords.join(", "),
      citation: article.sources.map((source) => source.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: article.title,
      description: article.description,
      step: article.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: plainText(step.text),
        url: `${url}#step-${index + 1}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: plainText(faq.answer) },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/ai") },
        { "@type": "ListItem", position: 2, name: "Guides", item: absoluteUrl("/ai/articles") },
        { "@type": "ListItem", position: 3, name: article.title, item: url },
      ],
    },
  ];
}

export default async function ArticlePage(props: PageProps<"/ai/articles/[slug]">) {
  const { slug } = await props.params;
  const article = getArticle(slug);
  if (!article) notFound();
  const related = relatedArticles(article);
  const cta = article.cta ?? DEFAULT_CTA;

  return (
    <main id="main" className="bg-canvas">
      {structuredData(article.slug).map((data) => (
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
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {article.countryName}
            </li>
          </ol>
        </nav>

        <header className="mt-6">
          <p className="flex items-center gap-2 text-body-s font-semibold text-muted">
            <Flag country={article.country} size={20} />
            {article.countryName} route guide
          </p>
          <h1 className="mt-3 text-display-xl text-balance">{article.title}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-s text-muted">
            <span>
              Updated <time dateTime={article.updated}>{formatDate(article.updated)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden className="size-4" />
              {readingMinutes(article)} min read
            </span>
            <span>By the {SITE_NAME} research team</span>
          </p>
        </header>

        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-sunken">
          <Image
            src={COUNTRY_PHOTO[article.country]}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 720px, 100vw"
            className="object-cover"
          />
        </div>

        {article.alert && (
          <div
            role="note"
            className="mt-8 flex gap-3 rounded-r-md border border-l-4 border-warning-line bg-warning-bg p-4 text-warning"
          >
            <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">{article.alert.title}</p>
              <p className="mt-1 text-body-s leading-relaxed text-ink">
                <RichText text={article.alert.text} />
              </p>
            </div>
          </div>
        )}

        <div className="post-body mt-8">
          {article.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>
              <RichText text={paragraph} />
            </p>
          ))}
        </div>

        <section
          aria-labelledby="glance"
          className="mt-10 rounded-2xl border border-line bg-surface p-6"
        >
          <h2 id="glance" className="text-h3">
            At a glance
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {article.glance.map((item) => (
              <div key={item.label}>
                <dt className="text-caption font-semibold text-muted uppercase">{item.label}</dt>
                <dd className="mt-1 text-body-s text-ink">
                  <RichText text={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <nav aria-labelledby="contents" className="mt-10">
          <h2 id="contents" className="text-h4">
            In this guide
          </h2>
          <ol className="mt-3 grid gap-1 text-body-s">
            {SECTION_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className="inline-flex min-h-8 items-center text-accent underline underline-offset-4"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section aria-labelledby="steps" className="mt-12">
          <h2 id="steps" className="scroll-mt-24 text-h2">
            Step-by-step procedure
          </h2>
          <ol className="mt-6 space-y-6">
            {article.steps.map((step, index) => (
              <li key={step.title} id={`step-${index + 1}`} className="flex scroll-mt-24 gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-body-s font-semibold text-on-accent"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 pt-1">
                  <h3 className="text-h4">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink">
                    <RichText text={step.text} />
                  </p>
                  {step.points && (
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-body-s leading-relaxed text-ink marker:text-subtle">
                      {step.points.map((point) => (
                        <li key={point}>
                          <RichText text={point} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="documents" className="mt-12">
          <h2 id="documents" className="scroll-mt-24 text-h2">
            Documents you need
          </h2>
          <ul className="mt-5 grid gap-2.5">
            {article.documents.map((doc) => (
              <li key={doc} className="flex gap-3 leading-relaxed">
                <Check
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-success"
                  strokeWidth={2.5}
                />
                <span>
                  <RichText text={doc} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="costs" className="mt-12">
          <h2 id="costs" className="scroll-mt-24 text-h2">
            What it costs
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-body-s">
              <caption className="sr-only">Costs for the {article.title}</caption>
              <thead className="bg-sunken text-ink">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Item
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface">
                {article.costs.map((cost) => (
                  <tr key={cost.item}>
                    <th scope="row" className="px-4 py-3 align-top font-normal text-ink">
                      {cost.item}
                      {cost.note && (
                        <span className="mt-0.5 block text-caption text-muted">
                          <RichText text={cost.note} />
                        </span>
                      )}
                    </th>
                    <td className="px-4 py-3 align-top font-semibold whitespace-nowrap text-ink">
                      {cost.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {article.costNote && (
            <p className="mt-3 text-body-s text-muted">
              <RichText text={article.costNote} />
            </p>
          )}
        </section>

        {article.sections.map((section) => (
          <section key={section.heading} className="post-body mt-4">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>
                <RichText text={paragraph} />
              </p>
            ))}
            {section.points && (
              <ul>
                {section.points.map((point) => (
                  <li key={point}>
                    <RichText text={point} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section aria-labelledby="faq" className="mt-12">
          <h2 id="faq" className="scroll-mt-24 text-h2">
            Frequently asked questions
          </h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {article.faqs.map((faq) => (
              <div key={faq.question} className="py-5">
                <h3 className="text-h4">{faq.question}</h3>
                <p className="mt-2 leading-relaxed text-ink">
                  <RichText text={faq.answer} />
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="sources" className="mt-12">
          <h2 id="sources" className="scroll-mt-24 text-h2">
            Official sources
          </h2>
          <p className="mt-3 text-body-s text-muted">
            Every rule and figure above comes from these official government pages, checked on{" "}
            <time dateTime={article.updated}>{formatDate(article.updated)}</time>. Rules change, so
            confirm the details there before you pay or apply.
          </p>
          <ul className="mt-4 grid gap-2">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  rel="noopener"
                  className="group inline-flex items-start gap-2 text-body-s leading-relaxed"
                >
                  <ExternalLink aria-hidden className="mt-1 size-3.5 shrink-0 text-subtle" />
                  <span>
                    <span className="font-semibold text-accent underline underline-offset-4">
                      {source.name}
                    </span>
                    <span className="text-muted"> ({source.publisher})</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <aside className="mt-14 rounded-3xl bg-ink px-6 py-8 text-ink-inverse sm:px-8">
          <p className="text-h3 text-balance">{cta.title}</p>
          <p className="mt-2 leading-relaxed text-ink-inverse/80">{cta.text}</p>
          <Button asChild size="lg" className="mt-5">
            <Link href={cta.href}>
              {cta.label}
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
                  <ArticleCard article={item} />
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
