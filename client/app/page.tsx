"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/header";
import PulsingCircle from "@/components/pulsing-circle";
import DarkVeil from "@/components/DarkVeil/DarkVeil";
import { useUser } from "@/lib/user-context";

export default function NoseDiveLanding() {
  const router = useRouter();
  const { user, isInitialized } = useUser();

  // Redirect users based on their status
  useEffect(() => {
    if (isInitialized) {
      if (user?.isOnboarded) {
        router.push('/feed');
      } else if (user && !user.isOnboarded) {
        router.push('/onboarding');
      }
    }
  }, [isInitialized, user, router]);

  return (
    <>
      <div
        style={{
          width: "100%",
          height: "100vh",
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: -1000,
        }}
      >
        <DarkVeil />
      </div>
      <Header />
      <main className="absolute bottom-8 left-8 z-20 max-w-5xl  py-20">
        <div className="text-left">
          <div
            className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 backdrop-blur-sm mb-4 relative"
            style={{
              filter: "url(#glass-effect)",
            }}
          >
            <div className="absolute top-0 left-1 right-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full" />
            <span className="text-white/90 text-lg font-light relative z-10">
              🚀 Powered by 0xGasless
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-7xl md:text-8xl md:leading-20 tracking-tight font-light text-white mb-6">
            <span className="font-medium italic instrument">NoseDive</span>
            <br />
            <span className="font-light tracking-tight text-white">
              Web3 Social dApp
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg font-light text-white/70 mb-8 leading-relaxed">
            NoseDive is a Web3 social dApp built on Avalanche, where reputation
            is currency — every interaction earns you stars, tips, and trust.
            Post, connect, and grow your onchain reputation score, unlocking
            rewards, perks, and financial opportunities.
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-4 flex-wrap">
            <button className="px-12 py-5 rounded-full bg-transparent border border-white/30 text-white font-normal text-lg transition-all duration-200 hover:bg-white/10 hover:border-white/50 cursor-pointer">
              Learn More
            </button>
            <a
              href="/feed"
              className="px-12 py-5 rounded-full bg-white text-black font-normal text-lg transition-all duration-200 hover:bg-white/90 cursor-pointer inline-block"
            >
              Join Beta
            </a>
            <a
              href="/chat"
              className="px-12 py-5 rounded-full bg-transparent border border-white/30 text-white font-normal text-lg transition-all duration-200 hover:bg-white/10 hover:border-white/50 cursor-pointer inline-block"
            >
              Try AI Chat
            </a>
          </div>
        </div>
      </main>
      <PulsingCircle />
    </>
  );
}
