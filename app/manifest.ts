import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BEFOREYOUGO",
    short_name: "BeforeYouGo",
    description: "Find second-hand essentials in nearby communities.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f0",
    theme_color: "#123b35",
    orientation: "portrait",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
