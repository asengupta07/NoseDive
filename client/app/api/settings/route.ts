import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { User } from "@/lib/models/User";
import { UserSettings } from "@/lib/models/UserSettings";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("walletAddress");
    if (!walletAddress) return NextResponse.json({ success: false, error: "walletAddress required" }, { status: 400 });
    await connectToDatabase();
    const user = await User.findOne({ walletAddress }).lean();
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    const settings = await UserSettings.findOne({ userId: user._id }).lean();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    console.error("Settings GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, defaultVisibility, language, emailNotifications, pushNotifications } = body ?? {};
    if (!walletAddress) return NextResponse.json({ success: false, error: "walletAddress required" }, { status: 400 });
    await connectToDatabase();
    const user = await User.findOne({ walletAddress }).lean();
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    const update: any = {};
    if (defaultVisibility) update.defaultVisibility = defaultVisibility;
    if (typeof language !== "undefined") update.language = language;
    if (typeof emailNotifications === "boolean") update.emailNotifications = emailNotifications;
    if (typeof pushNotifications === "boolean") update.pushNotifications = pushNotifications;
    const settings = await UserSettings.findOneAndUpdate(
      { userId: user._id },
      { $set: update, $setOnInsert: { userId: user._id } },
      { upsert: true, new: true },
    ).lean();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    console.error("Settings POST error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


