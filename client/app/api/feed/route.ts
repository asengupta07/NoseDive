import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/lib/models/User";
import { Follow } from "@/lib/models/Follow";
import { Post } from "@/lib/models/Post";
import { Reaction } from "@/lib/models/Reaction";
import { PostMedia } from "@/lib/models/PostMedia";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("walletAddress");
    const limitParam = searchParams.get("limit");
    const beforeParam = searchParams.get("before");
    const limit = Math.min(Number(limitParam ?? 20) || 20, 50);

    await connectToDatabase();

    let authorIds: any[] = [];
    if (walletAddress) {
      const user = await User.findOne({ walletAddress }).lean();
      if (user) {
        const follows = await Follow.find({ followerId: user._id }).select("followingId").lean();
        authorIds = [String(user._id), ...follows.map((f: any) => String(f.followingId))];
      }
    }

    const query: Record<string, any> = {};
    if (authorIds.length > 0) {
      query.authorId = { $in: authorIds };
    }
    if (beforeParam) {
      query.createdAt = { $lt: new Date(beforeParam) };
    }
    // Show only root posts in the feed (exclude replies)
    query.replyToId = null;

    const posts = await Post.find(query).sort({ createdAt: -1 }).limit(limit).lean();

    const postIds = posts.map((p) => p._id);
    const [authors, media, reactionAgg] = await Promise.all([
      User.find({ _id: { $in: posts.map((p) => p.authorId) } })
        .select("handle profilePicUrl walletAddress")
        .lean(),
      PostMedia.find({ postId: { $in: postIds } }).lean(),
      Reaction.aggregate([
        { $match: { postId: { $in: postIds } } },
        { $group: { _id: "$postId", count: { $sum: 1 } } },
      ]),
    ]);

    const authorMap = new Map(authors.map((a: any) => [String(a._id), a]));
    const mediaMap = new Map<string, any[]>(postIds.map((id) => [String(id), []]));
    for (const m of media) {
      const key = String(m.postId);
      mediaMap.get(key)?.push(m);
    }
    const reactionMap = new Map(reactionAgg.map((r: any) => [String(r._id), r.count]));

    const data = posts.map((p) => ({
      ...p,
      author: authorMap.get(String(p.authorId)) || null,
      media: mediaMap.get(String(p._id)) || [],
      reactionCount: reactionMap.get(String(p._id)) || 0,
    }));

    return NextResponse.json({ success: true, data, nextCursor: posts.at(-1)?.createdAt ?? null });
  } catch (err: any) {
    console.error("Feed GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


