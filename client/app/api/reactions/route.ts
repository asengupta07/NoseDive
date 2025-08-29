import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Reaction, ReactionType } from "@/lib/models/Reaction";
import { User } from "@/lib/models/User";
import { Post } from "@/lib/models/Post";
import { UserReputation } from "@/lib/models/UserReputation";
import { Types } from "mongoose";
import { Notification, NotificationType } from "@/lib/models/Notification";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, userId, postId, type } = body ?? {};

    if (!postId || !type) {
      return NextResponse.json({ success: false, error: "postId and type are required" }, { status: 400 });
    }
    if (!Object.values(ReactionType).includes(type)) {
      return NextResponse.json({ success: false, error: "Invalid reaction type" }, { status: 400 });
    }

    await connectToDatabase();

    let actorId: Types.ObjectId | null = null;
    if (userId) {
      actorId = new Types.ObjectId(userId);
    } else if (walletAddress) {
      const user = await User.findOne({ walletAddress }).lean();
      if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
      actorId = new Types.ObjectId(String(user._id));
    } else {
      return NextResponse.json({ success: false, error: "walletAddress or userId is required" }, { status: 400 });
    }

    const filter = { postId: new Types.ObjectId(postId), userId: actorId, type } as const;
    const existing = await Reaction.findOne(filter).lean();
    let toggledOn = false;
    if (existing) {
      await Reaction.deleteOne({ _id: existing._id });
    } else {
      await Reaction.create(filter);
      toggledOn = true;
    }

    const post = await Post.findById(postId).select("authorId").lean();
    if (post?.authorId) {
      const delta = toggledOn ? 1 : -1;
      await UserReputation.updateOne(
        { userId: post.authorId },
        { $inc: { score: delta }, $setOnInsert: { level: 1 } },
        { upsert: true },
      );

      // Emit notification to post author
      if (toggledOn) {
        try {
          await Notification.create({
            userId: post.authorId,
            type: NotificationType.REACTION,
            data: { postId, actorId },
          });
        } catch {}
      }
    }

    const count = await Reaction.countDocuments({ postId: new Types.ObjectId(postId) });
    return NextResponse.json({ success: true, toggledOn, count });
  } catch (err: any) {
    console.error("Reaction POST error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


