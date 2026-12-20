import { createCn } from "cn/engine";
import tables from "./cn-tables";

/**
 * shadcn/ui's class combiner (clsx + conflict resolution), compiled against
 * our own theme. The stock `cn` only knows Tailwind's default font sizes, so it
 * read `text-body-s` as a text *colour* and dropped a real colour such as
 * `text-primary-foreground` beside it: every primary button lost its label
 * colour that way. `npm run cn:tables` regenerates the tables from
 * globals.css after the type scale or other theme scales change.
 */
export const cn = createCn(tables);
