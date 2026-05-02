"use client";

import { useEffect, useState, useCallback } from "react";
import type { HNStory } from "@/app/api/hackernews/route";
import { timeAgo, formatNumber } from "@/lib/utils";
import { toggleBookmark, isBookmarked, markSeen, getSeenIds } from "@/lib/storage";

interface Props {
  search: string;
}

function BookmarkBtn({ id, title, url, meta }: { id: string; title: string; url: string; meta: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSaved(isBookmarked(id)); }, [id]);
  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const nowSaved = toggleBookmark({ id, type: "hackernews", title, url, meta, savedAt: Date.now() });
    setSaved(nowSaved);
  };
  return (
    <button onClick={toggle} className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex-shrink-0" title={saved ? "Remove bookmark" : "Bookmark"}>
      <svg className={`w-4 h-4 transition-colors ${saved ? "text-orange-500 fill-orange-500" : "text-zinc-300 dark:text-zinc-600 hover:text-orange-400"}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
      </svg>
    </button>
  );
}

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

export default function HackerNewsFeed({ search }: Props) {
  const [stories, setStories] = useState<HNStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    fetch(`/api/hackernews?limit=20&t=${Date.now()}`)
      .then((r) => r.json())
      .then((d) => {
        setStories(d.stories || []);
        setSeenIds(getSeenIds());
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = search
    ? stories.filter((s) => `${s.title} ${s.domain}`.toLowerCase().includes(search.toLowerCase()))
    : stories;

  if (loading)
    return <div>{Array.from({ length: 8 }).map((_, i) => <SkeletonItem key={i} />)}</div>;

  if (error)
    return (
      <div className="text-center py-12">
        <p className="text-zinc-400 mb-3">Failed to load stories.</p>
        <button onClick={load} className="px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors">Try again</button>
      </div>
    );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          <span className="inline-block w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
          Top Stories · {filtered.length}
        </div>
        <button onClick={load} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          Refresh
        </button>
      </div>
      {!filtered.length && <div className="text-center py-12 text-zinc-400">{search ? `No stories match "${search}"` : "No stories found."}</div>}
      {filtered.map((story, idx) => {
        const id = `hn-${story.id}`;
        const seen = seenIds.has(id);
        return (
          <div key={story.id} className={`flex gap-3 py-4 border-b border-zinc-100 dark:border-zinc-700/60 last:border-0 group transition-opacity ${seen ? "opacity-50" : ""}`}>
            <div className="w-10 h-10 flex-shrink-0 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
              <span className="text-sm font-bold text-orange-400">{idx + 1}</span>
            </div>
            <div className="flex-1 min-w-0">
              <a
                href={story.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => { markSeen(id); setSeenIds((s) => new Set([...s, id])); }}
                className="text-sm font-medium text-zinc-800 dark:text-zinc-100 group-hover:text-orange-500 dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug"
              >
                {seen && <span className="text-xs text-zinc-400 dark:text-zinc-600 mr-1.5">✓</span>}
                {story.title}
              </a>
              <div className="mt-1.5 flex items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500 flex-wrap">
                <span className="text-orange-400 font-medium">▲ {formatNumber(story.score)}</span>
                <span className="bg-zinc-100 dark:bg-zinc-700 px-1.5 py-0.5 rounded text-zinc-500 dark:text-zinc-400">{story.domain}</span>
                <a href={`https://news.ycombinator.com/item?id=${story.id}`} target="_blank" rel="noopener noreferrer" className="hover:text-orange-400 transition-colors">{story.descendants} comments</a>
                <span>{timeAgo(story.time)}</span>
              </div>
            </div>
            <BookmarkBtn id={id} title={story.title} url={story.url} meta={`▲ ${story.score} · ${story.domain}`} />
          </div>
        );
      })}
    </div>
  );
}
