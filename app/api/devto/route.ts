import { NextRequest, NextResponse } from "next/server";

export interface DevToArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  cover_image: string | null;
  tag_list: string[];
  reading_time_minutes: number;
  public_reactions_count: number;
  comments_count: number;
  published_at: string;
  user: { name: string; profile_image: string };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get("tag") || "";
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 30);

  const params = new URLSearchParams({ per_page: String(limit), top: "7" });
  if (tag) params.set("tag", tag);

  try {
    const res = await fetch(`https://dev.to/api/articles?${params}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 900 },
    });

    if (!res.ok) throw new Error(`dev.to returned ${res.status}`);

    const data = await res.json();
    const articles: DevToArticle[] = data.map((a: any) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      url: a.url,
      cover_image: a.cover_image || a.social_image || null,
      tag_list: a.tag_list || [],
      reading_time_minutes: a.reading_time_minutes || 1,
      public_reactions_count: a.public_reactions_count || 0,
      comments_count: a.comments_count || 0,
      published_at: a.published_at,
      user: {
        name: a.user?.name || "Unknown",
        profile_image: a.user?.profile_image_90 || a.user?.profile_image || "",
      },
    }));

    return NextResponse.json({ articles });
  } catch (err) {
    console.error("dev.to fetch error:", err);
    return NextResponse.json({ articles: [], error: "Failed to fetch" }, { status: 500 });
  }
}
