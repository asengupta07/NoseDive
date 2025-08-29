import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongoose'
import { Interest } from '@/lib/models/Interest'
import { User } from '@/lib/models/User'
import { z } from 'zod'
import { Types } from 'mongoose'

const ProgressiveUpdateSchema = z.object({
  step: z.number().min(1).max(8),
  walletAddress: z.string().min(1).optional(),
  handle: z.string().min(3).optional(),
  bio: z.string().optional().nullable(),
  profilePicUrl: z.string().url().optional().nullable(),
  interests: z.array(z.string()).optional(),
  isOnboarded: z.boolean().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = ProgressiveUpdateSchema.parse(body)

    await connectToDatabase()

    // Find user by wallet address or handle
    let user = null
    if (parsed.walletAddress) {
      user = await User.findOne({ walletAddress: parsed.walletAddress })
    }
    
    if (!user && parsed.handle) {
      const normalizedHandle = parsed.handle.endsWith('.avax.nd')
        ? parsed.handle
        : `${parsed.handle}.avax.nd`
      user = await User.findOne({ handle: normalizedHandle })
    }

    // If no user found, create one
    if (!user) {
      if (!parsed.walletAddress) {
        return NextResponse.json(
          { success: false, error: 'Wallet address is required for new users' },
          { status: 400 }
        )
      }

      user = new User({
        walletAddress: parsed.walletAddress,
        handle: parsed.handle ? (parsed.handle.endsWith('.avax.nd') ? parsed.handle : `${parsed.handle}.avax.nd`) : null,
        bio: parsed.bio || null,
        profilePicUrl: parsed.profilePicUrl || null,
        interests: [],
        isOnboarded: parsed.isOnboarded || false,
        currentStep: parsed.step,
      })
    } else {
      // Update existing user
      if (parsed.handle) {
        const normalizedHandle = parsed.handle.endsWith('.avax.nd')
          ? parsed.handle
          : `${parsed.handle}.avax.nd`
        user.handle = normalizedHandle
      }
      
      if (parsed.bio !== undefined) user.bio = parsed.bio
      if (parsed.profilePicUrl !== undefined) user.profilePicUrl = parsed.profilePicUrl
      if (parsed.walletAddress) user.walletAddress = parsed.walletAddress
      if (parsed.isOnboarded !== undefined) user.isOnboarded = parsed.isOnboarded
      
      user.currentStep = parsed.step
    }

    // Handle interests if provided
    if (parsed.interests && parsed.interests.length > 0) {
      const interestIds: Types.ObjectId[] = []
      for (const name of parsed.interests) {
        const interest = await Interest.findOneAndUpdate(
          { name },
          { $setOnInsert: { name } },
          { new: true, upsert: true }
        ).lean()
        if (interest && interest._id) interestIds.push(new Types.ObjectId(String(interest._id)))
      }
      user.interests = interestIds
    }

    await user.save()

    return NextResponse.json({ 
      success: true, 
      user: {
        ...user.toObject(),
        currentStep: user.currentStep
      }
    })
  } catch (err: any) {
    console.error('Progressive onboarding error', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const walletAddress = searchParams.get('walletAddress')
    const handle = searchParams.get('handle')

    if (!walletAddress && !handle) {
      return NextResponse.json(
        { success: false, error: 'Wallet address or handle is required' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    let user = null
    if (walletAddress) {
      user = await User.findOne({ walletAddress }).populate('interests').lean()
    } else if (handle) {
      const normalizedHandle = handle.endsWith('.avax.nd') ? handle : `${handle}.avax.nd`
      user = await User.findOne({ handle: normalizedHandle }).populate('interests').lean()
    }

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, user })
  } catch (err: any) {
    console.error('Get onboarding progress error', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
}
