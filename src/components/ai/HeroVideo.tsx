"use client";

import { useEffect, useRef } from "react";
import { HERO_POSTER, HERO_VIDEO_MP4, HERO_VIDEO_WEBM } from "@/lib/ai/hero-video";

/**
 * Decorative looping background for the landing hero. Hidden from assistive
 * technology and from search (it carries no content), and it never blocks the
 * headline: the text is the largest paint, the poster is a light image, and the
 * video only starts once the browser has enough of it.
 */
export function HeroVideo({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // React doesn't render `muted` into the server HTML, and some mobile
    // browsers only autoplay videos that are muted, so set it here.
    video.muted = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reduce.matches) {
        video.pause();
      } else {
        // A blocked autoplay just leaves the poster showing.
        video.play().catch(() => {});
      }
    };
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      tabIndex={-1}
      className={className}
      poster={HERO_POSTER}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      disableRemotePlayback
    >
      <source src={HERO_VIDEO_WEBM} type="video/webm" />
      <source src={HERO_VIDEO_MP4} type="video/mp4" />
    </video>
  );
}
