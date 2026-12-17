import type { MetadataRoute } from "next";
import { JOURNAL_ARTICLES } from "@/lib/data/journal-data";
import { PROJECT_CASE_STUDIES } from "@/lib/data/projects-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const staticRoutes = [
    "",
    "/projects",
    "/intelligence",
    "/playground",
    "/journal",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const projectRoutes = PROJECT_CASE_STUDIES.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const journalRoutes = JOURNAL_ARTICLES.filter(
    (a) => a.status === "PUBLISHED"
  ).map((article) => ({
    url: `${baseUrl}/journal/${article.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes, ...journalRoutes];
}
