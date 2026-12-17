import { getPublishedJournalArticles } from "@/lib/db/repositories/journal";
import { getPublishedProjects } from "@/lib/db/repositories/projects";
import {
  PLAYGROUND_TRACKS,
  PRIMARY_NAV,
  SECONDARY_NAV,
  type SearchEntry,
} from "@/lib/data/system-catalog";

export async function searchPublishedContent(query: string): Promise<SearchEntry[]> {
  const [projects, articles] = await Promise.all([
    getPublishedProjects(),
    getPublishedJournalArticles(),
  ]);

  const entries: SearchEntry[] = [
    ...PRIMARY_NAV.map((item) => ({
      id: `page-${item.id}`,
      title: item.label,
      subtitle: item.description,
      href: item.href,
      category: "Pages" as const,
      keywords: [item.label.toLowerCase(), item.id, ...item.description.toLowerCase().split(" ")],
    })),
    ...SECONDARY_NAV.map((item) => ({
      id: `page-${item.id}`,
      title: item.label,
      subtitle: item.description,
      href: item.href,
      category: "Pages" as const,
      keywords: [item.label.toLowerCase(), item.id, "cms", "admin", "message"],
    })),
    ...projects.map((project) => ({
      id: `project-${project.slug}`,
      title: project.title,
      subtitle: `${project.tagline} • ${project.stack.slice(0, 4).join(", ")}`,
      href: `/projects/${project.slug}`,
      category: "Projects" as const,
      keywords: [
        project.title.toLowerCase(),
        project.slug,
        ...project.stack.map((s) => s.toLowerCase()),
      ],
    })),
    ...articles.map((article) => ({
      id: `journal-${article.slug}`,
      title: article.title,
      subtitle: `${article.category} • ${article.readingTimeMin} min read`,
      href: `/journal/${article.slug}`,
      category: "Journal" as const,
      keywords: [
        article.title.toLowerCase(),
        article.category.toLowerCase(),
        ...article.tags.map((t) => t.toLowerCase()),
      ],
    })),
    ...PLAYGROUND_TRACKS.map((track) => ({
      id: `playground-${track.id}`,
      title: track.title,
      subtitle: `${track.description} (${track.phase})`,
      href: `/playground#${track.id}`,
      category: "Playground" as const,
      keywords: [track.title.toLowerCase(), ...track.items.join(" ").toLowerCase().split(" ")],
    })),
  ];

  const clean = query.trim().slice(0, 80).toLowerCase();
  if (!clean) {
    return entries.slice(0, 8);
  }

  const terms = clean.split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const haystack = [
      entry.title.toLowerCase(),
      entry.subtitle.toLowerCase(),
      entry.category.toLowerCase(),
      ...entry.keywords,
    ].join(" ");
    return terms.every((term) => haystack.includes(term));
  });
}
