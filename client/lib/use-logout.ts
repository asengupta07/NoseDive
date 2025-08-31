"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@/lib/user-context"
import { performClientLogoutCleanup } from "@/lib/utils"
import { useQueryClient } from "@tanstack/react-query"
import { useDisconnect } from "wagmi"

export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { setUser } = useUser()
  const { disconnectAsync } = useDisconnect()
  const [loading, setLoading] = useState(false)

  const logout = useCallback(async () => {
    if (loading) return
    setLoading(true)
    try {
      // Server-side cookie/session cleanup
      await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
        credentials: "include",
        headers: { "Accept": "application/json" },
      }).catch(() => {})

      // Client-side cleanup regardless of server outcome
      performClientLogoutCleanup()

      // Clear react-query caches
      try { queryClient.clear() } catch {}

      // Disconnect wallets
      try { await disconnectAsync?.() } catch {}

      // Clear user context and redirect
      setUser(null)
      router.replace("/")
    } finally {
      setLoading(false)
    }
  }, [disconnectAsync, queryClient, router, setUser, loading])

  return { logout, loading }
}


