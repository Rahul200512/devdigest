import { NextRequest, NextResponse } from "next/server";

export interface HNStory {
  id: number;
  title: string;
  url: string;
  score: number;
  by: string;
  time: number;
  descendants: number;
  domain: string;
}

const HN_BASE = "https://hacker-news.firebaseio.com/v0";

async function fetchItem(id: number): Promise<HNStory | null> {
  try {
    const res = await fetch(`${HN_BASE}/item/${id}.json`, {
      next: { revalidate: 600 },
    });
    const data = await res.json();
    if (!data || data.type !== "story" || data.deleted || data.dead) return null;
    const domain = data.url
      ? new URL(data.url).hostname.replace(/^www\./, "")
      : "news.ycombinator.com";
    return {
      id: data.id,
      title: data.title,
      url: data.url || `https://news.ycombinator.com/item?id=${data.id}`,
      score: data.score || 0,
      by: data.by || "",
      time: data.time || 0,
      descendants: data.descendants || 0,
      domain,
    };
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 30);

  try {
    const idsRes = await fetch(`${HN_BASE}/topstories.json`, {
      next: { revalidate: 600 },
    });
    const ids: number[] = await idsRes.json();
    const topIds = ids.slice(0, limit * 2);

    const items = await Promise.all(topIds.map(fetchItem));
    const stories = items.filter(Boolean).slice(0, limit) as HNStory[];

    return NextResponse.json({ stories });
  } catch (err) {
    console.error("HackerNews fetch error:", err);
    return NextResponse.json({ stories: [], error: "Failed to fetch" }, { status: 500 });
  }
}
