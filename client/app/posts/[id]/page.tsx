"use client"

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Reply } from "lucide-react";
import { useUser } from "@/lib/user-context";
import { createPost } from "@/lib/social";

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useUser();
  const [post, setPost] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!params?.id) return;
      const res = await fetch(`/api/posts/${encodeURIComponent(String(params.id))}`, { cache: "no-store" });
      const json = await res.json();
      if (json.success) { setPost(json.post); setReplies(json.replies || []); }
    };
    load().catch(console.error);
  }, [params?.id]);

  const sendReply = async () => {
    if (!replyText.trim() || !user?.walletAddress || !post?._id) return;
    setIsSending(true);
    try {
      await createPost({ walletAddress: user.walletAddress, contentText: replyText.trim(), replyToId: String(post._id) });
      setReplyText("");
      const res = await fetch(`/api/posts/${encodeURIComponent(String(post._id))}`, { cache: "no-store" });
      const json = await res.json();
      if (json.success) setReplies(json.replies || []);
    } finally { setIsSending(false); }
  };

  if (!post) return <div className="max-w-[100rem] mx-auto px-6 py-8 text-white/70">Loading...</div>;

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <Avatar className="w-10 h-10 ring-2 ring-white/10">
              <AvatarImage src={post.author?.profilePicUrl || "/placeholder.svg"} />
              <AvatarFallback className="bg-white/10 text-white">{post.author?.handle?.[0] ?? "?"}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <a href={`/profile/${encodeURIComponent(post.author?.handle ?? "unknown")}`} className="text-white font-medium hover:underline">@{post.author?.handle ?? "unknown"}</a>
                <span className="text-white/50 text-sm">· {new Date(post.createdAt).toLocaleString()}</span>
              </div>
              <div className="text-white/90 mt-2 whitespace-pre-wrap">{post.contentText ?? post.contentCid}</div>
              <div className="flex items-center gap-3 mt-3 text-white/70 text-sm">
                <Star className="w-4 h-4 text-yellow-400" /> {post.reactionCount ?? 0}
                <span>·</span>
                <span>{replies.length} replies</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardHeader className="pb-2 text-white/80">Replies</CardHeader>
        <CardContent className="space-y-3">
          {replies.map((r) => (
            <div key={r._id} className="p-3 rounded-xl border border-white/10 bg-white/5">
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6 ring-2 ring-white/10">
                  <AvatarImage src={r.author?.profilePicUrl || "/placeholder.svg"} />
                  <AvatarFallback className="bg-white/10 text-white">{r.author?.handle?.[0] ?? "?"}</AvatarFallback>
                </Avatar>
                <a href={`/profile/${encodeURIComponent(r.author?.handle ?? "unknown")}`} className="text-white/90 text-sm hover:underline">@{r.author?.handle ?? "unknown"}</a>
                <span className="text-white/50 text-sm">· {new Date(r.createdAt).toLocaleString()}</span>
              </div>
              <div className="text-white/90 mt-2">{r.contentText ?? r.contentCid}</div>
            </div>
          ))}

          <div className="mt-4">
            <Textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write a reply..." className="min-h-[80px] bg-white/5 border-white/10 text-white placeholder:text-white/50" />
            <div className="flex items-center justify-end mt-2">
              <Button onClick={sendReply} disabled={!replyText.trim() || isSending || !user?.walletAddress} className="rounded-full bg-white text-black hover:bg-white/90">
                {isSending ? 'Replying...' : <><Reply className="w-4 h-4 mr-2" /> Reply</>}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


