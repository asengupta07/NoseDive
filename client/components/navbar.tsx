"use client"

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/lib/user-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bot, Bell, LogOut } from "lucide-react";
import { useLogout } from "@/lib/use-logout";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`text-white/80 hover:text-white text-sm px-4 py-2 rounded-full transition-all ${
        active ? "bg-white/10 text-white" : "hover:bg-white/10"
      }`}
    >
      {label}
    </Link>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { user } = useUser();
  const { logout, loading } = useLogout();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/20 backdrop-blur-xl">
      <div className="max-w-[100rem] mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-white text-lg font-light">
              <span className="font-medium italic">NoseDive</span>
            </Link>
            <nav className="flex items-center gap-2">
              <NavLink href="/feed" label="Feed" />
              <NavLink href="/chat" label="Chat" />
              <NavLink href="/explore" label="Explore" />
              <NavLink href="/reputation" label="Reputation" />
              <NavLink href="/gigs" label="Gigs" />
              <NavLink href="/wallet" label="Wallet" />
              <NavLink href="/leaderboard" label="Leaderboard" />
              <NavLink href="/settings" label="Settings" />
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-white/70 hover:text-white hover:bg-white/10"
              onClick={() => router.push("/chat")}
              aria-label="Chat with Agent"
            >
              <Bot className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10" aria-label="Notifications" onClick={() => router.push("/notifications")}>
              <Bell className="w-5 h-5" />
            </Button>
            {user ? (
              <div className="flex items-center gap-3">
                <Link href={`/profile/${encodeURIComponent(user.handle)}`} className="flex items-center gap-2">
                  <Avatar className="w-8 h-8 ring-2 ring-white/20">
                    <AvatarImage src="/diverse-user-avatars.png" />
                    <AvatarFallback className="bg-white/10 text-white">
                      {user.handle ? user.handle.charAt(0).toUpperCase() : "You"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-white/80 text-sm hidden sm:inline">@{user.handle}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white hover:bg-white/10"
                  onClick={logout}
                  disabled={loading}
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <Link href="/onboarding" className="text-white/90 text-sm px-4 py-2 rounded-md bg-white/10 border border-white/20 hover:bg-white/20">
                Get Started
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}


