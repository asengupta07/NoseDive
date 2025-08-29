"use client"

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { fetchFeed, type FeedItem } from "@/lib/social";
import { useUser } from "@/lib/user-context";

export default function ProfilePage() {
  const params = useParams<{ handle: string }>();
  const { user } = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<FeedItem[]>([]);
  const [following, setFollowing] = useState<boolean>(false);

  useEffect(() => {
    const load = async () => {
      const u = await fetch(`/api/user?walletAddress=${encodeURIComponent(user?.walletAddress ?? "")}`).then((r) => r.json()).catch(() => null);
      const profileRes = await fetch(`/api/user?walletAddress=${encodeURIComponent(u?.user?.walletAddress ?? "")}`).then((r) => r.json()).catch(() => null);
      setProfile(profileRes?.user ?? null);
    };
    // Minimal placeholder: in real app we'd fetch by handle; reusing wallet-based endpoint
    load().catch(console.error);
  }, [params?.handle, user?.walletAddress]);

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
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
        <CardContent className="p-6 flex items-center gap-4">
          <Avatar className="w-16 h-16 ring-2 ring-white/10">
            <AvatarImage src={profile?.profilePicUrl || "/placeholder.svg"} />
            <AvatarFallback className="bg-white/10 text-white">{profile?.handle?.[0] ?? "?"}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="text-white text-xl font-medium">{profile?.handle ?? params?.handle}</div>
            <div className="text-white/70">{profile?.bio ?? ""}</div>
          </div>
          <Button className="bg-white/10 border-white/20 text-white hover:bg-white/20" disabled>
            {following ? "Following" : "Follow"}
          </Button>
        </CardContent>
      </Card>

      {posts.map((p) => (
        <Card key={p._id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all">
          <CardHeader className="pb-2 text-white">{new Date(p.createdAt).toLocaleString()}</CardHeader>
          <CardContent className="text-white/90">{p.contentText}</CardContent>
        </Card>
      ))}

      {posts.length === 0 && (
        <div className="text-white/70">No posts yet.</div>
      )}
    </div>
  );
}


