"use client";

import { useState } from "react";
import { Wallet, AlertTriangle } from "lucide-react";

interface OnboardingStep5Props {
  walletType: "create" | "import";
  privateKey: string;
  onWalletTypeChange: (type: "create" | "import") => void;
  onPrivateKeyChange: (key: string) => void;
  onNext: (wallet?: { address: string; privateKey: string }) => void;
  onBack: () => void;
}

export default function OnboardingStep5({
  walletType,
  privateKey,
  onWalletTypeChange,
  onPrivateKeyChange,
  onNext,
  onBack,
}: OnboardingStep5Props) {
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState("");

  const validatePrivateKey = (key: string) => {
    if (walletType === "import") {
      // Remove 0x prefix if present for validation
      const cleanKey = key.replace(/^0x/, '');
      // Basic validation for private key format (64 character hex string)
      const privateKeyRegex = /^[0-9a-fA-F]{64}$/;
      if (!privateKeyRegex.test(cleanKey)) {
        setError(
          "Invalid private key format. Must be a 64-character hexadecimal string (with or without 0x prefix).",
        );
        setIsValid(false);
      } else {
        setError("");
        setIsValid(true);
      }
    } else {
      setIsValid(true);
      setError("");
    }
  };

  const handlePrivateKeyChange = (value: string) => {
    onPrivateKeyChange(value);
    validatePrivateKey(value);
  };

  const handleWalletTypeChange = (type: "create" | "import") => {
    onWalletTypeChange(type);
    onPrivateKeyChange("");
    setError("");
    setIsValid(type === "create");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      if (walletType === "create") {
        // For create mode, generate a new wallet
        const { generateNewWallet: generateWallet } = require('@/lib/wallet');
        const wallet = generateWallet();
        onNext(wallet);
      } else if (walletType === "import" && privateKey) {
        // For import mode, create wallet object from the imported private key
        const { privateKeyToAddress } = require('@/lib/wallet');
        // Ensure private key has 0x prefix
        const formattedPrivateKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
        const wallet = {
          privateKey: formattedPrivateKey,
          address: privateKeyToAddress(formattedPrivateKey)
        };
        onNext(wallet);
      }
    }
  };

  const generateNewWallet = () => {
    // Generate a real wallet
    const { generateNewWallet: generateWallet } = require('@/lib/wallet');
    const wallet = generateWallet();
    onPrivateKeyChange(wallet.privateKey);
    setIsValid(true);
    setError("");
  };

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <Wallet className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Set Up Your Agent Wallet
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Your agent needs a wallet to interact with the NoseDive network
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Wallet Type Selection */}
          <div className="space-y-4">
            <label className="block text-white/80 text-sm font-light mb-3">
              Choose wallet option
            </label>
            <div className="grid grid-cols-1 gap-4">
              <button
                type="button"
                onClick={() => handleWalletTypeChange("create")}
                className={`p-4 rounded-xl border transition-all duration-300 text-left ${
                  walletType === "create"
                    ? "border-purple-400 bg-purple-400/10"
                    : "border-white/10 bg-white/5 backdrop-blur-sm hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      walletType === "create"
                        ? "border-purple-400 bg-purple-400"
                        : "border-white/30"
                    }`}
                  >
                    {walletType === "create" && (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-white font-medium">
                      Create New Wallet
                    </h3>
                    <p className="text-white/60 text-sm">
                      Generate a new wallet for your agent
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleWalletTypeChange("import")}
                className={`p-4 rounded-xl border transition-all duration-300 text-left ${
                  walletType === "import"
                    ? "border-purple-400 bg-purple-400/10"
                    : "border-white/10 bg-white/5 backdrop-blur-sm hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      walletType === "import"
                        ? "border-purple-400 bg-purple-400"
                        : "border-white/30"
                    }`}
                  >
                    {walletType === "import" && (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-white font-medium">
                      Import Existing Wallet
                    </h3>
                    <p className="text-white/60 text-sm">
                      Use an existing private key
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Private Key Input (for import) */}
          {walletType === "import" && (
            <div className="space-y-2">
              <label
                htmlFor="privateKey"
                className="block text-white/80 text-sm font-light"
              >
                Private Key
              </label>
              <div className="relative">
                <input
                  id="privateKey"
                  type={showPrivateKey ? "text" : "password"}
                  value={privateKey}
                  onChange={(e) => handlePrivateKeyChange(e.target.value)}
                  className="w-full pl-4 pr-12 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/30 font-light transition-all duration-300 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 focus:ring-2 focus:ring-purple-400/20"
                  placeholder="Enter your 64-character private key (with or without 0x)"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setShowPrivateKey(!showPrivateKey)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
                >
                  {showPrivateKey ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
              {error && (
                <p className="text-red-400 text-sm font-light">{error}</p>
              )}
              {privateKey && isValid && (
                <p className="text-green-400 text-sm font-light">
                  ✓ Private key is valid!
                </p>
              )}
            </div>
          )}

          {/* Generate Wallet Button (for create) */}
          {walletType === "create" && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={generateNewWallet}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-medium transition-all duration-300 hover:from-green-600 hover:to-green-700 shadow-lg shadow-green-500/25 transform hover:scale-[1.02]"
              >
                Generate New Wallet
              </button>
              {privateKey && (
                <div className="p-4 bg-green-400/10 border border-green-400/20 rounded-xl">
                  <p className="text-green-400 text-sm font-medium mb-2">
                    ✓ New wallet generated!
                  </p>
                  <p className="text-white/60 text-sm">
                    Your private key has been securely generated and stored.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Error Messages */}
          {error && (
            <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-xl">
              <p className="text-red-400 text-sm">{error}</p>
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

        {/* Security Notice */}
        <div className="p-4 bg-yellow-400/10 border border-yellow-400/20 rounded-xl">
          <h3 className="text-yellow-400 text-sm font-medium mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
            Security Notice:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• Never share your private key with anyone</li>
            <li>• Store it securely and make backups</li>
            <li>• This wallet will be used for all agent transactions</li>
            <li>• You can change it later in settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
