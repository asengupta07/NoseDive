"use client";

import { useUser } from "@/lib/user-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { useLogout } from "@/lib/use-logout";

export default function Header() {
  const { user } = useUser();
  const { logout, loading } = useLogout();
  return (
    <header className="relative z-20 flex items-center justify-between p-8">
      {/* Logo */}
      <div className="flex items-center">
        {/* <svg
          fill="currentColor"
          viewBox="0 0 147 70"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="size-10 translate-x-[-0.5px] text-white"
        >
          <path d="M56 50.2031V14H70V60.1562C70 65.5928 65.5928 70 60.1562 70C57.5605 70 54.9982 68.9992 53.1562 67.1573L0 14H19.7969L56 50.2031Z"></path>
          <path d="M147 56H133V23.9531L100.953 56H133V70H96.6875C85.8144 70 77 61.1856 77 50.3125V14H91V46.1562L123.156 14H91V0H127.312C138.186 0 147 8.81439 147 19.6875V56Z"></path>
        </svg> */}
      </div>

      {/* Navigation */}
      <nav className="flex items-center space-x-4">
        <a
          href="#"
          className="text-white/80 hover:text-white text-base font-light px-6 py-3 rounded-full hover:bg-white/10 transition-all duration-200"
        >
          Features
        </a>
        <a
          href="#"
          className="text-white/80 hover:text-white text-base font-light px-6 py-3 rounded-full hover:bg-white/10 transition-all duration-200"
        >
          Pricing
        </a>
        <a
          href="#"
          className="text-white/80 hover:text-white text-base font-light px-6 py-3 rounded-full hover:bg-white/10 transition-all duration-200"
        >
          Docs
        </a>
      </nav>

      {/* User Menu or Get Started Button */}
      {user ? (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 ring-2 ring-white/10">
              <AvatarFallback className="bg-white/10 text-white text-sm">
                {user.handle ? (
                  user.handle.charAt(0).toUpperCase()
                ) : (
                  <User className="w-4 h-4" />
                )}
              </AvatarFallback>
            </Avatar>
            <span className="text-white/80 text-sm font-light">
              @{user.handle}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            disabled={loading}
            className="text-white/60 hover:text-white hover:bg-white/10"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <a
          href="/onboarding"
          className="px-8 py-3 rounded-full bg-white text-black font-normal text-base transition-all duration-300 hover:bg-white/90 cursor-pointer h-12 flex items-center"
        >
          Get Started
        </a>
      )}
    </header>
  );
}
