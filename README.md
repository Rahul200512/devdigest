# 🗞️ DevDigest

> **The real-time news & trending dashboard built for developers.**

Stop opening 5 tabs every morning. DevDigest pulls GitHub Trending, HackerNews top stories, and dev.to articles into one clean feed — updated every day automatically.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-devdigest--eight.vercel.app-indigo?logo=vercel)](https://devdigest-eight.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Features

- **🐙 GitHub Trending** — Today's top repos with star counts, language, and fork data. Filter by language (JavaScript, Python, Go, Rust, and more).
- **🔸 HackerNews** — Top 20 stories with scores, comment counts, and source domains.
- **📝 dev.to** — Latest developer articles with cover images, tags, and reading time. Filter by language.
- **🔖 Bookmarks** — Save any repo, story, or article with one click. Stored in your browser forever — no login, no account.
- **✓ Seen tracking** — Items you've clicked get dimmed so you instantly spot what's new each day.
- **🔍 Search** — Filter any feed in real time. No extra API calls.
- **🔄 Refresh** — Fresh data on demand without reloading the page.
- **🌙 Dark mode** — Toggle with one click, preference saved.
- **📱 Fully responsive** — Works on mobile, tablet, and desktop.

---

## How it works

All data comes from **100% free, permanent public APIs** — no keys required, no paid tiers, no expiry:

| Source | API | Updates |
|--------|-----|---------|
| GitHub Trending | HTML scraping of `github.com/trending` | Daily |
| HackerNews | [Firebase REST API](https://hacker-news.firebaseio.com/v0/) | Live |
| dev.to | [dev.to public API](https://dev.to/api) | Live |

User preferences (language filter, dark mode, bookmarks, seen items) are stored in **localStorage** — no backend, no database, no user data collected.

---

## Tech Stack

- **Framework** — Next.js 16 (App Router)
- **Language** — TypeScript
- **Styling** — Tailwind CSS v4
- **HTML parsing** — Cheerio (for GitHub trending scraper)
- **Deployment** — Vercel (free tier)

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/devdigest.git
cd devdigest

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploy

One command to deploy to Vercel for free:

```bash
npx vercel
```

---

## Project Structure

```
devdigest/
├── app/
│   ├── page.tsx              # Main dashboard
│   ├── layout.tsx
│   └── api/
│       ├── github/route.ts   # GitHub trending scraper
│       ├── hackernews/route.ts
│       └── devto/route.ts
├── components/
│   ├── TrendingRepos.tsx     # GitHub feed
│   ├── HackerNewsFeed.tsx    # HN feed
│   ├── DevToFeed.tsx         # dev.to feed
│   ├── BookmarksPanel.tsx    # Saved items
│   └── LanguageFilter.tsx    # Language chips
└── lib/
    ├── storage.ts            # localStorage (bookmarks, seen)
    └── utils.ts              # Formatters
```

---

## Author

**Rahul Reddy Avula** · [LinkedIn](https://www.linkedin.com/in/rahul-reddy-avula-37572b328/) · [GitHub](https://github.com/Rahul200512)

---

## License

MIT — free to use, modify, and distribute.
