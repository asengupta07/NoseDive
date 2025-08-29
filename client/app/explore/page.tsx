"use client"

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/lib/user-context";
import { createPost } from "@/lib/social";
import { Search, Plus, Reply, Star, MessageCircle } from "lucide-react";

export default function ExplorePage() {
  const [tab, setTab] = useState<"PEOPLE" | "POSTS" | "GIGS">("PEOPLE");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [gigs, setGigs] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const { user } = useUser();
  const [composer, setComposer] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [popular, setPopular] = useState<any[]>([]);
  const [replies, setReplies] = useState<Record<string, any[]>>({});
  const [activeReplyFor, setActiveReplyFor] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError(null);
      try {
        const url = new URL("/api/search", window.location.origin);
        url.searchParams.set("q", debouncedQ);
        url.searchParams.set("type", tab);
        const res = await fetch(url.toString(), { cache: "no-store" });
        const json = await res.json();
        if (json.success) {
          setUsers(json.data.users || []);
          setPosts(json.data.posts || []);
          setGigs(json.data.gigs || []);
          setCursor(json.nextCursor || null);
        } else { setError(json.error || 'Error'); }
      } catch (e: any) { setError(e.message); }
      finally { setLoading(false); }
    };
    load().catch(console.error);
  }, [debouncedQ, tab]);

  const loadMore = async () => {
    if (!cursor) return;
    setLoading(true);
    try {
      const url = new URL("/api/search", window.location.origin);
      url.searchParams.set("q", debouncedQ);
      url.searchParams.set("type", tab);
      url.searchParams.set("before", cursor);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        setUsers((u) => [...u, ...(json.data.users || [])]);
        setPosts((p) => [...p, ...(json.data.posts || [])]);
        setGigs((g) => [...g, ...(json.data.gigs || [])]);
        setCursor(json.nextCursor || null);
      }
    } finally { setLoading(false); }
  };

  // Auto-infinite scroll via IntersectionObserver (for POSTS/GIGS tabs which have cursors)
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target) return;
    const obs = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && cursor && !loading && (tab === "POSTS" || tab === "GIGS")) {
        loadMore();
      }
    }, { rootMargin: "200px 0px" });
    obs.observe(target);
    return () => obs.disconnect();
  }, [cursor, loading, tab, debouncedQ]);

  useEffect(() => {
    const loadSummary = async () => {
      const res = await fetch("/api/explore/summary", { cache: "no-store" });
      const json = await res.json();
      if (json.success) setCategories(json.data || []);
    };
    loadSummary().catch(console.error);
  }, []);

  // Popular threads and first replies (trust-weighted by reaction count)
  useEffect(() => {
    const loadPopular = async () => {
      const url = new URL("/api/posts", window.location.origin);
      url.searchParams.set("limit", "60");
      const res = await fetch(url.toString(), { cache: "no-store" });
      const json = await res.json();
      if (!json.success) return;
      const all = (json.data || []) as any[];
      const base = all.filter((p) => !p.replyToId);
      const top = [...base].sort((a, b) => (b.reactionCount || 0) - (a.reactionCount || 0)).slice(0, 5);
      setPopular(top);
      const map: Record<string, any[]> = {};
      for (const p of top) {
        map[String(p._id)] = all.filter((r) => String(r.replyToId || "") === String(p._id)).slice(0, 3);
      }
      setReplies(map);
    };
    loadPopular().catch(console.error);
  }, []);

  const handlePost = async () => {
    if (!composer.trim() || !user?.walletAddress) return;
    setIsPosting(true);
    try {
      await createPost({ walletAddress: user.walletAddress, contentText: composer.trim() });
      setComposer("");
    } finally {
      setIsPosting(false);
    }
  };

  const handleReply = async (postId: string) => {
    if (!replyText.trim() || !user?.walletAddress) return;
    setIsPosting(true);
    try {
      await createPost({ walletAddress: user.walletAddress, contentText: replyText.trim(), replyToId: postId });
      setReplyText("");
      setActiveReplyFor(null);
      // Optimistically increase reply count by reloading replies for this post
      const url = new URL("/api/posts", window.location.origin);
      url.searchParams.set("limit", "60");
      const res = await fetch(url.toString(), { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        const all = (json.data || []) as any[];
        const map: Record<string, any[]> = {};
        map[String(postId)] = all.filter((r) => String(r.replyToId || "") === String(postId)).slice(0, 3);
        setReplies((prev) => ({ ...prev, ...map }));
      }
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-8">
      {/* Top navigation */}
      <div className="flex items-center justify_between gap-4">
        <div className="text-white text-lg font-light"><span className="font-medium italic">NoseDive</span></div>
        <div className="relative flex-1 max-w-[48rem]">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people, posts, and gigs" className="bg-white/10 border-white/10 text-white pl-10" />
          <Search className="w-4 h-4 text-white/60 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => document.getElementById('composer')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-full bg-white text-black hover:bg-white/90"><Plus className="w-4 h-4 mr-2" /> New Post</Button>
          <Avatar className="w-9 h-9 ring-2 ring-white/10">
            <AvatarImage src={(user as any)?.profilePicUrl || "/placeholder.svg"} />
            <AvatarFallback className="bg-white/10 text-white">{user?.handle?.[0] ?? "U"}</AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Status composer */}
      <div id="composer" className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        <div className="flex gap-3">
          <Avatar className="w-10 h-10 ring-2 ring-white/10">
            <AvatarImage src={(user as any)?.profilePicUrl || "/placeholder.svg"} />
            <AvatarFallback className="bg-white/10 text-white">{user?.handle?.[0] ?? "U"}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Textarea value={composer} onChange={(e) => setComposer(e.target.value)} placeholder="Tell everyone what you're working on..." className="min-h-[80px] bg-white/5 border-white/10 text-white placeholder:text-white/50" />
            <div className="flex items-center justify-between mt-3">
              <div className="text-white/50 text-sm">Share updates, requests, or ideas</div>
              <Button onClick={handlePost} disabled={!composer.trim() || !user?.walletAddress || isPosting} className="rounded-full bg-white text-black hover:bg-white/90">
                {isPosting ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-3">
        <div className="flex items-center bg-white/10 border border-white/10 rounded-full p-1">
          {(["PEOPLE", "POSTS", "GIGS"] as const).map(t => (
            <Button key={t} onClick={() => setTab(t)} className={`px-4 py-1 rounded-full ${tab === t ? "bg-white text-black" : "bg-transparent text-white/80 hover:text-white"}`}>{t}</Button>
          ))}
        </div>
        <div className="ml-auto">
          <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10">All categories</Button>
        </div>
      </div>

      {/* Categories grid */}
      {categories.length > 0 && (
        <div>
          <h2 className="text-white/80 text-sm mb-3">Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.map((c: any, i: number) => (
              <button onClick={() => { setTab("POSTS"); setQ(c.name); }} key={c.id ?? i} className="text-left rounded-xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition-all">
                <div className="text-white font-medium truncate">{c.name}</div>
                <div className="text-white/60 text-xs">{c.threads} threads</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Popular threads */}
      {popular.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-white/80 text-sm">Popular threads</h2>
          {popular.map((p) => (
            <Card key={p._id} className="bg-white/5 border-white/10 backdrop-blur-xl">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-9 h-9 ring-2 ring-white/10">
                    <AvatarImage src={p.author?.profilePicUrl || "/placeholder.svg"} />
                    <AvatarFallback className="bg-white/10 text-white">{p.author?.handle?.[0] ?? "?"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-white font-medium">@{p.author?.handle ?? "unknown"}</div>
                      <div className="text-white/50 text-sm">{new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    <div className="text-white/90 mt-1 whitespace-pre-wrap break-words">{p.contentText ?? p.contentCid}</div>
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1 text-white/70 text-sm">
                        <Star className="w-4 h-4 text-yellow-400" /> {(p.reactionCount ?? 0)}
                      </div>
                      <div className="flex items-center gap-1 text-white/70 text-sm">
                        <MessageCircle className="w-4 h-4" /> {(replies[String(p._id)]?.length ?? 0)}
                      </div>
                      <Button onClick={() => { setActiveReplyFor(String(p._id)); setReplyText(""); }} variant="ghost" size="sm" className="ml-auto text-white/80 hover:text-white hover:bg-white/10">
                        <Reply className="w-4 h-4 mr-1" /> Reply
                      </Button>
                    </div>

                    {/* Nested reply preview */}
                    {replies[String(p._id)]?.slice(0, 1).map((r) => (
                      <div key={r._id} className="mt-4 ml-6 p-3 rounded-xl border border-white/10 bg-white/5">
                        <div className="flex items-center gap-2 text-white/80 text-sm">
                          <Avatar className="w-6 h-6 ring-2 ring-white/10">
                            <AvatarImage src={r.author?.profilePicUrl || "/placeholder.svg"} />
                            <AvatarFallback className="bg-white/10 text-white">{r.author?.handle?.[0] ?? "?"}</AvatarFallback>
                          </Avatar>
                          <span>@{r.author?.handle ?? "unknown"}</span>
                          <span className="text-white/40">· {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="text-white/90 mt-2">{r.contentText ?? r.contentCid}</div>
                      </div>
                    ))}

                    {/* Inline reply composer */}
                    {activeReplyFor === String(p._id) && (
                      <div className="mt-3 ml-6">
                        <Textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Reply..." className="min-h-[60px] bg-white/5 border-white/10 text-white placeholder:text-white/50" />
                        <div className="flex items-center gap-2 mt-2">
                          <Button onClick={() => handleReply(String(p._id))} disabled={!replyText.trim() || isPosting || !user?.walletAddress} className="rounded-full bg-white text-black hover:bg-white/90">{isPosting ? 'Replying...' : 'Reply'}</Button>
                          <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10" onClick={() => { setActiveReplyFor(null); setReplyText(""); }}>Cancel</Button>
                        </div>
                      </div>
                    )}

                    {((replies[String(p._id)]?.length || 0) > 1) && (
                      <div className="mt-2 text-white/60 text-sm cursor-pointer hover:text-white/80">See other {Math.max(0, (replies[String(p._id)]?.length || 0) - 1)} replies</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "PEOPLE" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((u: any, i: number) => (
            <Card key={u._id ?? i} className="bg-white/5 border-white/10 backdrop-blur-xl">
              <CardContent className="p-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 mb-3" />
                <div className="text-white">@{u.handle}</div>
                <div className="text-white/60 text-sm">{u.walletAddress?.slice(0,6)}...{u.walletAddress?.slice(-4)}</div>
                <div className="mt-2 flex gap-1">
                  {['Design', 'Dev', 'Growth'].map((t) => (
                    <Badge key={t} className="bg-white/10 text-white border-white/20">{t}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "POSTS" && (
        <div className="space-y-4">
          {posts.map((p: any, i: number) => (
            <Card key={p._id ?? i} className="bg-white/5 border-white/10 backdrop-blur-xl">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-400 to-pink-400" />
                  <div className="text-white">{new Date(p.createdAt).toLocaleString()}</div>
                </div>
              </CardHeader>
              <CardContent className="text-white/90">{p.contentText ?? p.contentCid}</CardContent>
            </Card>
          ))}
          <div ref={sentinelRef} className="text-center pt-2">
            <Button onClick={loadMore} disabled={loading || !cursor} className="bg-white/10 text-white hover:bg-white/20">{loading ? 'Loading...' : cursor ? 'Load more' : 'No more'}</Button>
          </div>
        </div>
      )}

      {tab === "GIGS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gigs.map((g: any, i: number) => (
            <Card key={g._id ?? i} className="bg-white/5 border-white/10 backdrop-blur-xl">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="text-white font-medium">{g.title}</div>
                  <Badge className="bg-white/10 text-white border-white/20">Open</Badge>
                </div>
              </CardHeader>
              <CardContent className="text-white/80">{g.company} · Reward: {g.reward ?? "TBD"}</CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


