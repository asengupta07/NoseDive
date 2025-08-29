"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, TrendingUp, Info, Trophy, ArrowUpRight, Wallet } from "lucide-react";
import { fetchLeaderboard } from "@/lib/social";
import { useUser } from "@/lib/user-context";

type ScoreBreakdown = {
  label: string;
  value: number;
  delta: string;
};

export default function ReputationDashboardPage() {
  const [score, setScore] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [rank, setRank] = useState<number | null>(null);
  const [breakdown, setBreakdown] = useState<ScoreBreakdown[]>([]);
  const { user } = useUser();

  useEffect(() => {
    // Placeholder: use leaderboard top as sample context
    fetchLeaderboard()
      .then((rows) => {
        if (rows && rows.length > 0) {
          if (user?.walletAddress) {
            const meIdx = rows.findIndex(r => r.user?.walletAddress?.toLowerCase() === user.walletAddress?.toLowerCase());
            if (meIdx >= 0) {
              setScore(rows[meIdx].score);
              setLevel(rows[meIdx].level);
              setRank(meIdx + 1);
            } else {
              setScore(rows[0].score);
              setLevel(rows[0].level);
              setRank(1);
            }
          } else {
            setScore(rows[0].score);
            setLevel(rows[0].level);
            setRank(1);
          }
        }
      })
      .catch(() => {});

    (async () => {
      if (!user?.walletAddress) return;
      const url = new URL("/api/reputation/breakdown", window.location.origin);
      url.searchParams.set("walletAddress", user.walletAddress);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const json = await res.json();
      if (json.success) setBreakdown(json.data || []);
    })().catch(() => {});
  }, [user?.walletAddress]);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Reputation</h1>
          <p className="text-white/60">Transparent scoring across social, gigs, and tips.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">
            <Star className="w-3 h-3 mr-1" /> Level {level}
          </Badge>
          {rank && (
            <Badge className="bg-white/10 text-white border-white/20">Rank #{rank}</Badge>
          )}
        </div>
      </div>

      {/* Score Header */}
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-7 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-white/70">Reputation Score</span>
              <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10">
                <Info className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-6">
              <div>
                <div className="text-6xl text-white font-light">{score}</div>
                <div className="text-white/60">Composite across activities</div>
              </div>
              <div className="ml-auto flex items-center gap-2 text-green-400">
                <TrendingUp className="w-4 h-4" />
                <span>+7.8% last 30d</span>
              </div>
            </div>
            {/* Mini bars placeholder */}
            <div className="mt-6 grid grid-cols-12 gap-1 h-16">
              {Array.from({ length: 48 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-purple-400/20 rounded-sm"
                  style={{ height: `${8 + ((i * 13) % 40)}%` }}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-5 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Badges</span>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {["Verified", "Top Earner", "Contributor", "Mentor"].map((b) => (
              <Badge key={b} className="bg-purple-400/20 text-purple-200 border-purple-400/30">{b}</Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-8 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Score Breakdown</span>
          </CardHeader>
          <CardContent className="space-y-4">
            {breakdown.map((b, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-48 text-white/80">{b.label}</div>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400" style={{ width: `${Math.min(100, b.value)}%` }} />
                </div>
                <div className="w-16 text-right text-white/70">{b.value}</div>
                <div className="w-16 text-green-400 text-right">{b.delta}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-4 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Milestones</span>
          </CardHeader>
          <CardContent className="space-y-3">
            {["100 Score", "Level 5", "10 Gigs", "100 Tips"].map((m, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  <span className="text-white/80 text-sm">{m}</span>
                </div>
                <Badge className="bg-white/10 text-white border-white/20">Unlocked</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button className="bg-white/10 border-white/20 text-white hover:bg-white/20">
          <Wallet className="w-4 h-4 mr-2" />
          Monetize Reputation
        </Button>
        <Button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white hover:from-purple-500 hover:to-pink-500">
          View Earning Opportunities
          <ArrowUpRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}


