import Link from "next/link";
import { Fragment } from "react";
import { LINK_PATTERN } from "@/lib/articles/text";

/**
 * Guide text with inline `[label](href)` links, so each action links to the
 * page where you do it, right where the guide mentions it. Internal links
 * (`/ai/...`) navigate in the app; everything else opens the official page.
 */
export function RichText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK_PATTERN)) {
    const [whole, label, href] = match;
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      href.startsWith("/") ? (
        <Link
          key={start}
          href={href}
          className="font-medium text-accent underline underline-offset-4"
        >
          {label}
        </Link>
      ) : (
        <a
          key={start}
          href={href}
          rel="noopener"
          className="font-medium text-accent underline underline-offset-4"
        >
          {label}
        </a>
      ),
    );
    last = start + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
