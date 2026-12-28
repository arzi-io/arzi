import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Arzi",
    short_name: "Arzi",
    description: "Write a food complaint and keep track until someone answers.",
    start_url: "/my",
    display: "standalone",
    background_color: "#fff9f8",
    theme_color: "#fff9f8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
