import { JOURNAL_ARTICLES } from "@/lib/data/journal-data";
import { PROJECT_CASE_STUDIES } from "@/lib/data/projects-data";

export type VerificationTag = "VERIFIED" | "REFERENCE" | "DEPLOYED" | "PLANNED";

export interface NavDestination {
  id: string;
  label: string;
  href: string;
  description: string;
  section: "Core" | "Labs" | "Info";
  shortcut?: string;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  tagline: string;
  repoName: string;
  repoUrl: string;
  liveUrl?: string;
  stack: string[];
  statusLabel: string;
  verification: VerificationTag;
  note: string;
}

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: "Pages" | "Projects" | "Journal" | "Playground" | "Commands";
  keywords: string[];
  external?: boolean;
}

export const OWNER_IDENTITY = {
  brandName: "DHruv OS",
  repoName: "dhruv-os",
  ownerName: "Dhruv Sonagara",
  program: "B.Tech Computer Science and Engineering",
  institution: "SVNIT Surat, India",
  githubHandle: "Dhruvsonagara18",
  githubUrl: "https://github.com/Dhruvsonagara18",
} as const;

export const PRIMARY_NAV: NavDestination[] = [
  {
    id: "command-center",
    label: "Command Center",
    href: "/",
    description: "Main engineering OS workspace and quick navigation.",
    section: "Core",
    shortcut: "G H",
  },
  {
    id: "projects",
    label: "Projects",
    href: "/projects",
    description: "Case studies, system architectures, and technical decisions.",
    section: "Core",
    shortcut: "G P",
  },
  {
    id: "playground",
    label: "Playground",
    href: "/playground",
    description: "Algorithm visualizer, data structure lab, and SQL sandbox.",
    section: "Labs",
    shortcut: "G L",
  },
  {
    id: "intelligence",
    label: "Intelligence",
    href: "/intelligence",
    description: "Verified external developer telemetry and repository signals.",
    section: "Labs",
    shortcut: "G I",
  },
  {
    id: "journal",
    label: "Journal",
    href: "/journal",
    description: "Engineering notes, architecture logs, and technical articles.",
    section: "Core",
    shortcut: "G J",
  },
  {
    id: "about",
    label: "About",
    href: "/about",
    description: "Verified academic background, skills catalog, and profile.",
    section: "Info",
    shortcut: "G A",
  },
];

export const SECONDARY_NAV: NavDestination[] = [
  {
    id: "contact",
    label: "Contact",
    href: "/contact",
    description: "Send a message directly into the Control Room inbox.",
    section: "Info",
    shortcut: "G C",
  },
  {
    id: "admin",
    label: "Control Room",
    href: "/admin",
    description: "Private authenticated CMS and configuration center.",
    section: "Core",
  },
];

export const STARTER_PROJECTS: ProjectSummary[] = PROJECT_CASE_STUDIES.map(
  (project) => ({
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    repoName: project.repoName,
    repoUrl: project.repoUrl,
    liveUrl: project.liveUrl,
    stack: project.stack.slice(0, 5),
    statusLabel: project.statusLabel,
    verification: project.verification === "DEPLOYED" ? "DEPLOYED" : "VERIFIED",
    note: project.summary,
  })
);

export const PLAYGROUND_TRACKS = [
  {
    id: "algorithms",
    title: "Algorithm Visualizer",
    description: "Searching, sorting, and graph traversal step-by-step execution.",
    items: ["Linear & Binary Search", "Merge & Quick Sort", "BFS, DFS & Dijkstra"],
    phase: "Phase 5",
  },
  {
    id: "data-structures",
    title: "Data Structure Lab",
    description: "Interactive state mutations across linear and hierarchical structures.",
    items: ["Stacks, Queues & Linked Lists", "Hash Maps & Heaps", "BST & Graphs"],
    phase: "Phase 5",
  },
  {
    id: "sql-lab",
    title: "SQL Laboratory",
    description: "Isolated in-browser SQLite WASM sandbox with resettable tables.",
    items: ["SELECT / JOIN / GROUP BY", "INSERT / UPDATE / DELETE", "Zero production DB access"],
    phase: "Phase 5",
  },
] as const;

export const GLOBAL_SEARCH_ENTRIES: SearchEntry[] = [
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
  ...PROJECT_CASE_STUDIES.map((project) => ({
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
  ...JOURNAL_ARTICLES.filter((a) => a.status === "PUBLISHED").map((article) => ({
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
