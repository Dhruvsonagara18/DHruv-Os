"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  CornerDownLeft,
  FolderGit2,
  FlaskConical,
  Layers,
  Loader2,
  Search,
  X,
} from "lucide-react";
import {
  GLOBAL_SEARCH_ENTRIES,
  type SearchEntry,
} from "@/lib/data/system-catalog";
import { cn } from "@/lib/utils/cn";

const RECENT_STORAGE_KEY = "dhruv-os-recent-searches";

const CATEGORY_ORDER: SearchEntry["category"][] = [
  "Projects",
  "Journal",
  "Pages",
  "Playground",
  "Commands",
];

function CategoryIcon({ category }: { category: SearchEntry["category"] }) {
  switch (category) {
    case "Projects":
      return <FolderGit2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />;
    case "Journal":
      return <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />;
    case "Playground":
      return <FlaskConical className="h-3.5 w-3.5 text-success" aria-hidden="true" />;
    default:
      return <Layers className="h-3.5 w-3.5 text-muted" aria-hidden="true" />;
  }
}

export function ExpandableSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [remoteResults, setRemoteResults] = useState<SearchEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const loadRecentSearches = useCallback(() => {
    try {
      const stored = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.slice(0, 4));
        }
      }
    } catch {
      // Ignore storage read errors.
    }
  }, []);

  const persistRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 4);
      try {
        window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!expanded && !mobileOpen) return;
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (response.ok) {
          const data = (await response.json()) as { results: SearchEntry[] };
          setRemoteResults(data.results);
          setActiveIndex(0);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          const terms = trimmed.toLowerCase().split(/\s+/);
          setRemoteResults(
            GLOBAL_SEARCH_ENTRIES.filter((item) =>
              terms.every((t) =>
                `${item.title} ${item.subtitle} ${item.keywords.join(" ")}`
                  .toLowerCase()
                  .includes(t)
              )
            )
          );
          setActiveIndex(0);
        }
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, expanded, mobileOpen]);

  const updateQuery = useCallback((next: string) => {
    setQuery(next);
    setActiveIndex(0);
    if (!next.trim()) {
      setRemoteResults(null);
      setLoading(false);
    } else {
      setLoading(true);
    }
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return GLOBAL_SEARCH_ENTRIES.slice(0, 6);
    return remoteResults ?? GLOBAL_SEARCH_ENTRIES.slice(0, 6);
  }, [query, remoteResults]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    function handleFocusSearchEvent() {
      loadRecentSearches();
      if (window.innerWidth < 768) {
        setMobileOpen(true);
      } else {
        setExpanded(true);
        window.setTimeout(() => desktopInputRef.current?.focus(), 20);
      }
    }
    window.addEventListener("dhruv-os:focus-search", handleFocusSearchEvent);
    return () =>
      window.removeEventListener("dhruv-os:focus-search", handleFocusSearchEvent);
  }, [loadRecentSearches]);

  useEffect(() => {
    if (mobileOpen) {
      const timer = window.setTimeout(() => mobileInputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [mobileOpen]);

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: results.filter((entry) => entry.category === category),
    })).filter((group) => group.items.length > 0);
  }, [results]);

  const flatResults = useMemo(
    () => grouped.flatMap((group) => group.items),
    [grouped]
  );

  const selectEntry = useCallback(
    (entry: SearchEntry) => {
      if (query.trim()) {
        persistRecentSearch(query);
      }
      setExpanded(false);
      setMobileOpen(false);
      router.push(entry.href);
    },
    [persistRecentSearch, query, router]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setExpanded(false);
      setMobileOpen(false);
      desktopInputRef.current?.blur();
      return;
    }

    if (flatResults.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev === 0 ? flatResults.length - 1 : prev - 1
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = flatResults[activeIndex];
      if (target) {
        selectEntry(target);
      }
    }
  };

  const targetDesktopWidth = expanded ? 340 : hovered ? 240 : 196;

  return (
    <>
      {/* Desktop Expandable Search */}
      <div
        ref={containerRef}
        className="relative hidden md:block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <motion.div
          animate={{ width: targetDesktopWidth }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "relative flex h-9 items-center gap-2 rounded-[10px] border px-2.5 transition-colors duration-150",
            expanded
              ? "border-accent bg-surface-elevated"
              : "border-border bg-surface hover:border-border-strong"
          )}
        >
          <Search
            className={cn(
              "h-3.5 w-3.5 shrink-0 transition-colors",
              expanded ? "text-accent" : "text-muted"
            )}
            aria-hidden="true"
          />
          <input
            ref={desktopInputRef}
            type="search"
            role="combobox"
            aria-autocomplete="list"
            value={query}
            onFocus={() => {
              loadRecentSearches();
              setExpanded(true);
            }}
            onChange={(e) => updateQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              expanded || hovered
                ? "Search projects, labs, pages..."
                : "Search OS..."
            }
            aria-label="Search DHruv OS"
            aria-expanded={expanded}
            aria-controls="dhruv-desktop-search-panel"
            className="w-full min-w-0 bg-transparent text-xs text-foreground placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {loading ? (
            <Loader2
              className="h-3.5 w-3.5 shrink-0 animate-spin text-accent"
              aria-hidden="true"
            />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                updateQuery("");
                desktopInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded p-0.5 text-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <kbd className="hidden shrink-0 rounded border border-border bg-background/80 px-1.5 py-0.5 font-mono text-[10px] text-muted lg:inline-block">
              Ctrl K
            </kbd>
          )}
        </motion.div>

        <AnimatePresence>
          {expanded ? (
            <motion.div
              id="dhruv-desktop-search-panel"
              initial={{ opacity: 0, y: 6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.99 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-[calc(100%+8px)] z-50 w-[400px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[14px] border border-border-strong bg-surface shadow-os-overlay"
            >
              <SearchPanelBody
                query={query}
                grouped={grouped}
                flatResults={flatResults}
                activeIndex={activeIndex}
                loading={loading}
                recentSearches={recentSearches}
                onSelectRecent={updateQuery}
                onHoverIndex={setActiveIndex}
                onSelectEntry={selectEntry}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Mobile Search Trigger */}
      <button
        type="button"
        onClick={() => {
          loadRecentSearches();
          setMobileOpen(true);
        }}
        aria-label="Open search"
        className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-border bg-surface text-muted transition-colors hover:border-border-strong hover:text-foreground md:hidden"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Mobile Fullscreen Search Overlay */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search DHruv OS"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-md md:hidden"
          >
            <div className="flex items-center gap-2 border-b border-border bg-surface px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search projects, labs, pages..."
                className="h-9 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => updateQuery("")}
                  aria-label="Clear search"
                  className="rounded-md p-1.5 text-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs text-muted hover:text-foreground"
              >
                Esc
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <SearchPanelBody
                query={query}
                grouped={grouped}
                flatResults={flatResults}
                activeIndex={activeIndex}
                loading={loading}
                recentSearches={recentSearches}
                onSelectRecent={updateQuery}
                onHoverIndex={setActiveIndex}
                onSelectEntry={selectEntry}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function SearchPanelBody({
  query,
  grouped,
  flatResults,
  activeIndex,
  loading,
  recentSearches,
  onSelectRecent,
  onHoverIndex,
  onSelectEntry,
}: {
  query: string;
  grouped: { category: SearchEntry["category"]; items: SearchEntry[] }[];
  flatResults: SearchEntry[];
  activeIndex: number;
  loading: boolean;
  recentSearches: string[];
  onSelectRecent: (term: string) => void;
  onHoverIndex: (index: number) => void;
  onSelectEntry: (entry: SearchEntry) => void;
}) {
  return (
    <div className="flex flex-col">
      {!query && recentSearches.length > 0 ? (
        <div className="border-b border-border px-3 py-2.5">
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            Recent
          </p>
          <div className="flex flex-wrap gap-1.5">
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onSelectRecent(term)}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-elevated px-2 py-1 text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground"
              >
                <Clock className="h-3 w-3" aria-hidden="true" />
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="max-h-[340px] overflow-y-auto p-2">
        {loading && flatResults.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-accent" />
            Searching DHruv OS...
          </div>
        ) : flatResults.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="font-display text-sm font-medium text-foreground">
              No matching records
            </p>
            <p className="mt-1 text-xs text-muted">
              Try searching for MovieBook, GRANTLY, Playground, or Journal.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.category} className="mb-2 last:mb-0">
              <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {group.category}
              </div>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const globalIdx = flatResults.findIndex(
                    (flat) => flat.id === item.id
                  );
                  const isActive = globalIdx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => onHoverIndex(globalIdx)}
                      onClick={() => onSelectEntry(item)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors",
                        isActive
                          ? "bg-accent-subtle text-foreground"
                          : "text-foreground hover:bg-surface-elevated"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface-elevated">
                          <CategoryIcon category={item.category} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-opacity",
                          isActive ? "opacity-100 text-accent" : "opacity-0"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-surface-elevated/60 px-3 py-2 font-mono text-[10px] text-muted">
        <span className="flex items-center gap-2">
          <span>↑↓ Navigate</span>
          <span className="inline-flex items-center gap-0.5">
            <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Open
          </span>
        </span>
        <span>Esc Close</span>
      </div>
    </div>
  );
}
