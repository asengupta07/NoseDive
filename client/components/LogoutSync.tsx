"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { attachLogoutBroadcastListener, performClientLogoutCleanup } from "@/lib/utils"
import { useUser } from "@/lib/user-context"

export default function LogoutSync() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { setUser } = useUser()

  useEffect(() => {
    const unsubscribe = attachLogoutBroadcastListener(() => {
      try { queryClient.clear() } catch {}
      performClientLogoutCleanup()
      setUser(null)
      router.replace("/")
    })
    return unsubscribe
  }, [queryClient, router, setUser])

  return null
}


