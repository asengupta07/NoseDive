"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { fetchLeaderboard, type LeaderboardRow } from "@/lib/social";

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  useEffect(() => { fetchLeaderboard().then(setRows).catch(console.error); }, []);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <h1 className="text-white text-3xl font-light">Reputation Leaderboard</h1>
      {rows.map((row, idx) => (
        <Card key={idx} className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 ring-2 ring-white/10">
                  <AvatarImage src={row.user?.profilePicUrl || "/placeholder.svg"} />
                  <AvatarFallback className="bg-white/10 text-white">{row.user?.handle?.[0] ?? "?"}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-white font-medium">{row.user?.handle ?? "unknown"}</div>
                  <div className="text-white/70 text-sm">{row.user?.walletAddress?.slice(0,6)}...{row.user?.walletAddress?.slice(-4)}</div>
                </div>
              </div>
              <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">#{idx + 1}</Badge>
            </div>
          </CardHeader>
          <CardContent className="text-white/80 grid grid-cols-3 gap-2">
            <div>Score: <span className="font-medium">{row.score}</span></div>
            <div>Level: <span className="font-medium">{row.level}</span></div>
            <div>Updated: <span className="font-medium">{new Date(row.updatedAt).toLocaleString()}</span></div>
          </CardContent>
        </Card>
      ))}
      {rows.length === 0 && (
        <div className="text-white/70">No entries yet.</div>
      )}
    </div>
  );
}


