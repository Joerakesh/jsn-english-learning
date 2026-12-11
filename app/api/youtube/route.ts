import { NextResponse } from "next/server";

function formatDuration(isoDuration: string) {
  const match = isoDuration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return "0:00";

  const hours = (match[1] || "").replace("H", "");
  const minutes = (match[2] || "").replace("M", "");
  const seconds = (match[3] || "").replace("S", "");

  let formatted = "";
  if (hours) formatted += `${hours}:`;
  formatted += `${hours && minutes.length === 1 ? "0" : ""}${minutes || "0"}:`;
  formatted += `${seconds.length === 1 ? "0" : ""}${seconds || "00"}`;

  return formatted;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchQuery = searchParams.get("q");

  const API_KEY = process.env.YOUTUBE_API_KEY;
  const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;

  if (!API_KEY || !CHANNEL_ID) {
    return NextResponse.json([], { status: 200 });
  }

  let searchUrl = `https://www.googleapis.com/youtube/v3/search?key=${API_KEY}&channelId=${CHANNEL_ID}&part=id&order=date&maxResults=15&type=video`;
  if (searchQuery) {
    searchUrl += `&q=${encodeURIComponent(searchQuery)}`;
  }

  try {
    const cacheOptions = searchQuery
      ? { cache: "no-store" }
      : { next: { revalidate: 3600 } };

    const searchRes = await fetch(searchUrl, cacheOptions as RequestInit);
    if (!searchRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch search" },
        { status: 502 },
      );
    }
    const searchData = await searchRes.json();

    const videoIds = (searchData.items || [])
      .map((item: any) => item.id?.videoId)
      .filter(Boolean)
      .join(",");

    if (!videoIds) return NextResponse.json([]);

    const videosUrl = `https://www.googleapis.com/youtube/v3/videos?key=${API_KEY}&id=${videoIds}&part=snippet,contentDetails`;
    const videosRes = await fetch(videosUrl, cacheOptions as RequestInit);
    if (!videosRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch details" },
        { status: 502 },
      );
    }

    const videosData = await videosRes.json();

    const formattedVideos = (videosData.items || []).map((video: any) => ({
      id: video.id,
      title: video.snippet.title,
      thumbnail:
        video.snippet.thumbnails?.high?.url ||
        video.snippet.thumbnails?.medium?.url ||
        "",
      publishedAt: video.snippet.publishedAt,
      duration: formatDuration(video.contentDetails?.duration || ""),
    }));

    formattedVideos.sort(
      (a: any, b: any) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

    return NextResponse.json(formattedVideos);
  } catch (error) {
    console.error("YouTube API Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
