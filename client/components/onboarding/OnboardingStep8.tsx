"use client";

import { useState } from "react";
import { Users, Lightbulb } from "lucide-react";

interface OnboardingStep8Props {
  suggestedFollows: string[];
  onSuggestedFollowsChange: (follows: string[]) => void;
  onComplete: () => void;
  onBack: () => void;
  isCompleting?: boolean;
}

// Dummy data for suggested users
const SUGGESTED_USERS = [
  {
    id: "1",
    handle: "blockchain_bob",
    name: "Bob Rodriguez",
    bio: "NFT artist and metaverse explorer. Creating digital art that bridges the physical and virtual worlds.",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    interests: ["NFTs", "Art", "Metaverse", "Design"],
    followers: 892,
    reputation: 4.6,
  },
  {
    id: "2",
    handle: "crypto_carol",
    name: "Carol Johnson",
    bio: "Trading strategist and market analyst. Sharing insights on crypto markets and DeFi opportunities.",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
    interests: ["Trading", "DeFi", "Cryptocurrency", "Economics"],
    followers: 2156,
    reputation: 4.9,
  },
  {
    id: "3",
    handle: "dev_dave",
    name: "David Kim",
    bio: "Full-stack developer passionate about Web3. Building dApps and contributing to open source projects.",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    interests: ["Web Development", "Smart Contracts", "DevOps", "Open Source"],
    followers: 1567,
    reputation: 4.7,
  },
  {
    id: "4",
    handle: "nft_nina",
    name: "Nina Patel",
    bio: "Digital artist and NFT collector. Exploring the intersection of art, technology, and community.",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
    interests: ["NFTs", "Art", "Photography", "Community"],
    followers: 3421,
    reputation: 4.8,
  },
  {
    id: "5",
    handle: "dao_daniel",
    name: "Daniel Wilson",
    bio: "DAO governance expert and community builder. Helping organizations transition to decentralized structures.",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
    interests: ["DAO", "Governance", "Community", "Leadership"],
    followers: 987,
    reputation: 4.5,
  },
];

export default function OnboardingStep8({
  suggestedFollows,
  onSuggestedFollowsChange,
  onComplete,
  onBack,
  isCompleting = false,
}: OnboardingStep8Props) {
  const [selectedUsers, setSelectedUsers] =
    useState<string[]>(suggestedFollows);

  const toggleUser = (userId: string) => {
    if (selectedUsers.includes(userId)) {
      const newSelection = selectedUsers.filter((id) => id !== userId);
      setSelectedUsers(newSelection);
      onSuggestedFollowsChange(newSelection);
    } else {
      const newSelection = [...selectedUsers, userId];
      setSelectedUsers(newSelection);
      onSuggestedFollowsChange(newSelection);
    }
  };

  const selectAll = () => {
    const allUserIds = SUGGESTED_USERS.map((user) => user.id);
    setSelectedUsers(allUserIds);
    onSuggestedFollowsChange(allUserIds);
  };

  const clearAll = () => {
    setSelectedUsers([]);
    onSuggestedFollowsChange([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete();
  };

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <Users className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Connect with People
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Follow people with similar interests to start building your
              network
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selection Controls */}
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={selectAll}
                className="text-purple-400 text-sm hover:text-purple-300 transition-colors"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="text-white/60 text-sm hover:text-white/80 transition-colors"
              >
                Clear All
              </button>
            </div>
            <span className="text-white/60 text-sm">
              {selectedUsers.length} selected
            </span>
          </div>

          {/* Suggested Users */}
          <div className="space-y-4">
            {SUGGESTED_USERS.map((user) => (
              <div
                key={user.id}
                className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer ${
                  selectedUsers.includes(user.id)
                    ? "border-purple-400 bg-purple-400/10"
                    : "border-white/10 bg-white/5 backdrop-blur-sm hover:border-white/20 hover:bg-white/10"
                }`}
                onClick={() => toggleUser(user.id)}
              >
                <div className="flex items-start space-x-4">
                  {/* Avatar */}
                  <div className="relative">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-medium truncate">
                        {user.name}
                      </h3>
                      <span className="text-white/60 text-sm">
                        @{user.handle}
                      </span>
                    </div>
                    <p className="text-white/70 text-sm mb-2 line-clamp-2">
                      {user.bio}
                    </p>

                    {/* Interests */}
                    <div className="flex flex-wrap gap-1 mb-2">
                      {user.interests.slice(0, 3).map((interest) => (
                        <span
                          key={interest}
                          className="px-2 py-1 rounded-full bg-white/10 text-white/60 text-xs"
                        >
                          {interest}
                        </span>
                      ))}
                      {user.interests.length > 3 && (
                        <span className="px-2 py-1 rounded-full bg-white/10 text-white/40 text-xs">
                          +{user.interests.length - 3} more
                        </span>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center space-x-4 text-xs text-white/50">
                      <span>{user.followers.toLocaleString()} followers</span>
                      <span>⭐ {user.reputation}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>
      </div>

      {/* Fixed Bottom Section */}
      <div className="flex-shrink-0 space-y-4 pt-6">
        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-4 px-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white font-medium transition-all duration-300 hover:bg-white/10 hover:border-white/20"
          >
            Back
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isCompleting}
            className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium transition-all duration-300 hover:from-purple-600 hover:to-purple-700 shadow-lg shadow-purple-500/25 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCompleting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Setting up...
              </div>
            ) : (
              "Complete Setup"
            )}
          </button>
        </div>

        {/* Info */}
        <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
          <h3 className="text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-yellow-400" />
            About following:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• Following people helps personalize your feed</li>
            <li>• You can follow/unfollow anytime</li>
            <li>• We'll suggest content based on your network</li>
            <li>• Build your reputation by engaging with others</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
