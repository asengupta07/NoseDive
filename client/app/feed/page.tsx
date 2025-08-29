"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Heart, MessageCircle, Share, MoreHorizontal, Search, Bell, Settings, Plus, Star, TrendingUp, Bot } from "lucide-react"
import Link from "next/link"
import DarkVeil from "@/components/DarkVeil/DarkVeil"
import { useUser } from "@/lib/user-context"
import { createPost, fetchFeed, fetchLeaderboard, toggleReaction, type FeedItem, type LeaderboardRow } from "@/lib/social"

export default function PremiumSocialFeed() {
  const router = useRouter();
  const { user, isInitialized } = useUser();
  const [newPost, setNewPost] = useState("")
  const [isPostFocused, setIsPostFocused] = useState(false)
  const [items, setItems] = useState<FeedItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [cursor, setCursor] = useState<string | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([])

  // Check if user is onboarded
  useEffect(() => {
    if (isInitialized && !user?.isOnboarded) {
      router.push('/onboarding');
    }
  }, [isInitialized, user, router]);

  const loadFeed = async (append = false) => {
    if (!user?.walletAddress) return;
    setIsLoading(true)
    try {
      const res = await fetchFeed({ walletAddress: user.walletAddress, limit: 20, before: append ? cursor : null })
      setItems((prev) => append ? [...prev, ...(res.data || [])] : (res.data || []))
      setCursor((res as any).nextCursor || null)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isInitialized && user?.walletAddress) {
      loadFeed(false)
      fetchLeaderboard().then(setLeaderboard).catch(console.error)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitialized, user?.walletAddress])

  const trendingTopics = [
    { tag: "#PremiumDesign", posts: "2.4k", trend: "+12%" },
    { tag: "#MinimalUI", posts: "1.8k", trend: "+8%" },
    { tag: "#LuxuryTech", posts: "956", trend: "+23%" },
    { tag: "#ExclusiveAccess", posts: "743", trend: "+15%" },
  ]

  const suggestedUsers = [
    { name: "Design Studio Pro", username: "@designstudio", followers: "12.4k", reputation: 4.7 },
    { name: "Premium Collective", username: "@premiumco", followers: "8.9k", reputation: 4.5 },
    { name: "Elite Creators", username: "@elitecreators", followers: "15.2k", reputation: 4.8 },
  ]

  return (
    <>
      {/* Background now global */}

      <div className="min-h-screen relative">
        {/* Header removed in favor of global Navbar */}

        <div className="max-w-[100rem] mx-auto px-6 py-8">
          <div className="grid grid-cols-12 gap-8 h-[calc(100vh-140px)]">
            {/* Left Sidebar */}
            <div className="col-span-3 space-y-6 overflow-hidden">
              <div className="h-full flex flex-col space-y-6">
                <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                  <CardHeader className="pb-3">
                    <h3 className="font-medium text-white flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                      Trending
                    </h3>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {trendingTopics.map((topic, index) => (
                      <div key={index} className="flex items-center justify-between group cursor-pointer p-2 rounded-lg hover:bg-white/5 transition-all">
                        <div>
                          <p className="font-medium text-purple-400 group-hover:text-purple-300 transition-colors">
                            {topic.tag}
                          </p>
                          <p className="text-sm text-white/50">{topic.posts} posts</p>
                        </div>
                        <span className="text-xs text-green-400 font-medium">{topic.trend}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 backdrop-blur-xl flex-1 overflow-hidden">
                  <CardHeader className="pb-3">
                    <h3 className="font-medium text-white">Premium Members</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {suggestedUsers.map((user, index) => (
                      <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8 ring-2 ring-white/10">
                            <AvatarImage src={`/abstract-geometric-shapes.png?height=32&width=32&query=${user.name}`} />
                            <AvatarFallback className="bg-white/10 text-white">{user.name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm text-white">{user.name}</p>
                            <p className="text-xs text-white/50">{user.username}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Star className="w-3 h-3 text-yellow-400 fill-current" />
                              <span className="text-xs text-white/70">{user.reputation}</span>
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-white/20 hover:bg-white/10 bg-transparent text-white hover:text-white"
                        >
                          Follow
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Main Feed */}
            <div className="col-span-6 space-y-6 overflow-y-auto pr-2">
              {/* Create Post */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <Avatar className="w-10 h-10 ring-2 ring-white/10">
                      <AvatarImage src="/diverse-user-avatars.png" />
                      <AvatarFallback className="bg-white/10 text-white">
                        {user?.handle ? user.handle.charAt(0).toUpperCase() : "You"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Share something premium..."
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                        onFocus={() => setIsPostFocused(true)}
                        onBlur={() => setIsPostFocused(false)}
                        className={`min-h-[100px] resize-none border-white/10 bg-white/5 text-white placeholder:text-white/50 transition-all duration-300 backdrop-blur-sm ${
                          isPostFocused
                            ? "ring-2 ring-purple-400/50 border-purple-400/30 bg-gradient-to-r from-white/5 to-purple-400/5"
                            : ""
                        }`}
                      />
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-purple-400/20 text-purple-300 border-purple-400/30">
                            Premium
                          </Badge>
                          <Badge variant="secondary" className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">
                            <Star className="w-3 h-3 mr-1" />
                            Reputation
                          </Badge>
                        </div>
                        <Button
                          className="bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 transition-all text-white"
                          disabled={!newPost.trim() || !user?.walletAddress}
                          onClick={async () => {
                            if (!user?.walletAddress || !newPost.trim()) return;
                            try {
                              await createPost({ walletAddress: user.walletAddress, contentText: newPost.trim() })
                              setNewPost("")
                              await loadFeed(false)
                            } catch (e) {
                              console.error(e)
                            }
                          }}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Post
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Posts */}
              {items.map((post) => (
                <Card key={post._id} className="bg-white/5 border-white/10 backdrop-blur-xl hover:border-white/20 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-12 h-12 ring-2 ring-white/10">
                        <AvatarImage src={post.author?.profilePicUrl || "/placeholder.svg"} />
                        <AvatarFallback className="bg-white/10 text-white">{post.author?.handle?.[0] ?? "?"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Link href={`/profile/${encodeURIComponent(post.author?.handle ?? "unknown")}`} className="font-medium text-white hover:underline">@{post.author?.handle ?? "anonymous"}</Link>
                          <span className="text-white/50 text-sm">{post.author?.walletAddress?.slice(0,6)}...{post.author?.walletAddress?.slice(-4)}</span>
                          <span className="text-white/50 text-sm">·</span>
                          <Link href={`/posts/${encodeURIComponent(post._id)}`} className="text-white/50 text-sm hover:underline">{new Date(post.createdAt).toLocaleString()}</Link>
                          <div className="flex items-center gap-1 ml-2">
                            <Star className="w-3 h-3 text-yellow-400 fill-current" />
                            <span className="text-xs text-white/70">--</span>
                          </div>
                          <Badge
                            variant="secondary"
                            className="ml-auto bg-purple-400/20 text-purple-300 border-purple-400/30 text-xs"
                          >
                            Premium
                          </Badge>
                        </div>
                        <Link href={`/posts/${encodeURIComponent(post._id)}`} className="text-white/90 mb-4 leading-relaxed hover:underline">
                          {post.contentText}
                        </Link>
                        {(post as any).image && (
                          <div className="mb-4 rounded-lg overflow-hidden border border-white/10">
                            <img src={(post as any).image || "/placeholder.svg"} alt="Post content" className="w-full h-auto object-cover" />
                          </div>
                        )}
                        {/* Preview reply */}
                        {(post as any).previewReply && (
                          <div className="mt-3 ml-6 p-3 rounded-xl border border-white/10 bg-white/5">
                            <div className="flex items-center gap-2 text-white/80 text-sm">
                              <Avatar className="w-6 h-6 ring-2 ring-white/10">
                                <AvatarImage src={(post as any).previewReply.author?.profilePicUrl || "/placeholder.svg"} />
                                <AvatarFallback className="bg-white/10 text-white">{(post as any).previewReply.author?.handle?.[0] ?? "?"}</AvatarFallback>
                              </Avatar>
                              <a href={`/profile/${encodeURIComponent((post as any).previewReply.author?.handle ?? "unknown")}`} className="hover:underline">@{(post as any).previewReply.author?.handle ?? "unknown"}</a>
                              <span className="text-white/50">· {new Date((post as any).previewReply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className="text-white/90 mt-2">{(post as any).previewReply.contentText ?? (post as any).previewReply.contentCid}</div>
                          </div>
                        )}
                        <div className="flex items-center gap-6 pt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white/50 hover:text-purple-400 hover:bg-purple-400/10 transition-all"
                            onClick={async () => {
                              try {
                                const res = await toggleReaction({ walletAddress: user?.walletAddress, postId: post._id, type: "LIKE" })
                                setItems((prev) => prev.map((p) => p._id === post._id ? { ...p, reactionCount: res.count } : p))
                              } catch (e) { console.error(e) }
                            }}
                          >
                            <Heart className="w-4 h-4 mr-2" />
                            {post.reactionCount ?? 0}
                          </Button>
                          <Link href={`/posts/${encodeURIComponent(post._id)}`} className="text-white/50 hover:text-purple-400 hover:bg-purple-400/10 transition-all px-3 py-1.5 rounded-md inline-flex items-center">
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Replies
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white/50 hover:text-purple-400 hover:bg-purple-400/10 transition-all"
                          >
                            <Share className="w-4 h-4 mr-2" />
                            Share
                          </Button>
                          <div className="flex items-center gap-1 ml-auto">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm text-white/70">--</span>
                          </div>
                          <Button variant="ghost" size="sm" className="text-white/50 hover:text-white">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <div className="py-4 text-center">
                <Button
                  variant="outline"
                  className="border-white/20 hover:bg-white/10 bg-transparent text-white"
                  disabled={isLoading || !cursor}
                  onClick={() => loadFeed(true)}
                >
                  {isLoading ? "Loading..." : cursor ? "Load more" : "No more"}
                </Button>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="col-span-3 space-y-6 overflow-hidden">
              <div className="h-full flex flex-col space-y-6">
                <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                  <CardHeader className="pb-3">
                    <h3 className="font-medium text-white">Premium Features</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-lg bg-gradient-to-r from-purple-400/10 to-pink-400/10 border border-purple-400/20">
                      <h4 className="font-medium text-white mb-2">Advanced Analytics</h4>
                      <p className="text-sm text-white/70 mb-3">
                        Get detailed insights into your content performance
                      </p>
                      <Button size="sm" className="w-full bg-gradient-to-r from-purple-400 to-pink-400 text-white">
                        View Analytics
                      </Button>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-r from-purple-400/10 to-pink-400/10 border border-purple-400/20">
                      <h4 className="font-medium text-white mb-2">Exclusive Content</h4>
                      <p className="text-sm text-white/70 mb-3">Access premium-only posts and discussions</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-white/20 hover:bg-white/10 bg-transparent text-white"
                      >
                        Explore
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 backdrop-blur-xl flex-1 overflow-hidden">
                  <CardHeader className="pb-3">
                    <h3 className="font-medium text-white">Reputation Leaderboard</h3>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {leaderboard.map((row, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8 ring-2 ring-white/10">
                            <AvatarImage src={row.user?.profilePicUrl || "/placeholder.svg"} />
                            <AvatarFallback className="bg-white/10 text-white">{row.user?.handle?.[0] ?? "?"}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm text-white">{row.user?.handle ?? "unknown"}</p>
                            <p className="text-xs text-white/50">Score: {row.score} · Lv {row.level}</p>
                          </div>
                        </div>
                        <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">#{idx + 1}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
