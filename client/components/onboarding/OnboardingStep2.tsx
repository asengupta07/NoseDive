"use client";

import { useState } from "react";
import { User, Lightbulb } from "lucide-react";

interface OnboardingStep2Props {
  handle: string;
  onHandleChange: (handle: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function OnboardingStep2({
  handle,
  onHandleChange,
  onNext,
  onBack,
}: OnboardingStep2Props) {
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState("");

  const validateHandle = (value: string) => {
    const handleRegex = /^[a-zA-Z0-9_]{3,20}$/;
    const isValidFormat = handleRegex.test(value);
    const isAvailable = value.length >= 3; // In a real app, you'd check against a database

    if (!isValidFormat) {
      setError(
        "Handle must be 3-20 characters, letters, numbers, and underscores only"
      );
      setIsValid(false);
    } else if (!isAvailable) {
      setError("Handle is already taken");
      setIsValid(false);
    } else {
      setError("");
      setIsValid(true);
    }
  };

  const handleInputChange = (value: string) => {
    onHandleChange(value);
    validateHandle(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onNext();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <User className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Choose Your Handle
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              This will be your unique identity on NoseDive. Choose something
              memorable!
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="handle"
              className="block text-white/80 text-sm font-light"
            >
              Handle
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40 text-lg">
                @
              </div>
              <input
                id="handle"
                type="text"
                value={handle}
                onChange={(e) => handleInputChange(e.target.value)}
                className="w-full pl-10 pr-4 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/30 font-light transition-all duration-300 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 focus:ring-2 focus:ring-purple-400/20"
                placeholder="yourhandle"
                autoComplete="off"
                autoFocus
              />
              {handle && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  {isValid ? (
                    <div className="w-5 h-5 rounded-full bg-green-400/20 border border-green-400/40 flex items-center justify-center">
                      <svg
                        className="w-3 h-3 text-green-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-red-400/20 border border-red-400/40 flex items-center justify-center">
                      <svg
                        className="w-3 h-3 text-red-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              )}
            </div>
            {error && (
              <p className="text-red-400 text-sm font-light">{error}</p>
            )}
            {handle && isValid && (
              <p className="text-green-400 text-sm font-light">
                ✓ Handle is available!
              </p>
            )}
          </div>

          {/* Handle Preview */}
          {handle && (
            <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
              <p className="text-white/60 text-sm font-light mb-2">Preview:</p>
              <p className="text-white font-medium">@{`${handle}.avax.nd`}</p>
            </div>
          )}
        </form>
      </div>

      {/* Fixed Bottom Section */}
      <div className="flex-shrink-0 space-y-4 pt-6">
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-4 px-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white font-medium transition-all duration-300 hover:bg-white/10 hover:border-white/20"
          >
            Back
          </button>
          {/* Next Button */}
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
            Tips for a great handle:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• Keep it short and memorable</li>
            <li>• Use letters, numbers, and underscores</li>
            <li>• Avoid special characters</li>
            <li>• Make it unique to you</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
