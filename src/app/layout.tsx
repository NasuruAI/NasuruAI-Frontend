import type { Metadata } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import { SessionProvider } from "@/lib/auth/SessionProvider";
import { AnnouncerProvider } from "@/components/ui/Announcer";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";
import "./globals.css";

/**
 * Poppins carries the whole product — headings and body alike.
 *
 * It is the rounded geometric sans the brand's travel identity is built on: the
 * bold weights give headings their confident, friendly presence, and the 400/500
 * weights stay clean in UI text and long documents. One family everywhere keeps
 * the system coherent; the weight does the work the old display/body split did.
 *
 * Poppins is not a variable font, so the weights in use are requested explicitly
 * (400 body, 500 medium, 600 semibold, 700/800 headings). The CSS var feeds both
 * `--font-sans` and `--font-display` in globals.css.
 */
const poppins = Poppins({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

/**
 * JetBrains Mono for the things people read back character by character —
 * referral codes, payment references — where a typeface that separates 0 from
 * O and 1 from l prevents a support ticket.
 */
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

/**
 * Site-wide metadata.
 *
 * `metadataBase` is what makes every relative `alternates.canonical` and every
 * Open Graph image URL that pages build through `@/lib/seo` resolve to an
 * absolute URL. Without it Next silently emits relative canonicals, which
 * crawlers treat as no canonical at all.
 *
 * The title template is a bare `%s` on purpose: pages build their own full
 * titles through `pageMetadata`, where the brand suffix sits alongside the
 * description and canonical rather than being bolted on here. `default` covers
 * the routes that set no title of their own.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nasuru — tuition-free schools abroad, every requirement in writing",
    template: "%s",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Nasuru",
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
  formatDetection: { telephone: false },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("nasuru-theme");if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t;return;}document.documentElement.dataset.theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-canvas font-sans text-ink antialiased">
        <SessionProvider>
          <AnnouncerProvider>{children}</AnnouncerProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
