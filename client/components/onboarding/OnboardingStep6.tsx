"use client";

import { useState } from "react";
import { Target, Lightbulb } from "lucide-react";

interface OnboardingStep6Props {
  interests: string[];
  onInterestsChange: (interests: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

const AVAILABLE_INTERESTS = [
  // Web3 & Blockchain
  "DeFi",
  "NFTs",
  "DAO",
  "Smart Contracts",
  "Layer 2",
  "Cross-chain",
  "Web3 Gaming",
  "Metaverse",
  // Technology
  "AI/ML",
  "Cybersecurity",
  "Cloud Computing",
  "Mobile Development",
  "Web Development",
  "DevOps",
  // Finance
  "Trading",
  "Investing",
  "Cryptocurrency",
  "Traditional Finance",
  "Fintech",
  "Economics",
  // Creative
  "Art",
  "Music",
  "Design",
  "Photography",
  "Video Production",
  "Writing",
  "Podcasting",
  // Business
  "Entrepreneurship",
  "Startups",
  "Marketing",
  "Sales",
  "Product Management",
  "Consulting",
  // Social Impact
  "Sustainability",
  "Social Justice",
  "Education",
  "Healthcare",
  "Non-profit",
  "Volunteering",
  // Lifestyle
  "Fitness",
  "Travel",
  "Cooking",
  "Reading",
  "Gaming",
  "Sports",
  "Fashion",
  "Beauty",
  // Academic
  "Research",
  "Mathematics",
  "Physics",
  "Biology",
  "Chemistry",
  "Psychology",
  "Philosophy",
  // Entertainment
  "Movies",
  "TV Shows",
  "Anime",
  "Comics",
  "Gaming",
  "Streaming",
  "Social Media",
  // Professional
  "Networking",
  "Mentorship",
  "Career Development",
  "Leadership",
  "Public Speaking",
  "Workshops",
];

export default function OnboardingStep6({
  interests,
  onInterestsChange,
  onNext,
  onBack,
}: OnboardingStep6Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const minInterests = 3;
  const maxInterests = 10;

  const filteredInterests = AVAILABLE_INTERESTS.filter((interest) =>
    interest.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      onInterestsChange(interests.filter((i) => i !== interest));
    } else if (interests.length < maxInterests) {
      onInterestsChange([...interests, interest]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length >= minInterests) {
      onNext();
    }
  };

  const isFormValid = interests.length >= minInterests;

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <Target className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              What Interests You?
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Select your interests to help us personalize your experience and
              connect you with like-minded people
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Search */}
          <div className="space-y-2">
            <label
              htmlFor="search"
              className="block text-white/80 text-sm font-light"
            >
              Search interests
            </label>
            <input
              id="search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/30 font-light transition-all duration-300 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 focus:ring-2 focus:ring-purple-400/20"
              placeholder="Search for interests..."
            />
          </div>

          {/* Selected Interests */}
          {interests.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-white/80 text-sm font-medium">
                  Selected ({interests.length}/{maxInterests})
                </h3>
                {interests.length >= minInterests && (
                  <span className="text-green-400 text-sm">
                    ✓ Minimum reached
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 text-white text-sm font-medium transition-all duration-300 hover:from-purple-600 hover:to-purple-700 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <span>{interest}</span>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Available Interests */}
          <div className="space-y-3">
            <h3 className="text-white/80 text-sm font-medium">
              Available Interests ({filteredInterests.length})
            </h3>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {filteredInterests.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {filteredInterests.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      disabled={
                        interests.length >= maxInterests &&
                        !interests.includes(interest)
                      }
                      className={`px-4 py-3 rounded-xl text-left transition-all duration-300 ${
                        interests.includes(interest)
                          ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white"
                          : interests.length >= maxInterests
                            ? "bg-white/5 text-white/30 cursor-not-allowed"
                            : "bg-white/5 backdrop-blur-sm border border-white/10 text-white hover:bg-white/10 hover:border-white/20"
                      }`}
                    >
                      <span className="text-sm font-medium">{interest}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-white/40 text-sm">
                    No interests found matching "{searchTerm}"
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-white/60 text-sm">Progress</span>
              <span className="text-white/80 text-sm font-medium">
                {interests.length}/{maxInterests} selected
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(interests.length / maxInterests) * 100}%` }}
              />
            </div>
            {interests.length < minInterests && (
              <p className="text-red-400 text-sm font-light">
                Please select at least {minInterests} interests to continue
              </p>
            )}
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
            disabled={!isFormValid}
            onClick={handleSubmit}
            className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:from-purple-600 enabled:hover:to-purple-700 enabled:shadow-lg enabled:shadow-purple-500/25 enabled:transform enabled:hover:scale-[1.02]"
          >
            Continue
          </button>
        </div>

        {/* Tips */}
        <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
          <h3 className="text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-yellow-400" />
            Tips:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• Select 3-10 interests that best describe you</li>
            <li>• We'll use these to suggest relevant content and people</li>
            <li>• You can always update your interests later</li>
            <li>• More specific interests help with better recommendations</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
