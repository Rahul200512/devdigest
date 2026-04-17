"use client";

import { useEffect, useState } from "react";
import type { HNStory } from "@/app/api/hackernews/route";
import { timeAgo, formatNumber } from "@/lib/utils";

function SkeletonItem() {
  return (
    <div className="animate-pulse flex gap-3 py-4 border-b border-zinc-100 dark:border-zinc-700/60 last:border-0">
      <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-700 rounded-lg flex-shrink-0" />
      <div className="flex-1">
        <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-4/5 mb-2" />
        <div className="h-3 bg-zinc-100 dark:bg-zinc-700 rounded w-2/5" />
      </div>
    </div>
  );
}

export default function HackerNewsFeed() {
  const [stories, setStories] = useState<HNStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/hackernews?limit=20")
      .then((r) => r.json())
      .then((d) => {
        setStories(d.stories || []);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div>
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonItem key={i} />
        ))}
      </div>
    );

  if (error)
    return (
      <div className="text-center py-12 text-zinc-400">
        Failed to load stories. Try refreshing.
      </div>
    );

  return (
    <div>
      {stories.map((story, idx) => (
        <div
          key={story.id}
          className="flex gap-3 py-4 border-b border-zinc-100 dark:border-zinc-700/60 last:border-0 group"
        >
          <div className="w-10 h-10 flex-shrink-0 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
            <span className="text-sm font-bold text-orange-400">{idx + 1}</span>
          </div>
          <div className="flex-1 min-w-0">
            <a
              href={story.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-zinc-800 dark:text-zinc-100 group-hover:text-orange-500 dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug"
            >
              {story.title}
            </a>
            <div className="mt-1.5 flex items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500 flex-wrap">
              <span className="text-orange-400 font-medium">▲ {formatNumber(story.score)}</span>
              <span className="bg-zinc-100 dark:bg-zinc-700 px-1.5 py-0.5 rounded text-zinc-500 dark:text-zinc-400">
                {story.domain}
              </span>
              <a
                href={`https://news.ycombinator.com/item?id=${story.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-orange-400 transition-colors"
              >
                {story.descendants} comments
              </a>
              <span>{timeAgo(story.time)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
