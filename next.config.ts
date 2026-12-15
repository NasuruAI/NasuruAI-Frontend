import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      new URL("https://res.cloudinary.com/odpip1h9/image/upload/f_auto,q_auto/edu_logo"),
      // Travel/destination photography placeholders for the redesigned UI.
      // These are stock images to be swapped for a licensed set later.
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
