import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Post } from "@/lib/models/Post";
import { User } from "@/lib/models/User";
import { PostMedia } from "@/lib/models/PostMedia";
import { Reaction } from "@/lib/models/Reaction";
import { Types } from "mongoose";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    if (!id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 });

    await connectToDatabase();
    const postId = new Types.ObjectId(id);

    const root = await Post.findById(postId).lean();
    if (!root) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });

    const replies = await Post.find({ replyToId: postId }).sort({ createdAt: 1 }).lean();

    const all = [root, ...replies];
    const postIds = all.map((p) => p._id);

    const [authors, media, reactionAgg] = await Promise.all([
      User.find({ _id: { $in: all.map((p) => p.authorId) } }).select("handle profilePicUrl walletAddress").lean(),
      PostMedia.find({ postId: { $in: postIds } }).lean(),
      Reaction.aggregate([{ $match: { postId: { $in: postIds } } }, { $group: { _id: "$postId", count: { $sum: 1 } } }]),
    ]);

    const authorMap = new Map(authors.map((a: any) => [String(a._id), a]));
    const mediaMap = new Map<string, any[]>(postIds.map((pid) => [String(pid), []]));
    for (const m of media) mediaMap.get(String(m.postId))?.push(m);
    const reactionMap = new Map(reactionAgg.map((r: any) => [String(r._id), r.count]));

    const hydrate = (p: any) => ({
      ...p,
      author: authorMap.get(String(p.authorId)) || null,
      media: mediaMap.get(String(p._id)) || [],
      reactionCount: reactionMap.get(String(p._id)) || 0,
    });

    return NextResponse.json({ success: true, post: hydrate(root), replies: replies.map(hydrate) });
  } catch (err: any) {
    console.error("Post detail GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


