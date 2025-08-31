import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { connectToDatabase } from "@/lib/mongoose"
import { User } from "@/lib/models/User"

const BodySchema = z.object({
  walletAddress: z.string().min(1),
  encryptionSalt: z.string().min(8),
})

export async function POST(req: NextRequest) {
  try {
    const json = await req.json()
    const body = BodySchema.parse(json)
    await connectToDatabase()
    const user = await User.findOneAndUpdate(
      { walletAddress: body.walletAddress },
      { $set: { encryptionSalt: body.encryptionSalt } },
      { new: true }
    ).lean()
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || String(e) }, { status: 400 })
  }
}


