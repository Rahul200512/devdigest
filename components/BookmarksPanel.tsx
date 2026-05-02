"use client";

import { useEffect, useState } from "react";
import { getBookmarks, removeBookmark, type BookmarkItem } from "@/lib/storage";

const TYPE_COLOR: Record<string, string> = {
  github: "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400",
  hackernews: "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400",
  devto: "bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400",
};

const TYPE_LABEL: Record<string, string> = {
  github: "GitHub",
  hackernews: "HackerNews",
  devto: "dev.to",
};

export default function BookmarksPanel() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);

  useEffect(() => {
    setBookmarks(getBookmarks());
  }, []);

  const handleRemove = (id: string) => {
    removeBookmark(id);
    setBookmarks(getBookmarks());
  };

  if (!bookmarks.length)
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-5xl mb-4">🔖</div>
        <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-2">No bookmarks yet</h3>
        <p className="text-sm text-zinc-400 dark:text-zinc-500 max-w-xs">
          Click the bookmark icon on any repo, story, or article to save it here. They stay forever.
        </p>
      </div>
    );

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          <span>🔖</span>
          {bookmarks.length} saved item{bookmarks.length !== 1 ? "s" : ""}
        </div>
      </div>
      {bookmarks.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-4 hover:border-zinc-300 dark:hover:border-zinc-600 transition-all group"
        >
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-0"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLOR[item.type]}`}>
                {TYPE_LABEL[item.type]}
              </span>
            </div>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
              {item.title}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{item.meta}</p>
          </a>
          <button
            onClick={() => handleRemove(item.id)}
            className="flex-shrink-0 p-1.5 rounded-lg text-zinc-300 dark:text-zinc-600 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Remove bookmark"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
