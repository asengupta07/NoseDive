import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Tag } from "@/lib/models/Tag";
import { PostTag } from "@/lib/models/PostTag";

export async function GET(_request: NextRequest) {
  try {
    await connectToDatabase();

    const counts = await PostTag.aggregate([
      { $group: { _id: "$tagId", threads: { $sum: 1 } } },
      { $sort: { threads: -1 } },
      { $limit: 24 },
    ]);

    const tagIds = counts.map((c: any) => c._id);
    const tags = await Tag.find({ _id: { $in: tagIds } }).lean();
    const tagMap = new Map(tags.map((t: any) => [String(t._id), t]));

    const categories = counts
      .map((c: any) => ({
        id: String(c._id),
        name: tagMap.get(String(c._id))?.name || "Unknown",
        threads: c.threads,
      }))
      .filter((c: any) => !!c.name);

    return NextResponse.json({ success: true, data: categories });
  } catch (err: any) {
    console.error("Explore summary GET error", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


