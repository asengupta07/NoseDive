"use client";

import { useEffect } from "react";
import { Wallet } from "lucide-react";
import { ConnectKitButton } from "connectkit";
import { useAccount } from "wagmi";

interface OnboardingStep2Props {
  walletAddress: string;
  onWalletConnected: (address: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function OnboardingStep2({
  walletAddress,
  onWalletConnected,
  onNext,
  onBack,
}: OnboardingStep2Props) {
  const { address, isConnected } = useAccount();

  useEffect(() => {
    if (isConnected && address) {
      if (address !== walletAddress) onWalletConnected(address);
      // If wallet is connected, we can allow immediate next
    }
  }, [isConnected, address, walletAddress, onWalletConnected]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-6">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <Wallet className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Connect Your Wallet
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Connect a wallet to use your decentralized identity on NoseDive.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-center">
            <div className="flex justify-center">
              <ConnectKitButton />
            </div>
            {isConnected && address && (
              <p className="text-green-400 text-sm font-medium mt-3">
                ✓ Connected: {address}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-shrink-0 space-y-4 pt-6">
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-4 px-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white font-medium transition-all duration-300 hover:bg-white/10 hover:border-white/20"
          >
            Back
          </button>
          <button
            type="button"
            disabled={!isConnected || !address}
            onClick={onNext}
            className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:from-purple-600 enabled:hover:to-purple-700 enabled:shadow-lg enabled:shadow-purple-500/25 enabled:transform enabled:hover:scale-[1.02]"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
