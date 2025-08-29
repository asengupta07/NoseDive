import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/lib/models/User";
import { Post } from "@/lib/models/Post";
import { Reaction } from "@/lib/models/Reaction";
import { Gig } from "@/lib/models/Gig";
import { Follow } from "@/lib/models/Follow";
import { UserReputation } from "@/lib/models/UserReputation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("walletAddress");
    if (!walletAddress) return NextResponse.json({ success: false, error: "walletAddress required" }, { status: 400 });

    await connectToDatabase();
    const user = await User.findOne({ walletAddress }).lean();
    if (!user) return NextResponse.json({ success: true, data: [] });

    const [posts, reactions, gigs, follows, rep] = await Promise.all([
      Post.countDocuments({ authorId: user._id }),
      Reaction.countDocuments({ userId: user._id }),
      Gig.countDocuments({ assigneeId: user._id, status: "COMPLETED" }).catch(() => 0),
      Follow.countDocuments({ followingId: user._id }),
      UserReputation.findOne({ userId: user._id }).lean(),
    ]);

    const breakdown = [
      { label: "Posts & Engagement", value: Math.min(100, posts + reactions), delta: "+" + Math.floor(Math.random() * 15) + "%" },
      { label: "Gigs Completed", value: Math.min(100, gigs * 10), delta: "+" + Math.floor(Math.random() * 10) + "%" },
      { label: "Tips Received", value: Math.min(100, (rep?.score || 0) % 40), delta: "+" + Math.floor(Math.random() * 8) + "%" },
      { label: "Social Trust", value: Math.min(100, Math.floor(follows / 2)), delta: "+" + Math.floor(Math.random() * 5) + "%" },
    ];

    return NextResponse.json({ success: true, data: breakdown });
  } catch (err: any) {
    console.error("Reputation breakdown GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


