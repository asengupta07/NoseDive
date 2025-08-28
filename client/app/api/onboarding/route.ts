import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const OnboardingSchema = z.object({
  handle: z.string().min(3),
  bio: z.string().optional().nullable(),
  profilePicUrl: z.string().url().optional().nullable(),
  walletAddress: z.string().min(1),
  privateKey: z.string().optional().nullable(),
  interests: z.array(z.string()).default([]),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = OnboardingSchema.parse(body)

    const interestRecords = await Promise.all(
      parsed.interests.map(async (name) =>
        prisma.interest.upsert({
          where: { name },
          create: { name },
          update: {},
        })
      )
    )

    const user = await prisma.user.upsert({
      where: { handle: parsed.handle },
      create: {
        handle: parsed.handle,
        bio: parsed.bio ?? null,
        profilePicUrl: parsed.profilePicUrl ?? null,
        walletAddress: parsed.walletAddress,
        privateKey: parsed.privateKey ?? null,
        isOnboarded: true,
        interests: {
          createMany: {
            data: interestRecords.map((i) => ({ interestId: i.id })),
            skipDuplicates: true,
          },
        },
      },
      update: {
        bio: parsed.bio ?? null,
        profilePicUrl: parsed.profilePicUrl ?? null,
        walletAddress: parsed.walletAddress,
        privateKey: parsed.privateKey ?? null,
        isOnboarded: true,
        interests: {
          deleteMany: {},
          createMany: {
            data: interestRecords.map((i) => ({ interestId: i.id })),
            skipDuplicates: true,
          },
        },
      },
      include: { interests: { include: { interest: true } } },
    })

    return NextResponse.json({ success: true, user })
  } catch (err: any) {
    console.error('Onboarding error', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 400 })
  }
}


