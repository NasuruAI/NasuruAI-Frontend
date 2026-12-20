import { cn } from "@/lib/utils";
import { Loader2Icon } from "lucide-react";

/** Pass `aria-hidden` when the surrounding element already announces the busy state. */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  return (
    <Loader2Icon
      data-slot="spinner"
      role={hidden ? undefined : "status"}
      aria-label={hidden ? undefined : "Loading"}
      className={cn("size-4 animate-spin motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export { Spinner };
