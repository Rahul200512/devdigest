"use client";

import { useEffect, useState } from "react";
import type { GithubRepo } from "@/app/api/github/route";
import { formatNumber } from "@/lib/utils";

interface Props {
  lang: string;
  since: string;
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

const SINCE_LABEL: Record<string, string> = {
  daily: "Trending Today",
  weekly: "Trending This Week",
  monthly: "Trending This Month",
};

export default function TrendingRepos({ lang, since }: Props) {
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetch(`/api/github?lang=${encodeURIComponent(lang)}&since=${since}&t=${Date.now()}`)
      .then((r) => r.json())
      .then((d) => {
        setRepos(d.repos || []);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [lang, since]);

  if (loading)
    return (
      <div className="grid gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );

  if (error)
    return (
      <div className="text-center py-12 text-zinc-400">
        Failed to load trending repos. Try refreshing.
      </div>
    );

  if (!repos.length)
    return (
      <div className="text-center py-12 text-zinc-400">
        No trending repos found for this selection.
      </div>
    );

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
        {SINCE_LABEL[since] || "Trending"} · {repos.length} repos
        {lang && <span className="text-indigo-500 dark:text-indigo-400">in {lang}</span>}
      </div>
      {repos.map((repo) => (
        <a
          key={repo.url}
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-5 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <span className="text-zinc-400 dark:text-zinc-500 text-sm">{repo.author} / </span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {repo.name}
              </span>
            </div>
            {repo.language && (
              <span className="flex-shrink-0 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-700 px-2 py-0.5 rounded-full">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: repo.languageColor || "#ccc" }}
                />
                {repo.language}
              </span>
            )}
          </div>
          {repo.description && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3 line-clamp-2">
              {repo.description}
            </p>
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
      ))}
    </div>
  );
}
