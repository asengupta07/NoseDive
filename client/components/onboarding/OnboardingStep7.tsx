"use client";

import { useState, useEffect } from "react";
import {
  Target,
  Lightbulb,
  Upload,
  Image,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { usePinata } from "../../lib/use-pinata";
import {
  generateNFTImage,
  generateNFTPreviewURL,
} from "../../lib/nft-image-generator";
import {
  useMintNoseDiveID,
  useUserLabel,
  useUsernameAvailability,
  useUserBalance,
  validateUsername,
} from "../../lib/wagmi-contract";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";

interface OnboardingStep7Props {
  interests: string[];
  onInterestsChange: (interests: string[]) => void;
  onNext: () => void;
  onBack: () => void;
  username: string;
  walletAddress: string;
  privateKey: string;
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

export default function OnboardingStep7({
  interests,
  onInterestsChange,
  onNext,
  onBack,
  username,
  walletAddress,
  privateKey,
}: OnboardingStep7Props) {
  const {
    uploadFile,
    isUploading: isPinataUploading,
    error: pinataError,
    clearError,
  } = usePinata();
  const {
    mint,
    isPending: isMinting,
    isConfirming,
    isSuccess,
    error: mintError,
    formattedError: mintFormattedError,
    hash,
  } = useMintNoseDiveID();

  // Log minting errors for debugging
  useEffect(() => {
    if (mintError) {
      console.error("Minting error:", mintError);
    }
  }, [mintError]);
  const { label: userLabel, isLoading: isLabelLoading } = useUserLabel(
    walletAddress as `0x${string}`
  );
  const { isTaken: isUsernameTaken, isLoading: isUsernameLoading } =
    useUsernameAvailability(username);

  // Check if user already has a username
  const { balance: userBalance, isLoading: isBalanceLoading } = useUserBalance(
    walletAddress as `0x${string}`
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [nftPreviewUrl, setNftPreviewUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [step, setStep] = useState<"interests" | "nft" | "minting">(
    "interests"
  );

  const minInterests = 3;
  const maxInterests = 10;

  const filteredInterests = AVAILABLE_INTERESTS.filter((interest) =>
    interest.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Generate NFT preview when username changes
  useEffect(() => {
    if (username) {
      generateNFTPreviewURL(username).then(setNftPreviewUrl);
    }
  }, [username]);

  // Handle minting success
  useEffect(() => {
    if (isSuccess && hash) {
      // Wait a moment to show success, then proceed
      setTimeout(() => {
        onNext();
      }, 2000);
    }
  }, [isSuccess, hash, onNext]);

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      onInterestsChange(interests.filter((i) => i !== interest));
    } else if (interests.length < maxInterests) {
      onInterestsChange([...interests, interest]);
    }
  };

  const handleInterestsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length >= minInterests) {
      setStep("nft");
    }
  };

  const handleGenerateAndUploadNFT = async () => {
    if (!username || !walletAddress) {
      return;
    }

    // Check if user already has a username
    if (userBalance && userBalance > BigInt(0)) {
      console.error("User already has a username minted");
      alert(
        "You already have a username minted. Each address can only mint one username."
      );
      return;
    }

    try {
      setIsGeneratingImage(true);
      clearError();

      // Generate NFT image
      const nftImageFile = await generateNFTImage(username);

      // Upload to Pinata
      const uploadResult = await uploadFile(nftImageFile);

      if (!uploadResult) {
        throw new Error("Failed to upload NFT image to IPFS");
      }

      // Store the IPFS hash for later use
      const ipfsHash = uploadResult.cid;

      // Proceed to minting
      setStep("minting");

      // Mint the NFT using wagmi
      mint(username, walletAddress as `0x${string}`);
    } catch (error) {
      console.error("Error in NFT generation and upload:", error);
      setStep("nft");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleBackToInterests = () => {
    setStep("interests");
  };

  const isFormValid = interests.length >= minInterests;

  // NFT Generation Step
  if (step === "nft") {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-6">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-red-400/20 to-red-600/20 backdrop-blur-sm border border-red-400/30 flex items-center justify-center">
              <Image className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h1 className="text-3xl font-light text-white mb-2">
                Generate Your NFT Identity
              </h1>
              <p className="text-white/60 font-light leading-relaxed">
                Create a unique NFT with your username that will be minted on
                the blockchain
              </p>
            </div>
          </div>

          {/* NFT Preview */}
          <div className="space-y-4">
            <h3 className="text-white/80 text-lg font-medium">NFT Preview</h3>
            <div className="flex justify-center">
              {nftPreviewUrl ? (
                <div className="relative">
                  <img
                    src={nftPreviewUrl}
                    alt={`${username} NFT Preview`}
                    className="w-48 h-48 rounded-xl border-2 border-white/20"
                  />
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                    <Badge
                      variant="secondary"
                      className="bg-red-500 text-white"
                    >
                      {username}.nd.avax
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="w-48 h-48 rounded-xl border-2 border-white/20 bg-white/5 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white/40 animate-spin" />
                </div>
              )}
            </div>
          </div>

          {/* Username Validation */}
          <div className="space-y-3">
            <h3 className="text-white/80 text-lg font-medium">
              Username Details
            </h3>
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-white/80">Username:</span>
                <span className="text-white font-medium">{username}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-white/80">Full Label:</span>
                <span className="text-white font-medium">
                  {username}.nd.avax
                </span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-white/80">Validation:</span>
                <Badge
                  variant={
                    validateUsername(username) ? "default" : "destructive"
                  }
                  className={
                    validateUsername(username) ? "bg-green-500" : "bg-red-500"
                  }
                >
                  {validateUsername(username) ? "Valid" : "Invalid"}
                </Badge>
              </div>

              <div className="flex items-center justify-between mt-2">
                <span className="text-white/80">Availability:</span>
                <Badge
                  variant={
                    isUsernameLoading
                      ? "secondary"
                      : isUsernameTaken
                      ? "destructive"
                      : "default"
                  }
                  className={
                    isUsernameLoading
                      ? "bg-gray-500"
                      : isUsernameTaken
                      ? "bg-red-500"
                      : "bg-green-500"
                  }
                >
                  {isUsernameLoading
                    ? "Checking..."
                    : isUsernameTaken
                    ? "Taken"
                    : "Available"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {mintError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span>{mintError.message || "Minting failed"}</span>
              </div>
            </div>
          )}

          {pinataError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span>{pinataError}</span>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Section */}
        <div className="flex-shrink-0 space-y-4 pt-6">
          <div className="flex gap-4">
            <button
              type="button"
              onClick={handleBackToInterests}
              className="flex-1 py-4 px-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white font-medium transition-all duration-300 hover:bg-white/10 hover:border-white/20"
            >
              Back to Interests
            </button>
            <button
              type="button"
              onClick={handleGenerateAndUploadNFT}
              disabled={
                isGeneratingImage ||
                isPinataUploading ||
                !validateUsername(username) ||
                isUsernameTaken === true
              }
              className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:from-red-600 enabled:hover:to-red-700 enabled:shadow-lg enabled:shadow-red-500/25 enabled:transform enabled:hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              {isGeneratingImage || isPinataUploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {isGeneratingImage ? "Generating..." : "Uploading..."}
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Generate & Mint NFT
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Minting Step
  if (step === "minting") {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-6">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-green-400/20 to-green-600/20 backdrop-blur-sm border border-green-400/30 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
            </div>
            <div>
              <h1 className="text-3xl font-light text-white mb-2">
                Minting Your NFT
              </h1>
              <p className="text-white/60 font-light leading-relaxed">
                Please wait while we mint your NFT on the blockchain
              </p>
            </div>
          </div>

          {/* Error Display */}
          {mintFormattedError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <div>
                  <span className="font-medium">Minting Error:</span>
                  <p className="text-sm text-red-300 mt-1">
                    {mintFormattedError}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Minting Progress */}
          <div className="space-y-4">
            <div className="p-6 bg-white/5 rounded-xl border border-white/10">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Status:</span>
                  <span className="text-white font-medium">
                    {isSuccess
                      ? "Completed"
                      : isMinting
                      ? "In Progress"
                      : "Pending"}
                  </span>
                </div>

                {isSuccess && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-white/80">Transaction:</span>
                      <span className="text-white font-medium font-mono text-sm">
                        {hash?.slice(0, 10)}...{hash?.slice(-8)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/80">Label:</span>
                      <span className="text-white font-medium">
                        {userLabel || `${username}.nd.avax`}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Success Message */}
          {isSuccess && (
            <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-xl">
              <div className="flex items-center gap-3 text-green-400">
                <CheckCircle className="w-6 h-6" />
                <div>
                  <h3 className="font-medium">NFT Minted Successfully!</h3>
                  <p className="text-sm text-green-300">
                    Your NoseDive ID has been created on the blockchain.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Section */}
        <div className="flex-shrink-0 space-y-4 pt-6">
          {mintFormattedError ? (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-red-400 text-sm mb-4">
                  Minting failed. Please check the error above and try again.
                </p>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep("nft")}
                    className="flex-1 py-3 px-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white font-medium transition-all duration-300 hover:bg-white/10 hover:border-white/20"
                  >
                    Back to NFT Generation
                  </button>
                  <button
                    type="button"
                    onClick={() => mint(username)}
                    disabled={isMinting}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:from-red-600 enabled:hover:to-red-700"
                  >
                    {isMinting ? "Retrying..." : "Retry Minting"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-white/60 text-sm">
                {isSuccess
                  ? "Redirecting to next step..."
                  : "Please wait, this may take a few moments..."}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Interests Selection Step (Original)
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
        <form onSubmit={handleInterestsSubmit} className="space-y-6">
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
            onClick={handleInterestsSubmit}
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
