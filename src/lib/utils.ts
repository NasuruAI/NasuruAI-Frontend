import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui's class combiner: clsx for conditionals, tailwind-merge to let a
 * later utility win over an earlier conflicting one. Separate from the kit's
 * own `cx` so both systems can coexist during the migration. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
