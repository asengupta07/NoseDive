import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongoose'
import { Interest } from '@/lib/models/Interest'
import { User } from '@/lib/models/User'
import { z } from 'zod'

const OnboardingSchema = z.object({
  handle: z.string().min(3),
  bio: z.string().optional().nullable(),
  profilePicUrl: z.string().url().optional().nullable(),
  walletAddress: z.string().min(1),
  // no longer store agent private key server-side
  privateKey: z.string().optional().nullable(),
  encryptionSalt: z.string().min(8),
  interests: z.array(z.string()).default([]),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = OnboardingSchema.parse(body)

    await connectToDatabase()

    // Upsert interests and collect ids
    const interestIds: string[] = []
    for (const name of parsed.interests) {
      const interest = await Interest.findOneAndUpdate(
        { name },
        { $setOnInsert: { name } },
        { new: true, upsert: true }
      ).lean()
      if (interest && interest._id) interestIds.push(String(interest._id))
    }

    // Enforce .avax.nd suffix on handle
    const normalizedHandle = parsed.handle.endsWith('.avax.nd')
      ? parsed.handle
      : `${parsed.handle}.avax.nd`

    // Upsert user by normalized handle
    const user = await User.findOneAndUpdate(
      { handle: normalizedHandle },
      {
        $set: {
          bio: parsed.bio ?? null,
          profilePicUrl: parsed.profilePicUrl ?? null,
          walletAddress: parsed.walletAddress,
          isOnboarded: true,
          interests: interestIds,
          encryptionSalt: parsed.encryptionSalt,
        },
        $setOnInsert: { handle: normalizedHandle },
      },
      { new: true, upsert: true }
    )
      .populate('interests')
      .lean()

    return NextResponse.json({ success: true, user })
  } catch (err: any) {
    console.error('Onboarding error', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
}


