"use client"

import { useEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAccount } from "wagmi"
import { useUser } from "@/lib/user-context"

export default function WalletSignIn() {
  const { address, isConnected } = useAccount()
  const { user, setUser } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const lastTriedFor = useRef<string | null>(null)

  useEffect(() => {
    const trySignIn = async (walletAddress: string) => {
      try {
        const res = await fetch(`/api/user?walletAddress=${walletAddress}`, { cache: "no-store" })
        if (!res.ok) return
        const data = await res.json()
        if (data?.success && data?.user) {
          const u = data.user as any
          const mapped = {
            handle: u.handle || "",
            bio: u.bio || "",
            profilePic: null,
            interests: Array.isArray(u.interests) ? [] : [],
            suggestedFollows: [],
            walletAddress: u.walletAddress,
            isOnboarded: !!u.isOnboarded,
            encryptionSalt: u.encryptionSalt || null,
          }
          setUser(mapped)
          if (mapped.isOnboarded && pathname?.startsWith("/onboarding")) {
            router.replace("/feed")
          }
        }
      } catch {}
    }

    if (!isConnected || !address) return
    if (user?.walletAddress === address) return
    if (lastTriedFor.current === address) return
    lastTriedFor.current = address
    void trySignIn(address)
  }, [address, isConnected, router, setUser, user?.walletAddress, pathname])

  return null
}


