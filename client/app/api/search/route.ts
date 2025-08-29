import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/lib/models/User";
import { Post } from "@/lib/models/Post";
import { Gig } from "@/lib/models/Gig";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const type = searchParams.get("type") || "ALL"; // PEOPLE | POSTS | GIGS | ALL
    const limit = Math.min(Number(searchParams.get("limit") || 12), 50);
    const before = searchParams.get("before");

    await connectToDatabase();

    const results: Record<string, any[]> = { users: [], posts: [], gigs: [] };

    const like = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

    if (type === "ALL" || type === "PEOPLE") {
      results.users = await User.find(q ? { $or: [{ handle: like }, { bio: like }] } : {})
        .select("handle profilePicUrl walletAddress")
        .limit(limit)
        .lean();
    }
    if (type === "ALL" || type === "POSTS") {
      const postQuery: any = q ? { contentText: like } : {};
      // default to root posts (exclude replies) in search results
      postQuery.replyToId = null;
      if (before) postQuery.createdAt = { $lt: new Date(before) };
      results.posts = await Post.find(postQuery).sort({ createdAt: -1 }).limit(limit).lean();
    }
    if (type === "ALL" || type === "GIGS") {
      const gigQuery: any = q ? { $or: [{ title: like }, { company: like }] } : {};
      if (before) gigQuery.createdAt = { $lt: new Date(before) };
      results.gigs = await Gig.find(gigQuery).sort({ createdAt: -1 }).limit(limit).lean();
    }

    const nextCursor = (results.posts[results.posts.length - 1]?.createdAt || results.gigs[results.gigs.length - 1]?.createdAt) ?? null;
    return NextResponse.json({ success: true, data: results, nextCursor });
  } catch (err: any) {
    console.error("Search GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


