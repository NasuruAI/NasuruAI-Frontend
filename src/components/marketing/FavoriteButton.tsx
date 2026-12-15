"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { cx } from "@/components/ui/cx";

/**
 * The heart/favourite toggle that sits on a showcase card, mirroring the travel
 * reference. Local-only for now (no persistence): it's a lightweight delight
 * cue, so it stays a small client island rather than wiring a backend call.
 */
export function FavoriteButton({ label }: { label: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      onClick={() => setSaved((v) => !v)}
      className={cx(
        "absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-surface/90 shadow-e1 backdrop-blur transition",
        "hover:scale-105 hover:bg-surface",
      )}
    >
      <Heart
        className={cx("size-[18px] transition", saved ? "fill-accent text-accent" : "text-muted")}
        strokeWidth={2.2}
      />
    </button>
  );
}
