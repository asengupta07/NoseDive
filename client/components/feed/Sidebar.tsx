"use client";

import { useState } from "react";
import { 
  Home, 
  Search, 
  Bell, 
  Mail, 
  User, 
  Settings, 
  TrendingUp, 
  Hash,
  Sparkles,
  Users,
  Bookmark,
  Plus
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const [activeTab, setActiveTab] = useState("home");

  const navigationItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "explore", label: "Explore", icon: Search },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "messages", label: "Messages", icon: Mail },
    { id: "profile", label: "Profile", icon: User },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const trendingTopics = [
    { tag: "#Bitcoin", posts: "2.4K", trend: "up" },
    { tag: "#DeFi", posts: "1.8K", trend: "up" },
    { tag: "#NFTs", posts: "3.2K", trend: "up" },
    { tag: "#Web3", posts: "1.5K", trend: "up" },
    { tag: "#Ethereum", posts: "2.1K", trend: "down" },
  ];

  const suggestedUsers = [
    {
      id: "1",
      name: "Alice Crypto",
      handle: "@alice_crypto",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face",
      followers: "12.5K",
      verified: true,
    },
    {
      id: "2",
      name: "Bob DeFi",
      handle: "@bob_defi",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
      followers: "8.9K",
      verified: false,
    },
    {
      id: "3",
      name: "Carol NFT",
      handle: "@carol_nft",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
      followers: "15.2K",
      verified: true,
    },
  ];

  return (
    <div className={`${isOpen ? 'w-80' : 'w-20'} h-full bg-white/5 backdrop-blur-sm border-r border-white/10 transition-all duration-300 flex flex-col`}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
        {isOpen ? (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">NoseDive</span>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === item.id
                    ? "bg-purple-500/20 text-purple-400 border border-purple-400/30"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {isOpen && <span className="font-medium">{item.label}</span>}
              </button>
            );
          })}
        </div>

        {/* Post Button */}
        <div className="px-4 pb-4">
          <button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 hover:from-purple-600 hover:to-purple-700 flex items-center justify-center space-x-2">
            <Plus className="w-5 h-5" />
            {isOpen && <span>New Post</span>}
          </button>
        </div>

        {/* Trending Topics */}
        {isOpen && (
          <div className="px-4 pb-6">
            <h3 className="text-white/80 font-medium mb-3 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Trending</span>
            </h3>
            <div className="space-y-2">
              {trendingTopics.map((topic, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-center space-x-2">
                    <Hash className="w-4 h-4 text-purple-400" />
                    <span className="text-white/80 text-sm">{topic.tag}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-white/60 text-xs">{topic.posts}</span>
                    <TrendingUp className={`w-3 h-3 ${topic.trend === 'up' ? 'text-green-400' : 'text-red-400'}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Users */}
        {isOpen && (
          <div className="px-4 pb-6">
            <h3 className="text-white/80 font-medium mb-3 flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>Who to follow</span>
            </h3>
            <div className="space-y-3">
              {suggestedUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-center space-x-3">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-1">
                        <span className="text-white font-medium text-sm truncate">{user.name}</span>
                        {user.verified && (
                          <svg className="w-4 h-4 text-blue-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <p className="text-white/60 text-xs truncate">{user.handle}</p>
                      <p className="text-white/40 text-xs">{user.followers} followers</p>
                    </div>
                  </div>
                  <button className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium hover:bg-purple-500/30 transition-colors">
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
