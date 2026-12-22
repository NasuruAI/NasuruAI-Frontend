const BASE = "https://res.cloudinary.com/deioo5lrm/video/upload";
const ASSET = "v1797937022/Airplanes_flying_from_Africa_to_3dfe59ef_rwkdcf";

/* Cloudinary resizes and re-encodes the 11.7 MB original on the fly: about
   1.4 MB as WebM (VP9) and 2.3 MB as MP4 (H.264), with the audio track removed. */
export const HERO_VIDEO_SOURCES = [
  { src: `${BASE}/w_1280,q_auto:eco,vc_vp9,ac_none/${ASSET}.webm`, type: "video/webm" },
  { src: `${BASE}/w_1280,q_auto:eco,vc_h264,ac_none/${ASSET}.mp4`, type: "video/mp4" },
] as const;

/** The first frame, shown while the video loads and to people who prefer reduced motion. */
export const HERO_POSTER = `${BASE}/so_0,w_1600,q_auto,f_auto/${ASSET}.jpg`;
