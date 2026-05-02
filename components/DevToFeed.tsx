"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import type { DevToArticle } from "@/app/api/devto/route";
import { timeAgoDate, formatNumber } from "@/lib/utils";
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
    const nowSaved = toggleBookmark({ id, type: "devto", title, url, meta, savedAt: Date.now() });
    setSaved(nowSaved);
  };
  return (
    <button onClick={toggle} className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 backdrop-blur hover:bg-white dark:hover:bg-zinc-700 transition-colors" title={saved ? "Remove bookmark" : "Bookmark"}>
      <svg className={`w-4 h-4 transition-colors ${saved ? "text-violet-500 fill-violet-500" : "text-zinc-400 hover:text-violet-400"}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
      </svg>
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 overflow-hidden">
      <div className="h-36 bg-zinc-200 dark:bg-zinc-700" />
      <div className="p-4">
        <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-3/4 mb-2" />
        <div className="h-3 bg-zinc-100 dark:bg-zinc-700 rounded w-full mb-1" />
        <div className="h-3 bg-zinc-100 dark:bg-zinc-700 rounded w-4/5" />
      </div>
    </div>
  );
}

const LANG_TO_TAG: Record<string, string> = {
  javascript: "javascript", typescript: "typescript", python: "python",
  go: "go", rust: "rust", java: "java", "c++": "cpp", csharp: "csharp",
  swift: "swift", kotlin: "kotlin",
};

export default function DevToFeed({ lang, search }: Props) {
  const [articles, setArticles] = useState<DevToArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    const tag = LANG_TO_TAG[lang] || lang;
    fetch(`/api/devto?tag=${encodeURIComponent(tag)}&limit=20&t=${Date.now()}`)
      .then((r) => r.json())
      .then((d) => {
        setArticles(d.articles || []);
        setSeenIds(getSeenIds());
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const filtered = search
    ? articles.filter((a) => `${a.title} ${a.description} ${a.tag_list.join(" ")}`.toLowerCase().includes(search.toLowerCase()))
    : articles;

  if (loading)
    return <div className="grid gap-4">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>;

  if (error)
    return (
      <div className="text-center py-12">
        <p className="text-zinc-400 mb-3">Failed to load articles.</p>
        <button onClick={load} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-700 transition-colors">Try again</button>
      </div>
    );

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          <span className="inline-block w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          Latest Articles · {filtered.length}
          {lang && <span className="text-violet-500 dark:text-violet-400">in {lang}</span>}
        </div>
        <button onClick={load} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-violet-500 dark:hover:text-violet-400 transition-colors px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Refresh
        </button>
      </div>
      {!filtered.length && <div className="text-center py-12 text-zinc-400">{search ? `No articles match "${search}"` : "No articles found."}</div>}
      {filtered.map((article) => {
        const id = `devto-${article.id}`;
        const seen = seenIds.has(id);
        return (
          <a
            key={article.id}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => { markSeen(id); setSeenIds((s) => new Set([...s, id])); }}
            className={`group relative block rounded-xl border bg-white dark:bg-zinc-800 overflow-hidden hover:border-violet-400 dark:hover:border-violet-500 hover:shadow-md transition-all ${seen ? "border-zinc-100 dark:border-zinc-800 opacity-60" : "border-zinc-200 dark:border-zinc-700"}`}
          >
            {article.cover_image && (
              <div className="relative h-36 overflow-hidden bg-zinc-100 dark:bg-zinc-700">
                <Image src={article.cover_image} alt={article.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" unoptimized />
              </div>
            )}
            <BookmarkBtn id={id} title={article.title} url={article.url} meta={`❤️ ${article.public_reactions_count} · ${article.reading_time_minutes} min read`} />
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                {article.user.profile_image && (
                  <Image src={article.user.profile_image} alt={article.user.name} width={20} height={20} className="rounded-full" unoptimized />
                )}
                <span className="text-xs text-zinc-400 dark:text-zinc-500">{article.user.name}</span>
                <span className="text-xs text-zinc-300 dark:text-zinc-600">·</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">{timeAgoDate(article.published_at)}</span>
              </div>
              <h3 className={`font-semibold text-sm mb-2 line-clamp-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors ${seen ? "text-zinc-400 dark:text-zinc-500" : "text-zinc-800 dark:text-zinc-100"}`}>
                {seen && <span className="text-xs mr-1.5">✓</span>}
                {article.title}
              </h3>
              {article.tag_list.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {article.tag_list.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 rounded-full">#{tag}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500">
                <span>❤️ {formatNumber(article.public_reactions_count)}</span>
                <span>💬 {article.comments_count}</span>
                <span className="ml-auto">📖 {article.reading_time_minutes} min read</span>
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}
