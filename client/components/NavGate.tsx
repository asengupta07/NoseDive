"use client"

import { usePathname } from "next/navigation"
import Navbar from "@/components/navbar"

export default function NavGate() {
  const pathname = usePathname()
  const hide = pathname === "/" || pathname.startsWith("/chat")
  if (hide) return null
  return <Navbar />
}


