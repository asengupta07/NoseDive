"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/user-context";

type Settings = {
  defaultVisibility?: string;
  language?: string | null;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
}

export default function SettingsPage() {
  const { user } = useUser();
  const [settings, setSettings] = useState<Settings>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!user?.walletAddress) return;
      const url = new URL("/api/settings", window.location.origin);
      url.searchParams.set("walletAddress", user.walletAddress);
      const res = await fetch(url.toString());
      const json = await res.json();
      if (json.success) setSettings(json.settings ?? {});
    };
    load().catch(console.error);
  }, [user?.walletAddress]);

  const save = async () => {
    if (!user?.walletAddress) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: user.walletAddress, ...settings }),
      });
      const json = await res.json();
      if (json.success) setSettings(json.settings ?? {});
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-white text-2xl mb-4">Settings</h1>
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
        <CardHeader className="pb-2 text-white">Preferences</CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-white/80">Default Post Visibility</Label>
            <select
              className="bg-white/10 border-white/10 rounded-md px-3 py-2 text-white"
              value={settings.defaultVisibility ?? "PUBLIC"}
              onChange={(e) => setSettings((s) => ({ ...s, defaultVisibility: e.target.value }))}
            >
              <option value="PUBLIC">Public</option>
              <option value="FOLLOWERS">Followers</option>
              <option value="PRIVATE">Private</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label className="text-white/80">Language</Label>
            <Input
              placeholder="en"
              value={settings.language ?? ""}
              onChange={(e) => setSettings((s) => ({ ...s, language: e.target.value }))}
              className="bg-white/10 border-white/10 text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="emailNotifs"
              type="checkbox"
              checked={settings.emailNotifications ?? true}
              onChange={(e) => setSettings((s) => ({ ...s, emailNotifications: e.target.checked }))}
            />
            <Label htmlFor="emailNotifs" className="text-white/80">Email notifications</Label>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="pushNotifs"
              type="checkbox"
              checked={settings.pushNotifications ?? true}
              onChange={(e) => setSettings((s) => ({ ...s, pushNotifications: e.target.checked }))}
            />
            <Label htmlFor="pushNotifs" className="text-white/80">Push notifications</Label>
          </div>
          <div className="pt-2">
            <Button onClick={save} disabled={saving} className="bg-white/10 border-white/20 text-white hover:bg-white/20">
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


