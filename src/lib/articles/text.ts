/** `[label](href)`: the one piece of markup guide text may carry. */
export const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** The text as a reader hears it: links reduced to their labels (for structured data and reading time). */
export function plainText(text: string): string {
  return text.replace(LINK_PATTERN, "$1");
}

/** Every link in a piece of guide text. */
export function linksIn(text: string): { label: string; href: string }[] {
  return [...text.matchAll(LINK_PATTERN)].map(([, label, href]) => ({ label, href }));
}
