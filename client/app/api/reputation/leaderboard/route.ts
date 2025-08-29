import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/lib/models/User";
import { UserReputation } from "@/lib/models/UserReputation";

export async function GET(_request: NextRequest) {
  try {
    await connectToDatabase();

    const reps = await UserReputation.find({}).sort({ score: -1 }).limit(100).lean();
    const users = await User.find({ _id: { $in: reps.map((r: any) => r.userId) } })
      .select("handle profilePicUrl walletAddress")
      .lean();
    const userMap = new Map(users.map((u: any) => [String(u._id), u]));

    const data = reps.map((r: any) => ({
      user: userMap.get(String(r.userId)) || null,
      score: r.score,
      level: r.level,
      updatedAt: r.updatedAt,
    }));

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("Leaderboard GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


