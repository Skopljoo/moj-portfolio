import type { MetadataRoute } from "next";
import projectsData from "@/data/projects.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://skopljak.net";
  const routes = [
    "/",
    "/about",
    ...projectsData.map((project) => `/projects/${project.id}`),
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/about" ? 0.8 : 0.7,
  }));
}
