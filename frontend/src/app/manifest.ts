import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ATHAR (أثر)",
    short_name: "ATHAR",
    description: "Point your phone at Casablanca's heritage and hear it speak.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3ecdb",
    theme_color: "#f3ecdb",
    orientation: "portrait",
    icons: [
      { src: "/icon", sizes: "192x192", type: "image/png" },
      { src: "/icon-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
