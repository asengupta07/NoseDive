"use client"

import { useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, ArrowUpRight, ArrowDownLeft, Gift, Send, DollarSign } from "lucide-react";

export default function WalletPage() {
  const balances = useMemo(() => ([
    { symbol: "AVAX", amount: 12.45, usd: 448.32 },
    { symbol: "USDC", amount: 239.12, usd: 239.12 },
    { symbol: "NSTAR", amount: 1200, usd: 0 },
  ]), []);

  const transactions = useMemo(() => ([
    { id: "tx1", type: "RECEIVE", symbol: "AVAX", amount: 2.1, from: "0xabc...1234", time: "2h ago" },
    { id: "tx2", type: "SEND", symbol: "USDC", amount: 50, to: "@alice", time: "1d ago" },
    { id: "tx3", type: "TIP", symbol: "AVAX", amount: 0.25, to: "@bob", time: "3d ago" },
  ]), []);

  const tips = useMemo(() => ([
    { id: "tp1", from: "@satoshi", symbol: "AVAX", amount: 0.5, note: "Great post!", time: "5h ago" },
    { id: "tp2", from: "@avax", symbol: "USDC", amount: 5, note: "Thanks for the gig", time: "2d ago" },
  ]), []);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Wallet</h1>
          <p className="text-white/60">Gasless actions with assistant integration.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-white/10 text-white border-white/20">
            <Wallet className="w-3 h-3 mr-1" /> Avalanche C-Chain
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Balances */}
        <Card className="col-span-12 lg:col-span-7 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-white/70">Balances</span>
              <div className="flex items-center gap-2">
                <Button className="bg-white/10 text-white hover:bg-white/20" size="sm">
                  <ArrowDownLeft className="w-4 h-4 mr-2" /> Deposit
                </Button>
                <Button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white hover:from-purple-500 hover:to-pink-500" size="sm">
                  <Send className="w-4 h-4 mr-2" /> Send
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {balances.map((b) => (
                <div key={b.symbol} className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-white/60 text-sm">{b.symbol}</div>
                  <div className="text-white text-2xl font-light">{b.amount}</div>
                  <div className="text-white/50 text-sm">${b.usd.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="col-span-12 lg:col-span-5 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Quick Actions</span>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Button className="bg-white/10 text-white hover:bg-white/20">
              <Gift className="w-4 h-4 mr-2" /> Tip Someone
            </Button>
            <Button className="bg-white/10 text-white hover:bg-white/20">
              <DollarSign className="w-4 h-4 mr-2" /> Buy Credits
            </Button>
            <Button className="bg-white/10 text-white hover:bg-white/20">
              <ArrowUpRight className="w-4 h-4 mr-2" /> Cash Out
            </Button>
            <Button className="bg-white/10 text-white hover:bg-white/20">
              <Send className="w-4 h-4 mr-2" /> Pay for Gig
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Transactions */}
        <Card className="col-span-12 lg:col-span-7 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Transactions</span>
          </CardHeader>
          <CardContent className="space-y-3">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${t.type === "RECEIVE" ? "bg-green-400" : t.type === "SEND" ? "bg-red-400" : "bg-yellow-400"}`} />
                  <div className="text-white/80 text-sm">
                    {t.type === "RECEIVE" ? "Received" : t.type === "SEND" ? "Sent" : "Tip"} {t.amount} {t.symbol}
                  </div>
                </div>
                <div className="text-white/50 text-sm">{t.time}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Tips */}
        <Card className="col-span-12 lg:col-span-5 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Tips</span>
          </CardHeader>
          <CardContent className="space-y-3">
            {tips.map((tp) => (
              <div key={tp.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all">
                <div className="text-white/80 text-sm">
                  From <span className="text-white">{tp.from}</span> · {tp.amount} {tp.symbol}
                  <span className="text-white/50"> — {tp.note}</span>
                </div>
                <div className="text-white/50 text-sm">{tp.time}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


