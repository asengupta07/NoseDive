"use client"

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { fetchFeed, type FeedItem } from "@/lib/social";
import { useUser } from "@/lib/user-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Gift, Wallet } from "lucide-react";

export default function ProfilePage() {
  const params = useParams<{ handle: string }>();
  const { user } = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<FeedItem[]>([]);
  const [following, setFollowing] = useState<boolean>(false);

  useEffect(() => {
    const load = async () => {
      if (!params?.handle) return;
      const res = await fetch(`/api/user/by-handle?handle=${encodeURIComponent(String(params.handle))}`);
      const json = await res.json();
      setProfile(json?.user ?? null);
    };
    load().catch(console.error);
  }, [params?.handle]);

  useEffect(() => {
    const loadPosts = async () => {
      if (!profile?._id) return;
      const url = new URL("/api/posts", window.location.origin);
      url.searchParams.set("authorId", String(profile._id));
      const res = await fetch(url.toString());
      const json = await res.json();
      if (json.success) setPosts(json.data ?? []);
    };
    loadPosts().catch(console.error);
  }, [profile?._id]);

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <Avatar className="w-20 h-20 ring-2 ring-white/10">
              <AvatarImage src={profile?.profilePicUrl || "/placeholder.svg"} />
              <AvatarFallback className="bg-white/10 text-white">{profile?.handle?.[0] ?? "?"}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="text-white text-2xl font-light truncate">{profile?.handle ?? params?.handle}</div>
                <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30"><Star className="w-3 h-3 mr-1" /> Lv --</Badge>
              </div>
              <div className="text-white/70 mt-1">{profile?.bio ?? ""}</div>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {['Creator','Avalanche','Design'].map((t) => (
                  <Badge key={t} className="bg-white/10 text-white border-white/20">{t}</Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button className="bg-white/10 text-white hover:bg-white/20" disabled>{following ? "Following" : "Follow"}</Button>
              <Button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white hover:from-purple-500 hover:to-pink-500">
                <Gift className="w-4 h-4 mr-2" /> Tip
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="text-white/60 text-sm">Reputation</div>
              <div className="text-white text-2xl font-light">--</div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="text-white/60 text-sm">Tips Received</div>
              <div className="text-white text-2xl font-light">--</div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="text-white/60 text-sm">Gigs Completed</div>
              <div className="text-white text-2xl font-light">--</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {posts.map((p) => (
        <Card key={p._id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="text-white/60 text-sm">{new Date(p.createdAt).toLocaleString()}</div>
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-400/20 text-purple-200 border-purple-400/30">Premium</Badge>
                <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30"><Star className="w-3 h-3 mr-1" /> +--</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="text-white/90">{p.contentText}</CardContent>
        </Card>
      ))}

      {posts.length === 0 && (
        <div className="text-white/70">No posts yet.</div>
      )}
    </div>
  );
}


