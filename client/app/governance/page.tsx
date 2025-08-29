"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Vote } from "lucide-react";

export default function GovernancePage() {
  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Governance</h1>
          <p className="text-white/60">DAO governance coming soon. Reputation-weighted voting.</p>
        </div>
        <Badge className="bg-white/10 text-white border-white/20">Alpha</Badge>
      </div>

      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardHeader className="pb-2"><span className="text-white/70">Upcoming</span></CardHeader>
        <CardContent className="space-y-3 text-white/80">
          <div>• Proposal creation gated by reputation thresholds</div>
          <div>• Gasless voting with assistant verification</div>
          <div>• Reward multipliers for consistent voters</div>
          <Button className="mt-2 bg-white/10 text-white hover:bg-white/20" disabled>
            Get Notified
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}


