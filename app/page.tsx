"use client";

import { useState, useEffect } from "react";
import TrendingRepos from "@/components/TrendingRepos";
import HackerNewsFeed from "@/components/HackerNewsFeed";
import DevToFeed from "@/components/DevToFeed";
import LanguageFilter from "@/components/LanguageFilter";
import BookmarksPanel from "@/components/BookmarksPanel";

type Tab = "github" | "hackernews" | "devto" | "bookmarks";

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: "github", label: "GitHub Trending", emoji: "🐙" },
  { id: "hackernews", label: "HackerNews", emoji: "🔸" },
  { id: "devto", label: "dev.to", emoji: "📝" },
  { id: "bookmarks", label: "Bookmarks", emoji: "🔖" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("github");
  const [lang, setLang] = useState("");
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("devdigest_lang") || "";
    const savedDark = localStorage.getItem("devdigest_dark") === "true";
    setLang(savedLang);
    setDark(savedDark);
  }, []);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("devdigest_dark", String(dark));
  }, [dark]);

  const handleLangChange = (l: string) => {
    setLang(l);
    localStorage.setItem("devdigest_lang", l);
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 transition-colors">
      {/* Nav */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-200 dark:border-zinc-700/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xl">🗞️</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-lg tracking-tight">DevDigest</span>
            <span className="hidden sm:inline text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
              Real-time dev feed
            </span>
          </div>

          {/* Search */}
          {activeTab !== "bookmarks" && (
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm bg-zinc-100 dark:bg-zinc-800 border border-transparent focus:border-zinc-300 dark:focus:border-zinc-600 rounded-lg outline-none text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 transition-colors"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            onClick={() => setDark((d) => !d)}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all flex-shrink-0"
            aria-label="Toggle dark mode"
          >
            {dark ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364-.707-.707M6.343 6.343l-.707-.707m12.728 0-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">Developer Feed</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm sm:text-base">
            GitHub trending, top HackerNews stories &amp; dev.to articles — all in one place.
          </p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl mb-6 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              }`}
            >
              <span>{tab.emoji}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Language filter — only for GitHub + dev.to */}
        {(activeTab === "github" || activeTab === "devto") && (
          <div className="mb-6">
            <LanguageFilter lang={lang} onLangChange={handleLangChange} />
          </div>
        )}

        {/* Feed */}
        <div>
          {activeTab === "github" && <TrendingRepos lang={lang} search={search} />}
          {activeTab === "hackernews" && <HackerNewsFeed search={search} />}
          {activeTab === "devto" && <DevToFeed lang={lang} search={search} />}
          {activeTab === "bookmarks" && <BookmarksPanel />}
        </div>
      </main>

      <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-700/60 py-8 text-center text-xs text-zinc-400 dark:text-zinc-600">
        <p className="mb-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Built by{" "}
          <a
            href="https://www.linkedin.com/in/rahul-reddy-avula-37572b328/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 font-semibold transition-colors"
          >
            Rahul Reddy Avula
          </a>
        </p>
        <p>
          Data from{" "}
          <a href="https://github.com/trending" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-600 dark:hover:text-zinc-400">GitHub</a>,{" "}
          <a href="https://news.ycombinator.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-600 dark:hover:text-zinc-400">HackerNews</a>,{" "}
          <a href="https://dev.to" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-600 dark:hover:text-zinc-400">dev.to</a>{" "}
          · Fresh data every day.
        </p>
      </footer>
    </div>
  );
}
