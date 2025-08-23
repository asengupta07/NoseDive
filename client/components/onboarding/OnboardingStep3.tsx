"use client";

import { useState } from "react";
import { FileText, Lightbulb } from "lucide-react";

interface OnboardingStep3Props {
  bio: string;
  onBioChange: (bio: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function OnboardingStep3({
  bio,
  onBioChange,
  onNext,
  onBack,
}: OnboardingStep3Props) {
  const [isValid, setIsValid] = useState(false);
  const maxLength = 280;

  const handleBioChange = (value: string) => {
    if (value.length <= maxLength) {
      onBioChange(value);
      setIsValid(value.length >= 10);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onNext();
    }
  };

  const getCharacterCountColor = () => {
    const percentage = (bio.length / maxLength) * 100;
    if (percentage >= 90) return "text-red-400";
    if (percentage >= 75) return "text-yellow-400";
    return "text-white/60";
  };

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <FileText className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Tell Us About Yourself
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Share a bit about yourself with the NoseDive community
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="bio"
              className="block text-white/80 text-sm font-light"
            >
              Bio
            </label>
            <div className="relative">
              <textarea
                id="bio"
                value={bio}
                onChange={(e) => handleBioChange(e.target.value)}
                className="w-full px-4 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/30 font-light transition-all duration-300 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 focus:ring-2 focus:ring-purple-400/20 resize-none"
                placeholder="Share your interests, what you're passionate about, or what brings you to NoseDive..."
                rows={4}
                autoFocus
              />
              <div className="absolute bottom-3 right-3">
                <span
                  className={`text-xs font-light ${getCharacterCountColor()}`}
                >
                  {bio.length}/{maxLength}
                </span>
              </div>
            </div>
            {bio && !isValid && (
              <p className="text-red-400 text-sm font-light">
                Bio must be at least 10 characters long
              </p>
            )}
            {bio && isValid && (
              <p className="text-green-400 text-sm font-light">
                ✓ Bio looks great!
              </p>
            )}
          </div>

          {/* Bio Preview */}
          {bio && (
            <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
              <p className="text-white/60 text-sm font-light mb-2">Preview:</p>
              <p className="text-white font-light leading-relaxed">{bio}</p>
            </div>
          )}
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
            disabled={!isValid}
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
            Bio writing tips:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• Share what excites you about Web3</li>
            <li>• Mention your interests or expertise</li>
            <li>• Keep it authentic and personal</li>
            <li>• You can always update it later</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
