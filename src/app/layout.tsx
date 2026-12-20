import type { Metadata } from "next";
import { Google_Sans, JetBrains_Mono } from "next/font/google";
import { SessionProvider } from "@/lib/auth/SessionProvider";
import { AnnouncerProvider } from "@/components/ai/Announcer";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";
import "./globals.css";

/**
 * Google Sans carries the whole product, headings and body alike.
 *
 * The voice is calm and light: page titles sit at regular weight and get their
 * presence from size, body text is regular, and medium (500) is the strongest
 * weight most screens use, on buttons, tabs and labels. globals.css maps the
 * named weights to that range, so `font-semibold` and `font-bold` both render
 * medium and nothing in the UI shouts.
 *
 * It is a variable font (weights 400-700), so one file serves every weight.
 * The CSS var feeds both `--font-sans` and `--font-display` in globals.css.
 */
const googleSans = Google_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: "variable",
  variable: "--font-google-sans",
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
 * titles (see each page's `metadata` export), where the brand suffix sits alongside the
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
    canonical: "/ai",
  },
  formatDetection: { telephone: false },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("nasuru-theme");if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t;return;}document.documentElement.dataset.theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${googleSans.variable} ${jetbrainsMono.variable}`}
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
