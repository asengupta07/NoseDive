import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Gig } from "@/lib/models/Gig";

export async function GET(_request: NextRequest) {
  try {
    await connectToDatabase();
    const data = await Gig.find({ status: "OPEN" }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("Gigs GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, company, description, reward, status } = body ?? {};
    if (!title || !company) {
      return NextResponse.json({ success: false, error: "title and company required" }, { status: 400 });
    }
    await connectToDatabase();
    const created = await Gig.create({ title, company, description: description ?? null, reward: reward ?? null, status: status ?? "OPEN" });
    return NextResponse.json({ success: true, gig: created });
  } catch (err: any) {
    console.error("Gigs POST error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


