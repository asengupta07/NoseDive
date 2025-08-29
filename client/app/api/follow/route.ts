import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Follow } from "@/lib/models/Follow";
import { User } from "@/lib/models/User";
import { UserReputation } from "@/lib/models/UserReputation";
import { Types } from "mongoose";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, followerId, targetHandle, targetWalletAddress, action } = body ?? {};

    await connectToDatabase();

    let followerObjectId: Types.ObjectId | null = null;
    if (followerId) {
      followerObjectId = new Types.ObjectId(followerId);
    } else if (walletAddress) {
      const user = await User.findOne({ walletAddress }).lean();
      if (!user) return NextResponse.json({ success: false, error: "Follower not found" }, { status: 404 });
      followerObjectId = new Types.ObjectId(String(user._id));
    } else {
      return NextResponse.json({ success: false, error: "walletAddress or followerId required" }, { status: 400 });
    }

    let targetUser = null as any;
    if (targetHandle) targetUser = await User.findOne({ handle: targetHandle }).lean();
    if (!targetUser && targetWalletAddress) targetUser = await User.findOne({ walletAddress: targetWalletAddress }).lean();
    if (!targetUser) return NextResponse.json({ success: false, error: "Target user not found" }, { status: 404 });

    const followDoc = { followerId: followerObjectId, followingId: new Types.ObjectId(String(targetUser._id)) };

    if (action === "unfollow") {
      await Follow.deleteOne(followDoc);
      return NextResponse.json({ success: true, following: false });
    }

    await Follow.updateOne(followDoc, { $set: followDoc }, { upsert: true });
    await UserReputation.updateOne(
      { userId: followDoc.followingId },
      { $inc: { score: 1 }, $setOnInsert: { level: 1 } },
      { upsert: true },
    );
    return NextResponse.json({ success: true, following: true });
  } catch (err: any) {
    console.error("Follow POST error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const handle = searchParams.get("handle");
    const walletAddress = searchParams.get("walletAddress");
    const list = searchParams.get("list"); // "followers" | "following"

    await connectToDatabase();

    let user = null as any;
    if (handle) user = await User.findOne({ handle }).lean();
    if (!user && walletAddress) user = await User.findOne({ walletAddress }).lean();
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    if (list === "followers") {
      const rows = await Follow.find({ followingId: user._id }).lean();
      const users = await User.find({ _id: { $in: rows.map((r: any) => r.followerId) } })
        .select("handle profilePicUrl walletAddress")
        .lean();
      return NextResponse.json({ success: true, users });
    }

    const rows = await Follow.find({ followerId: user._id }).lean();
    const users = await User.find({ _id: { $in: rows.map((r: any) => r.followingId) } })
      .select("handle profilePicUrl walletAddress")
      .lean();
    return NextResponse.json({ success: true, users });
  } catch (err: any) {
    console.error("Follow GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


