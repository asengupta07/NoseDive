export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  [key: string]: any;
}

export interface FeedItem {
  _id: string;
  authorId: string;
  contentText?: string | null;
  contentCid: string;
  createdAt: string;
  author?: {
    handle: string;
    profilePicUrl?: string | null;
    walletAddress: string;
  } | null;
  media?: Array<{ cid: string; mimeType?: string | null; width?: number | null; height?: number | null }>;
  reactionCount?: number;
}

export async function fetchFeed(params: { walletAddress?: string; limit?: number; before?: string | null }) {
  const url = new URL("/api/feed", window.location.origin);
  if (params.walletAddress) url.searchParams.set("walletAddress", params.walletAddress);
  if (params.limit) url.searchParams.set("limit", String(params.limit));
  if (params.before) url.searchParams.set("before", params.before);
  const res = await fetch(url.toString(), { cache: "no-store" });
  const json = (await res.json()) as ApiResponse<FeedItem[]> & { nextCursor?: string | null };
  if (!json.success) throw new Error(json.error || "Failed to fetch feed");
  return json;
}

export async function createPost(params: { walletAddress?: string; authorId?: string; contentText?: string; visibility?: string; media?: any[]; replyToId?: string }) {
  const res = await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Failed to create post");
  return json.post as FeedItem;
}

export async function toggleReaction(params: { walletAddress?: string; userId?: string; postId: string; type: string }) {
  const res = await fetch("/api/reactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Failed to toggle reaction");
  return json as { toggledOn: boolean; count: number };
}

export interface LeaderboardRow {
  user: { handle: string; walletAddress: string; profilePicUrl?: string | null } | null;
  score: number;
  level: number;
  updatedAt: string;
}

export async function fetchLeaderboard() {
  const res = await fetch("/api/reputation/leaderboard", { cache: "no-store" });
  const json = (await res.json()) as ApiResponse<LeaderboardRow[]>;
  if (!json.success) throw new Error(json.error || "Failed to fetch leaderboard");
  return json.data ?? [];
}

export interface GigItem {
  _id: string;
  title: string;
  company: string;
  reward?: string | null;
  status: string;
  createdAt: string;
}

export async function fetchGigs() {
  const res = await fetch("/api/gigs", { cache: "no-store" });
  const json = (await res.json()) as ApiResponse<GigItem[]>;
  if (!json.success) throw new Error(json.error || "Failed to fetch gigs");
  return json.data ?? [];
}


