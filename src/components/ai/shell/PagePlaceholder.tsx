import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Construction } from "lucide-react";

/**
 * A section the frame links to before its module is built (web build
 * checklist). Says plainly what is coming, instead of a 404.
 */
export function PagePlaceholder({
  title,
  what,
  module,
}: {
  title: string;
  what: string;
  module: string;
}) {
  return (
    <div className="mx-auto max-w-[720px]">
      <h1 className="font-display text-h1 text-balance">{title}</h1>
      <Empty>
        <EmptyMedia>
          <Construction />
        </EmptyMedia>
        <EmptyTitle>Being built</EmptyTitle>
        <EmptyDescription>
          {what} <span className="text-subtle">({module})</span>
        </EmptyDescription>
      </Empty>
    </div>
  );
}
