"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Plus } from "lucide-react";
import { fetchGigs, type GigItem } from "@/lib/social";

export default function CompanyDashboardPage() {
  const [form, setForm] = useState({ title: "", company: "", description: "", reward: "" });
  const [gigs, setGigs] = useState<GigItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchGigs().then(setGigs).catch(console.error); }, []);

  const publish = async () => {
    if (!form.title || !form.company) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/gigs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, status: "OPEN" }),
      });
      const json = await res.json();
      if (json.success) {
        setForm({ title: "", company: "", description: "", reward: "" });
        const updated = await fetchGigs();
        setGigs(updated);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Company Dashboard</h1>
          <p className="text-white/60">Post gigs, track applicants, and reward contributors.</p>
        </div>
        <Badge className="bg-white/10 text-white border-white/20"><Briefcase className="w-3 h-3 mr-1" /> Gigs</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Post a Gig */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2"><span className="text-white/70">Post a Gig</span></CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} className="bg-white/10 border-white/10 text-white" />
            <Input placeholder="Company" value={form.company} onChange={(e) => setForm(f => ({ ...f, company: e.target.value }))} className="bg-white/10 border-white/10 text-white" />
            <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} className="bg-white/10 border-white/10 text-white min-h-28" />
            <div className="flex items-center gap-3">
              <Input placeholder="Reward (AVAX/USDC)" value={form.reward} onChange={(e) => setForm(f => ({ ...f, reward: e.target.value }))} className="bg-white/10 border-white/10 text-white" />
              <Button onClick={publish} disabled={submitting || !form.title || !form.company} className="bg-gradient-to-r from-purple-400 to-pink-400 text-white hover:from-purple-500 hover:to-pink-500">
                <Plus className="w-4 h-4 mr-2" /> Publish
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Gigs */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2"><span className="text-white/70">Your Gigs</span></CardHeader>
          <CardContent className="space-y-3">
            {gigs.map((g) => (
              <div key={g._id} className="p-3 rounded-lg border border-white/10 bg-white/5">
                <div className="flex items-center justify-between">
                  <div className="text-white">{g.title} · <span className="text-white/70">{g.company}</span></div>
                  <Badge className="bg-white/10 text-white border-white/20">{g.status}</Badge>
                </div>
                <div className="text-white/60 text-sm">Reward: {g.reward ?? "TBD"}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


