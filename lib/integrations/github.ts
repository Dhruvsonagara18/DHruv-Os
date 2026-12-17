import { getPrisma } from "@/lib/db/prisma";

export interface GitHubRepoSummary {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface GitHubActivityItem {
  id: string;
  type: string;
  repoName: string;
  createdAt: string;
}

export interface GitHubTelemetrySnapshot {
  available: boolean;
  source: "Official GitHub REST API";
  username: string;
  lastSyncedAt: string | null;
  fromCache: boolean;
  errorReason?: string;
  repos: GitHubRepoSummary[];
  recentEvents: GitHubActivityItem[];
}

const MEMORY_CACHE_TTL_MS = 15 * 60 * 1000;
let memoryCache: {
  expiresAt: number;
  snapshot: GitHubTelemetrySnapshot;
} | null = null;

export async function getGitHubTelemetry(
  forceRefresh = false
): Promise<GitHubTelemetrySnapshot> {
  const username = (
    process.env.GITHUB_USERNAME?.trim() || "Dhruvsonagara18"
  ).replace(/[^a-zA-Z0-9-]/g, "");

  if (
    !forceRefresh &&
    memoryCache &&
    memoryCache.expiresAt > Date.now() &&
    memoryCache.snapshot.username === username
  ) {
    return { ...memoryCache.snapshot, fromCache: true };
  }

  const prisma = getPrisma();
  if (!forceRefresh && prisma) {
    try {
      const stored = await prisma.externalIntegration.findUnique({
        where: { provider: "GITHUB" },
      });
      if (
        stored?.cachedData &&
        stored.lastSyncedAt &&
        Date.now() - stored.lastSyncedAt.getTime() < MEMORY_CACHE_TTL_MS
      ) {
        const snapshot = stored.cachedData as unknown as GitHubTelemetrySnapshot;
        if (snapshot && snapshot.username === username && snapshot.available) {
          memoryCache = {
            expiresAt: stored.lastSyncedAt.getTime() + MEMORY_CACHE_TTL_MS,
            snapshot,
          };
          return { ...snapshot, fromCache: true };
        }
      }
    } catch {
      // Proceed to live fetch or fallback cleanly
    }
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "dhruv-os-telemetry",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const [reposRes, eventsRes] = await Promise.all([
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8`,
        { headers, signal: AbortSignal.timeout(6000) }
      ),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=6`,
        { headers, signal: AbortSignal.timeout(6000) }
      ),
    ]);

    if (!reposRes.ok) {
      const reason =
        reposRes.status === 403 || reposRes.status === 429
          ? "GitHub API rate limit reached. Configure GITHUB_TOKEN or wait before retrying."
          : `GitHub API returned HTTP ${reposRes.status}.`;
      return {
        available: false,
        source: "Official GitHub REST API",
        username,
        lastSyncedAt: null,
        fromCache: false,
        errorReason: reason,
        repos: [],
        recentEvents: [],
      };
    }

    const rawRepos = (await reposRes.json()) as {
      id: number;
      name: string;
      description: string | null;
      html_url: string;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      updated_at: string;
      fork: boolean;
    }[];

    const rawEvents = eventsRes.ok
      ? ((await eventsRes.json()) as {
          id: string;
          type: string;
          repo?: { name?: string };
          created_at: string;
        }[])
      : [];

    const nowIso = new Date().toISOString();
    const snapshot: GitHubTelemetrySnapshot = {
      available: true,
      source: "Official GitHub REST API",
      username,
      lastSyncedAt: nowIso,
      fromCache: false,
      repos: (Array.isArray(rawRepos) ? rawRepos : []).map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        htmlUrl: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        updatedAt: r.updated_at,
      })),
      recentEvents: (Array.isArray(rawEvents) ? rawEvents : []).map((e) => ({
        id: e.id,
        type: e.type,
        repoName: e.repo?.name ?? username,
        createdAt: e.created_at,
      })),
    };

    memoryCache = {
      expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
      snapshot,
    };

    if (prisma) {
      await prisma.externalIntegration
        .upsert({
          where: { provider: "GITHUB" },
          update: {
            username,
            isEnabled: true,
            cachedData: JSON.parse(JSON.stringify(snapshot)),
            lastSyncedAt: new Date(),
            lastError: null,
          },
          create: {
            provider: "GITHUB",
            username,
            isEnabled: true,
            cachedData: JSON.parse(JSON.stringify(snapshot)),
            lastSyncedAt: new Date(),
          },
        })
        .catch(() => {});
    }

    return snapshot;
  } catch {
    return {
      available: false,
      source: "Official GitHub REST API",
      username,
      lastSyncedAt: null,
      fromCache: false,
      errorReason:
        "Unable to reach GitHub REST API (network unavailable or timed out).",
      repos: [],
      recentEvents: [],
    };
  }
}
