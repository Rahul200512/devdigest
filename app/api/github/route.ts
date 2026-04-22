import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

export interface GithubRepo {
  author: string;
  name: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  url: string;
  todayStars: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lang = searchParams.get("lang") || "";
  const since = searchParams.get("since") || "daily";

  const url = `https://github.com/trending/${encodeURIComponent(lang)}?since=${since}`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      next: { revalidate: 1800 },
    });

    if (!res.ok) throw new Error(`GitHub returned ${res.status}`);

    const html = await res.text();
    const $ = cheerio.load(html);
    const repos: GithubRepo[] = [];

    $("article.Box-row").each((_, el) => {
      const anchor = $(el).find("h2 a");
      const href = anchor.attr("href") || "";
      const parts = href.replace(/^\//, "").split("/");
      const author = parts[0] || "";
      const name = parts[1] || "";

      const description = $(el).find("p").first().text().trim();

      const langEl = $(el).find('[itemprop="programmingLanguage"]');
      const language = langEl.text().trim();
      const langColorEl = $(el).find(".repo-language-color");
      const languageColor =
        langColorEl.css("background-color") ||
        langColorEl.attr("style")?.match(/background-color:\s*([^;]+)/)?.[1] ||
        "#ccc";

      const starsText = $(el)
        .find('a[href$="/stargazers"]')
        .first()
        .text()
        .trim()
        .replace(/,/g, "");
      const stars = parseInt(starsText, 10) || 0;

      const forksText = $(el)
        .find('a[href$="/forks"]')
        .first()
        .text()
        .trim()
        .replace(/,/g, "");
      const forks = parseInt(forksText, 10) || 0;

      const todayStars = $(el).find(".float-sm-right").text().trim();

      if (author && name) {
        repos.push({
          author,
          name,
          description,
          language,
          languageColor,
          stars,
          forks,
          url: `https://github.com/${author}/${name}`,
          todayStars,
        });
      }
    });

    return NextResponse.json({ repos }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("GitHub trending fetch error:", err);
    return NextResponse.json({ repos: [], error: "Failed to fetch" }, { status: 500 });
  }
}
