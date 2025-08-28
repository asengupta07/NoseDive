import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongoose'
import { User } from '@/lib/models/User'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const walletAddress = searchParams.get('walletAddress')

    if (!walletAddress) {
      return NextResponse.json({ success: false, error: 'walletAddress is required' }, { status: 400 })
    }

    await connectToDatabase()
    const user = await User.findOne({ walletAddress }).lean()
    return NextResponse.json({ success: true, user })
  } catch (err: any) {
    console.error('Fetch user error', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}


