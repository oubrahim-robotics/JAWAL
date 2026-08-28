import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jawal (جوال)",
    short_name: "Jawal",
    description: "Your travel companion for Casablanca — scan a monument or a craft detail and hear its story, in your language.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5efe0",
    theme_color: "#f5efe0",
    orientation: "portrait",
    icons: [
      { src: "/icon", sizes: "192x192", type: "image/png" },
      { src: "/icon-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
