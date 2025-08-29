"use client"

import { useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, CheckCircle2, Target } from "lucide-react";

export default function QuestsPage() {
  const quests = useMemo(() => ([
    { id: "q1", title: "Complete your profile", reward: "+10 REP", progress: 100, status: "DONE" },
    { id: "q2", title: "Post your first update", reward: "+5 REP", progress: 60, status: "IN_PROGRESS" },
    { id: "q3", title: "Tip someone helpful", reward: "+3 REP", progress: 0, status: "LOCKED" },
    { id: "q4", title: "Complete a community gig", reward: "+20 REP", progress: 0, status: "LOCKED" },
  ]), []);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Quests & Rewards</h1>
          <p className="text-white/60">Level up your reputation and unlock perks.</p>
        </div>
        <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">
          <Star className="w-3 h-3 mr-1" /> Level 3
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quests.map((q) => (
          <Card key={q.id} className="bg-white/5 border-white/10 backdrop-blur-xl">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="text-white font-medium">{q.title}</div>
                <Badge className={`${q.status === "DONE" ? "bg-green-500/20 text-green-300 border-green-500/30" : q.status === "IN_PROGRESS" ? "bg-blue-500/20 text-blue-300 border-blue-500/30" : "bg-white/10 text-white border-white/20"}`}>{q.status.replace("_", " ")}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-white/60 text-sm mb-3">Reward: {q.reward}</div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full ${q.status === "DONE" ? "bg-green-400" : "bg-gradient-to-r from-purple-400 to-pink-400"}`} style={{ width: `${q.progress}%` }} />
              </div>
              <div className="flex items-center justify-end gap-2 mt-3">
                {q.status === "DONE" ? (
                  <Button className="bg-white/10 text-white hover:bg-white/20" size="sm">
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Claimed
                  </Button>
                ) : q.status === "IN_PROGRESS" ? (
                  <Button className="bg-white/10 text-white hover:bg-white/20" size="sm">
                    <Target className="w-4 h-4 mr-2" /> Continue
                  </Button>
                ) : (
                  <Button className="bg-white/10 text-white hover:bg-white/20" size="sm" disabled>
                    Locked
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardHeader className="pb-2"><span className="text-white/70">Milestones</span></CardHeader>
        <CardContent className="flex gap-3 flex-wrap">
          {["First Gig", "Top 10%", "100 Tips", "OG"].map((m) => (
            <Badge key={m} className="bg-purple-400/20 text-purple-200 border-purple-400/30">
              <Trophy className="w-3 h-3 mr-1" /> {m}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


