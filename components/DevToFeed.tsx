"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { DevToArticle } from "@/app/api/devto/route";
import { timeAgoDate, formatNumber } from "@/lib/utils";

interface Props {
  lang: string;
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
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  go: "go",
  rust: "rust",
  java: "java",
  "c++": "cpp",
  csharp: "csharp",
  swift: "swift",
  kotlin: "kotlin",
};

export default function DevToFeed({ lang }: Props) {
  const [articles, setArticles] = useState<DevToArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    const tag = LANG_TO_TAG[lang] || lang;
    fetch(`/api/devto?tag=${encodeURIComponent(tag)}&limit=20`)
      .then((r) => r.json())
      .then((d) => {
        setArticles(d.articles || []);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [lang]);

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
        Failed to load articles. Try refreshing.
      </div>
    );

  return (
    <div className="grid gap-4">
      {articles.map((article) => (
        <a
          key={article.id}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 overflow-hidden hover:border-violet-400 dark:hover:border-violet-500 hover:shadow-md transition-all"
        >
          {article.cover_image && (
            <div className="relative h-36 overflow-hidden bg-zinc-100 dark:bg-zinc-700">
              <Image
                src={article.cover_image}
                alt={article.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                unoptimized
              />
            </div>
          )}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              {article.user.profile_image && (
                <Image
                  src={article.user.profile_image}
                  alt={article.user.name}
                  width={20}
                  height={20}
                  className="rounded-full"
                  unoptimized
                />
              )}
              <span className="text-xs text-zinc-400 dark:text-zinc-500">{article.user.name}</span>
              <span className="text-xs text-zinc-300 dark:text-zinc-600">·</span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {timeAgoDate(article.published_at)}
              </span>
            </div>
            <h3 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors line-clamp-2 mb-2">
              {article.title}
            </h3>
            {article.tag_list.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {article.tag_list.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 rounded-full"
                  >
                    #{tag}
                  </span>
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
      ))}
    </div>
  );
}
