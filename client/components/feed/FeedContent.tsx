"use client";

import { useState } from "react";
import { 
  Heart, 
  MessageCircle, 
  Repeat2, 
  Share, 
  MoreHorizontal,
  Image as ImageIcon,
  Smile,
  Hash,
  Sparkles
} from "lucide-react";

export default function FeedContent() {
  const [posts, setPosts] = useState([
    {
      id: "1",
      user: {
        name: "Alice Crypto",
        handle: "@alice_crypto",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face",
        verified: true,
      },
      content: "Just deployed my first smart contract! 🚀 The future of DeFi is here, and I'm excited to be part of this revolution. #Web3 #DeFi #SmartContracts",
      image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&h=400&fit=crop",
      timestamp: "2h ago",
      likes: 342,
      comments: 89,
      reposts: 156,
      isLiked: false,
      isReposted: false,
    },
    {
      id: "2",
      user: {
        name: "Bob DeFi",
        handle: "@bob_defi",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
        verified: false,
      },
      content: "The yield farming opportunities in the current market are insane! APY rates are through the roof. What protocols are you guys farming? #YieldFarming #DeFi #APY",
      timestamp: "4h ago",
      likes: 567,
      comments: 234,
      reposts: 89,
      isLiked: true,
      isReposted: false,
    },
    {
      id: "3",
      user: {
        name: "Carol NFT",
        handle: "@carol_nft",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
        verified: true,
      },
      content: "Just minted my latest NFT collection! Each piece tells a unique story about the intersection of art and technology. Check out the preview below! #NFTs #DigitalArt #Web3",
      image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600&h=400&fit=crop",
      timestamp: "6h ago",
      likes: 892,
      comments: 445,
      reposts: 234,
      isLiked: false,
      isReposted: true,
    },
    {
      id: "4",
      user: {
        name: "David Blockchain",
        handle: "@david_blockchain",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
        verified: true,
      },
      content: "Layer 2 scaling solutions are the key to mass adoption. The transaction speeds and low fees are game-changing. What's your favorite L2? #Layer2 #Scaling #Ethereum",
      timestamp: "8h ago",
      likes: 234,
      comments: 67,
      reposts: 45,
      isLiked: false,
      isReposted: false,
    },
  ]);

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.isLiked ? post.likes - 1 : post.likes + 1, isLiked: !post.isLiked }
        : post
    ));
  };

  const handleRepost = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, reposts: post.isReposted ? post.reposts - 1 : post.reposts + 1, isReposted: !post.isReposted }
        : post
    ));
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-full mx-auto">
        {/* Create Post */}
        <div className="p-6 bg-white/5 backdrop-blur-sm border-b border-white/10">
          <div className="flex space-x-4">
            <img
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
              alt="Your profile"
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="flex-1">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
                <textarea
                  placeholder="What's happening in the crypto world?"
                  className="w-full bg-transparent text-white placeholder-white/30 resize-none border-none outline-none text-lg"
                  rows={3}
                />
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="flex items-center space-x-4">
                    <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                      <ImageIcon className="w-5 h-5 text-purple-400" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                      <Smile className="w-5 h-5 text-purple-400" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                      <Hash className="w-5 h-5 text-purple-400" />
                    </button>
                  </div>
                  <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium rounded-full hover:from-purple-600 hover:to-purple-700 transition-all duration-200">
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Posts Feed */}
        <div className="space-y-4 p-6 max-w-5xl mx-auto">
          {posts.map((post) => (
            <div key={post.id} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-200">
              {/* Post Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <img
                    src={post.user.avatar}
                    alt={post.user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-white font-medium">{post.user.name}</span>
                      {post.user.verified && (
                        <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-white/60 text-sm">
                      <span>{post.user.handle}</span>
                      <span>•</span>
                      <span>{post.timestamp}</span>
                    </div>
                  </div>
                </div>
                <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <MoreHorizontal className="w-5 h-5 text-white/60" />
                </button>
              </div>

              {/* Post Content */}
              <div className="mb-4">
                <p className="text-white text-lg leading-relaxed mb-4">{post.content}</p>
                {post.image && (
                  <div className="rounded-xl overflow-hidden">
                    <img
                      src={post.image}
                      alt="Post content"
                      className="w-full h-64 object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Post Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex items-center space-x-6">
                  {/* Like */}
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${
                      post.isLiked 
                        ? "text-red-400 hover:bg-red-400/10" 
                        : "text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                    <span className="text-sm">{post.likes}</span>
                  </button>

                  {/* Comment */}
                  <button className="flex items-center space-x-2 p-2 rounded-lg text-white/60 hover:bg-white/10 hover:text-white transition-colors">
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm">{post.comments}</span>
                  </button>

                  {/* Repost */}
                  <button
                    onClick={() => handleRepost(post.id)}
                    className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${
                      post.isReposted 
                        ? "text-green-400 hover:bg-green-400/10" 
                        : "text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Repeat2 className={`w-5 h-5 ${post.isReposted ? 'fill-current' : ''}`} />
                    <span className="text-sm">{post.reposts}</span>
                  </button>

                  {/* Share */}
                  <button className="flex items-center space-x-2 p-2 rounded-lg text-white/60 hover:bg-white/10 hover:text-white transition-colors">
                    <Share className="w-5 h-5" />
                  </button>
                </div>

                {/* Repost indicator */}
                {post.isReposted && (
                  <div className="flex items-center space-x-2 text-green-400 text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>Reposted</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
