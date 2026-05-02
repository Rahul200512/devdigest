"use client";

import { useEffect, useState, useCallback } from "react";
import type { GithubRepo } from "@/app/api/github/route";
import { formatNumber } from "@/lib/utils";
import { toggleBookmark, isBookmarked, markSeen, getSeenIds } from "@/lib/storage";

interface Props {
  lang: string;
  search: string;
}

function BookmarkBtn({ id, title, url, meta }: { id: string; title: string; url: string; meta: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSaved(isBookmarked(id)); }, [id]);
  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const nowSaved = toggleBookmark({ id, type: "github", title, url, meta, savedAt: Date.now() });
    setSaved(nowSaved);
  };
  return (
    <button onClick={toggle} className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors" title={saved ? "Remove bookmark" : "Bookmark"}>
      <svg className={`w-4 h-4 transition-colors ${saved ? "text-indigo-500 fill-indigo-500" : "text-zinc-300 dark:text-zinc-600 hover:text-indigo-400"}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
      </svg>
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-5">
      <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-2/3 mb-3" />
      <div className="h-3 bg-zinc-100 dark:bg-zinc-700 rounded w-full mb-2" />
      <div className="h-3 bg-zinc-100 dark:bg-zinc-700 rounded w-4/5 mb-4" />
      <div className="flex gap-4">
        <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-16" />
        <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-12" />
        <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-20" />
      </div>
    </div>
  );
}

export default function TrendingRepos({ lang, search }: Props) {
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    fetch(`/api/github?lang=${encodeURIComponent(lang)}&since=daily&t=${Date.now()}`)
      .then((r) => r.json())
      .then((d) => {
        setRepos(d.repos || []);
        setSeenIds(getSeenIds());
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const filtered = search
    ? repos.filter((r) =>
        `${r.author} ${r.name} ${r.description} ${r.language}`.toLowerCase().includes(search.toLowerCase())
      )
    : repos;

  if (loading)
    return (
      <div className="grid gap-4">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );

  if (error)
    return (
      <div className="text-center py-12">
        <p className="text-zinc-400 mb-3">Failed to load trending repos.</p>
        <button onClick={load} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors">Try again</button>
      </div>
    );

  if (!filtered.length)
    return <div className="text-center py-12 text-zinc-400">{search ? `No repos match "${search}"` : "No trending repos found."}</div>;

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Trending Today · {filtered.length} repos
          {lang && <span className="text-indigo-500 dark:text-indigo-400">in {lang}</span>}
        </div>
        <button onClick={load} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Refresh
        </button>
      </div>
      {filtered.map((repo) => {
        const id = `gh-${repo.author}-${repo.name}`;
        const seen = seenIds.has(id);
        return (
          <a
            key={repo.url}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => { markSeen(id); setSeenIds((s) => new Set([...s, id])); }}
            className={`group block rounded-xl border bg-white dark:bg-zinc-800 p-5 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all ${seen ? "border-zinc-100 dark:border-zinc-800 opacity-60" : "border-zinc-200 dark:border-zinc-700"}`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="min-w-0">
                {seen && <span className="text-xs text-zinc-400 dark:text-zinc-600 mr-1.5">✓ visited</span>}
                <span className="text-zinc-400 dark:text-zinc-500 text-sm">{repo.author} / </span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {repo.name}
                </span>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {repo.language && (
                  <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-700 px-2 py-0.5 rounded-full">
                    <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: repo.languageColor || "#ccc" }} />
                    {repo.language}
                  </span>
                )}
                <BookmarkBtn id={id} title={`${repo.author}/${repo.name}`} url={repo.url} meta={`★ ${formatNumber(repo.stars)} · ${repo.language || "Code"}`} />
              </div>
            </div>
            {repo.description && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3 line-clamp-2">{repo.description}</p>
            )}
            <div className="flex items-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
                </svg>
                {formatNumber(repo.stars)}
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z" />
                </svg>
                {formatNumber(repo.forks)}
              </span>
              {repo.todayStars && (
                <span className="ml-auto flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded-full">
                  ▲ {repo.todayStars}
                </span>
              )}
            </div>
          </a>
        );
      })}
    </div>
  );
}
