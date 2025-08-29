import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Post, PostVisibility } from "@/lib/models/Post";
import { User } from "@/lib/models/User";
import { PostMedia } from "@/lib/models/PostMedia";
import { Reaction } from "@/lib/models/Reaction";
import { UserReputation } from "@/lib/models/UserReputation";
import { Types } from "mongoose";

function encodeContentCidFromText(text: string): string {
  // Simple deterministic content CID placeholder for text-only posts
  const trimmed = text.trim();
  const base64 = Buffer.from(trimmed, "utf8").toString("base64");
  return `text:${base64.slice(0, 64)}`; // keep short
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const authorId = searchParams.get("authorId");
    const walletAddress = searchParams.get("walletAddress");
    const limitParam = searchParams.get("limit");
    const beforeParam = searchParams.get("before");

    const limit = Math.min(Number(limitParam ?? 20) || 20, 50);

    await connectToDatabase();

    let authorFilter: Types.ObjectId | null = null;
    if (authorId) {
      authorFilter = new Types.ObjectId(authorId);
    } else if (walletAddress) {
      const user = await User.findOne({ walletAddress }).lean();
      if (user) authorFilter = new Types.ObjectId(String(user._id));
    }

    const query: Record<string, any> = {};
    if (authorFilter) {
      query.authorId = authorFilter;
    }
    // If explicitly requesting replies for an author we still keep API flexible; otherwise default to roots unless walletAddress provided for profile page
    if (beforeParam) {
      query.createdAt = { $lt: new Date(beforeParam) };
    }
    // When neither authorId nor wallet filter is provided, default to roots for general browse/search purposes
    if (!authorId && !walletAddress) {
      query.replyToId = null;
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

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
    console.error("Posts GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      walletAddress,
      authorId,
      contentText,
      contentCid,
      visibility,
      media, // [{ cid, mimeType, width, height, sizeBytes }]
      replyToId,
    } = body ?? {};

    if (!walletAddress && !authorId) {
      return NextResponse.json(
        { success: false, error: "walletAddress or authorId is required" },
        { status: 400 },
      );
    }
    if (!contentText && !contentCid) {
      return NextResponse.json(
        { success: false, error: "contentText or contentCid is required" },
        { status: 400 },
      );
    }

    await connectToDatabase();

    let authorObjectId: Types.ObjectId | null = null;
    if (authorId) {
      authorObjectId = new Types.ObjectId(authorId);
    } else {
      const user = await User.findOne({ walletAddress }).lean();
      if (!user) {
        return NextResponse.json(
          { success: false, error: "User not found for walletAddress" },
          { status: 404 },
        );
      }
      authorObjectId = new Types.ObjectId(String(user._id));
    }

    const finalCid = contentCid || encodeContentCidFromText(String(contentText ?? ""));

    const created = await Post.create({
      authorId: authorObjectId,
      contentCid: finalCid,
      contentText: contentText ?? null,
      visibility: visibility && Object.values(PostVisibility).includes(visibility)
        ? visibility
        : PostVisibility.PUBLIC,
      replyToId: replyToId ? new Types.ObjectId(replyToId) : null,
    });

    if (Array.isArray(media) && media.length > 0) {
      const mediaDocs = media.map((m: any) => ({
        postId: created._id,
        cid: m.cid,
        mimeType: m.mimeType ?? null,
        width: m.width ?? null,
        height: m.height ?? null,
        sizeBytes: m.sizeBytes ?? null,
      }));
      await PostMedia.insertMany(mediaDocs);
    }

    // Reputation: posting grants small score
    await UserReputation.updateOne(
      { userId: authorObjectId },
      { $inc: { score: 2 }, $setOnInsert: { level: 1 } },
      { upsert: true },
    );

    const full = await Post.findById(created._id).lean();
    return NextResponse.json({ success: true, post: full });
  } catch (err: any) {
    console.error("Posts POST error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


