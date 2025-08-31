"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useUser } from "@/lib/user-context"
import { loadAgentPrivateKeyLocally } from "@/lib/secure-storage"
import AgentKeyModal from "@/components/AgentKeyModal"

export default function AgentKeyGate() {
  const { user } = useUser()
  const [needsKey, setNeedsKey] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const check = async () => {
      if (!user) { setNeedsKey(false); return }
      // Do not block onboarding flow
      if (pathname?.startsWith('/onboarding')) { setNeedsKey(false); return }

      // If no salt yet, prompt to create/import
      if (!user.encryptionSalt) { setNeedsKey(true); return }

      const pk = await loadAgentPrivateKeyLocally(user.encryptionSalt)
      setNeedsKey(!pk)
    }
    void check()
  }, [user, user?.encryptionSalt, pathname])

  return <AgentKeyModal open={needsKey} onClose={() => setNeedsKey(false)} />
}


