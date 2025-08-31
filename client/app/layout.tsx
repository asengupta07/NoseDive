import type React from "react";
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { Instrument_Serif } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/lib/user-context";
import { Providers } from "./providers";
import Navbar from "@/components/navbar";
import BackgroundLayer from "@/components/BackgroundLayer";
import LogoutSync from "@/components/LogoutSync";
import NavGate from "@/components/NavGate";
import WalletSignIn from "@/components/WalletSignIn";
import AgentKeyGate from "@/components/AgentKeyGate";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NoseDive",
  description: "Web3 Social dApp where reputation is currency",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${figtree.style.fontFamily};
  --font-sans: ${figtree.variable};
  --font-mono: ${GeistMono.variable};
  --font-instrument-serif: ${instrumentSerif.variable};
}
        `}</style>
      </head>
      <body
        className={`${figtree.variable} ${instrumentSerif.variable} bg-black`}
      >
        <UserProvider>
          <Providers>
            <BackgroundLayer />
            <LogoutSync />
            <WalletSignIn />
            <AgentKeyGate />
            <NavGate />
            {children}
          </Providers>
        </UserProvider>
      </body>
    </html>
  );
}
