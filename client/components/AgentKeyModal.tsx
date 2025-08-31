"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { generateSaltBase64, saveAgentPrivateKeyLocally } from "@/lib/secure-storage"
import { useUser } from "@/lib/user-context"

export default function AgentKeyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<"import" | "create">("import")
  const [privateKey, setPrivateKey] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, setUser } = useUser()

  if (!open) return null

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      let pk = privateKey.trim()
      if (mode === "create") {
        // lightweight client-side create; in production consider hardware wallets
        const bytes = crypto.getRandomValues(new Uint8Array(32))
        pk = `0x${Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("")}`
      }
      if (!pk) throw new Error("Private key is required")
      if (!pk.startsWith("0x")) pk = `0x${pk}`

      const salt = user?.encryptionSalt || generateSaltBase64()
      await saveAgentPrivateKeyLocally(pk, salt)

      // persist salt on user in context for future decrypt
      if (!user?.encryptionSalt) {
        setUser(user ? { ...user, encryptionSalt: salt } : user)
        // best-effort save to server if we have wallet address
        if (user?.walletAddress) {
          fetch('/api/user/salt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ walletAddress: user.walletAddress, encryptionSalt: salt }) }).catch(() => {})
        }
      }

      onClose()
    } catch (e: any) {
      setError(String(e?.message || e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-black/80 p-6 backdrop-blur-xl">
        <h2 className="text-white text-lg mb-2">Agent Private Key</h2>
        <p className="text-white/70 text-sm mb-4">Provide or create an agent private key to enable on-device agent features. This key is encrypted and stored in cookies on this device.</p>
        <div className="flex gap-2 mb-4">
          <Button variant={mode === "import" ? "default" : "ghost"} onClick={() => setMode("import")}>Import</Button>
          <Button variant={mode === "create" ? "default" : "ghost"} onClick={() => setMode("create")}>Create</Button>
        </div>
        {mode === "import" && (
          <div className="space-y-2 mb-4">
            <Label htmlFor="pk" className="text-white/80">Private Key</Label>
            <Input id="pk" value={privateKey} onChange={(e) => setPrivateKey(e.target.value)} placeholder="0x..." className="text-white" />
          </div>
        )}
        {error && <div className="text-red-400 text-sm mb-3">{error}</div>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading}>{loading ? "Saving..." : "Save"}</Button>
        </div>
      </div>
    </div>
  )
}


