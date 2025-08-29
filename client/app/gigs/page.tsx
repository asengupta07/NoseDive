"use client"

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchGigs, type GigItem } from "@/lib/social";

export default function GigsPage() {
  const [gigs, setGigs] = useState<GigItem[]>([]);
  useEffect(() => { fetchGigs().then(setGigs).catch(console.error); }, []);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const filtered = useMemo(() => gigs.filter(g => (status === "ALL" || g.status === status) && (g.title.toLowerCase().includes(q.toLowerCase()) || (g.company || "").toLowerCase().includes(q.toLowerCase()))), [gigs, q, status]);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Gigs Marketplace</h1>
          <p className="text-white/60">Companies post. Users complete. Reputation grows.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button className="bg-white/10 text-white hover:bg-white/20">Post a Gig</Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Input placeholder="Search gigs..." value={q} onChange={(e) => setQ(e.target.value)} className="bg-white/10 border-white/10 text-white" />
        <div className="flex items-center bg-white/10 border border-white/10 rounded-full p-1">
          {["ALL", "OPEN", "CLOSED"].map((s) => (
            <Button key={s} onClick={() => setStatus(s)} className={`px-4 py-1 rounded-full ${status === s ? "bg-white text-black" : "bg-transparent text-white/80 hover:text-white"}`}>{s}</Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((g) => (
          <Card key={g._id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="text-white font-medium truncate">
                  {g.title}
                  <span className="text-white/70"> · {g.company}</span>
                </div>
                <div className="text-xs text-white/60">{new Date(g.createdAt).toLocaleDateString()}</div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-white/80 mb-3 line-clamp-2">{(g as any).description || "Help the Avalanche community with targeted tasks and contributions."}</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-white/60">Reward</span>
                  <span className="px-2 py-1 rounded-md bg-gradient-to-r from-purple-400/20 to-pink-400/20 border border-purple-400/30 text-purple-200 text-sm">{g.reward ?? "TBD"}</span>
                </div>
                <Button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white hover:from-purple-500 hover:to-pink-500">
                  Apply
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-white/70">No gigs yet. Check back soon.</div>
      )}
    </div>
  );
}


