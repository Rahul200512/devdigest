export interface BookmarkItem {
  id: string;
  type: "github" | "hackernews" | "devto";
  title: string;
  url: string;
  meta: string;
  savedAt: number;
}

const BOOKMARKS_KEY = "devdigest_bookmarks";
const SEEN_KEY = "devdigest_seen";

export function getBookmarks(): BookmarkItem[] {
  try {
    return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function isBookmarked(id: string): boolean {
  return getBookmarks().some((b) => b.id === id);
}

export function toggleBookmark(item: BookmarkItem): boolean {
  const bookmarks = getBookmarks();
  const exists = bookmarks.findIndex((b) => b.id === item.id);
  if (exists >= 0) {
    bookmarks.splice(exists, 1);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    return false;
  } else {
    bookmarks.unshift(item);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    return true;
  }
}

export function markSeen(id: string): void {
  try {
    const seen: string[] = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
    if (!seen.includes(id)) {
      seen.push(id);
      if (seen.length > 500) seen.splice(0, seen.length - 500);
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    }
  } catch {}
}

export function isSeen(id: string): boolean {
  try {
    const seen: string[] = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
    return seen.includes(id);
  } catch {
    return false;
  }
}

export function getSeenIds(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

export function removeBookmark(id: string): void {
  const bookmarks = getBookmarks().filter((b) => b.id !== id);
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
}
