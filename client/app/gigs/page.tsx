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
    <div className="max-w-4xl mx-auto p-6 space-y-4">
      <h1 className="text-white text-2xl mb-4">Avalanche Community Gigs</h1>
      <div className="flex gap-3 items-center">
        <Input placeholder="Search gigs..." value={q} onChange={(e) => setQ(e.target.value)} className="bg-white/10 border-white/10 text-white" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-white/10 border-white/10 rounded-md px-3 py-2 text-white">
          <option value="ALL">All</option>
          <option value="OPEN">Open</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>
      {filtered.map((g) => (
        <Card key={g._id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="text-white font-medium">{g.title} · <span className="text-white/70">{g.company}</span></div>
              <div className="text-sm text-white/60">{new Date(g.createdAt).toLocaleDateString()}</div>
            </div>
          </CardHeader>
          <CardContent className="text-white/80">
            <div className="flex items-center justify-between">
              <div>Reward: {g.reward ?? "TBD"}</div>
              <Button variant="outline" className="border-white/20 hover:bg-white/10 bg-transparent text-white">Apply (placeholder)</Button>
            </div>
          </CardContent>
        </Card>
      ))}
      {filtered.length === 0 && (
        <div className="text-white/70">No gigs yet. Check back soon.</div>
      )}
    </div>
  );
}


