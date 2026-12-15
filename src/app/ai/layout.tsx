import { QueryProvider } from "@/lib/ai/QueryProvider";
import { PublicAiChrome } from "@/components/ai/shell/PublicAiChrome";

/**
 * Every Nasuru AI page, under `/ai` until the product has its own domain
 * (web.md). The theme follows the root `<html>` data-theme set by the theme
 * init script and the ThemeToggle (saved preference, else the viewer's OS), so
 * dark mode applies here too.
 */
export default function AiLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas font-sans text-ink">
      <QueryProvider>
        <PublicAiChrome>{children}</PublicAiChrome>
      </QueryProvider>
    </div>
  );
}
