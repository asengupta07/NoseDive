import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/lib/models/User";
import { Notification } from "@/lib/models/Notification";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("walletAddress");
    const tab = searchParams.get("tab"); // ALL | MENTIONS | TIPS | GIGS
    const before = searchParams.get("before");
    const limit = Math.min(Number(searchParams.get("limit") || 30), 100);
    if (!walletAddress) {
      return NextResponse.json({ success: false, error: "walletAddress is required" }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.findOne({ walletAddress }).lean();
    if (!user) return NextResponse.json({ success: true, data: [] });

    const query: any = { userId: user._id };
    if (tab === "MENTIONS") query.type = "MENTION";
    if (tab === "TIPS") query.type = "TIP";
    if (tab === "GIGS") query.type = { $in: ["MESSAGE", "REPLY"] }; // Placeholder mapping
    if (before) query.createdAt = { $lt: new Date(before) };

    const data = await Notification.find(query).sort({ createdAt: -1 }).limit(limit).lean();
    return NextResponse.json({ success: true, data, nextCursor: data.at(-1)?.createdAt ?? null });
  } catch (err: any) {
    console.error("Notifications GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


