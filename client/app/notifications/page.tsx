"use client"

import { useEffect, useState } from "react";
import { useUser } from "@/lib/user-context";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, AtSign, Gift, Briefcase } from "lucide-react";

type Tab = "ALL" | "MENTIONS" | "TIPS" | "GIGS";

export default function NotificationsPage() {
  const [tab, setTab] = useState<Tab>("ALL");
  const { user, isInitialized } = useUser();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!isInitialized || !user?.walletAddress) return;
      const url = new URL("/api/notifications", window.location.origin);
      url.searchParams.set("walletAddress", user.walletAddress);
      if (tab !== "ALL") url.searchParams.set("tab", tab);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const json = await res.json();
      if (json.success) setItems(json.data || []);
    };
    load().catch(console.error);
  }, [tab, user?.walletAddress, isInitialized]);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Notifications</h1>
          <p className="text-white/60">Mentions, tips, and gig updates.</p>
        </div>
        <Badge className="bg-white/10 text-white border-white/20"><Bell className="w-3 h-3 mr-1" /> Inbox</Badge>
      </div>

      <div className="flex items-center bg-white/10 border border-white/10 rounded-full p-1 w-fit">
        {(["ALL", "MENTIONS", "TIPS", "GIGS"] as const).map((t) => (
          <Button key={t} onClick={() => setTab(t)} className={`px-4 py-1 rounded-full ${tab === t ? "bg-white text-black" : "bg-transparent text-white/80 hover:text-white"}`}>{t}</Button>
        ))}
      </div>

      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardHeader className="pb-2"><span className="text-white/70">Inbox</span></CardHeader>
        <CardContent className="space-y-3">
          {items.map((i, idx) => (
            <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all">
              <div className="flex items-center gap-3 text-white/80 text-sm">
                <div className="w-6 h-6 rounded-md bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white">
                  {i.type === 'MENTION' ? <AtSign className="w-4 h-4" /> : i.type === 'REACTION' ? <Gift className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                </div>
                <span>{i.data?.text ?? i.type}</span>
              </div>
              <div className="text-white/50 text-sm">{new Date(i.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


