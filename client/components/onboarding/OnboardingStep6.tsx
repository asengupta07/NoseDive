"use client";

import { useState } from "react";
import { Wallet, Copy, Check, AlertTriangle, Shield, Download } from "lucide-react";

interface OnboardingStep6Props {
  wallet: { address: string; privateKey: string } | null;
  walletType?: "create" | "import";
  onNext: () => void;
  onBack: () => void;
}

export default function OnboardingStep6({
  wallet,
  walletType = "create",
  onNext,
  onBack,
}: OnboardingStep6Props) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [hasConfirmed, setHasConfirmed] = useState(false);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const downloadWalletInfo = () => {
    if (!wallet) return;
    
    const walletInfo = `NoseDive Wallet Information

Wallet Address: ${wallet.address}
Private Key: ${wallet.privateKey}

⚠️  IMPORTANT SECURITY NOTICE ⚠️
- Never share your private key with anyone
- Store this information securely
- Make multiple backups in different locations
- This private key controls your wallet and funds
- If lost, your funds cannot be recovered

Generated on: ${new Date().toLocaleString()}
`;

    const blob = new Blob([walletInfo], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nosedive-wallet-backup.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasConfirmed) {
      onNext();
    }
  };

  if (!wallet) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-white/70">No wallet information available.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-green-400/20 to-green-600/20 backdrop-blur-sm border border-green-400/30 flex items-center justify-center">
            <Shield className="w-8 h-8 text-green-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              {walletType === "create" ? "Secure Your Wallet" : "Wallet Confirmation"}
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              {walletType === "create" 
                ? "Save your wallet information securely. You'll need this to access your funds."
                : "Confirm your imported wallet details."
              }
            </p>
          </div>
        </div>

        {/* Wallet Information */}
        <div className="space-y-6">
          {/* Wallet Address */}
          <div className="space-y-2">
            <label className="block text-white/80 text-sm font-light">
              Wallet Address
            </label>
            <div className="relative">
              <div className="w-full pl-4 pr-12 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white font-mono text-sm break-all">
                {wallet.address}
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(wallet.address, 'address')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
              >
                {copiedField === 'address' ? (
                  <Check className="w-5 h-5 text-green-400" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Private Key - Only show for new wallets */}
          {walletType === "create" && (
            <>
              <div className="space-y-2">
                <label className="block text-white/80 text-sm font-light">
                  Private Key
                </label>
                <div className="relative">
                  <div className="w-full pl-4 pr-12 py-4 bg-red-400/10 backdrop-blur-sm border border-red-400/20 rounded-xl text-white font-mono text-sm break-all">
                    {wallet.privateKey}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(wallet.privateKey, 'privateKey')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
                  >
                    {copiedField === 'privateKey' ? (
                      <Check className="w-5 h-5 text-green-400" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Download Button - Only for new wallets */}
              <button
                type="button"
                onClick={downloadWalletInfo}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium transition-all duration-300 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-500/25 transform hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download Wallet Backup
              </button>
            </>
          )}

          {/* Import Confirmation Message */}
          {walletType === "import" && (
            <div className="p-4 bg-green-400/10 border border-green-400/20 rounded-xl">
              <p className="text-green-400 text-sm font-medium mb-2">
                ✓ Wallet imported successfully!
              </p>
              <p className="text-white/70 text-sm">
                Your wallet has been imported and is ready to use. Since you provided your own private key, 
                you should already have this information saved securely.
              </p>
            </div>
          )}
        </div>

        {/* Security Warning - Only for new wallets */}
        {walletType === "create" && (
          <>
            <div className="p-6 bg-red-400/10 border border-red-400/20 rounded-xl">
              <h3 className="text-red-400 text-lg font-medium mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-400" />
                ⚠️ CRITICAL SECURITY WARNING ⚠️
              </h3>
              <div className="space-y-3 text-white/90">
                <p className="font-medium">Your private key is the ONLY way to access your wallet and funds.</p>
                <ul className="space-y-2 text-sm">
                  <li>• <strong>NEVER</strong> share your private key with anyone</li>
                  <li>• <strong>NEVER</strong> enter it on any website</li>
                  <li>• <strong>ALWAYS</strong> store it securely offline</li>
                  <li>• <strong>MAKE MULTIPLE BACKUPS</strong> in different locations</li>
                  <li>• <strong>IF LOST</strong>, your funds cannot be recovered</li>
                </ul>
                <p className="text-red-400 font-medium mt-4">
                  This is your responsibility. NoseDive cannot recover lost private keys.
                </p>
              </div>
            </div>

            {/* Confirmation Checkbox - Only for new wallets */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="confirmBackup"
                  checked={hasConfirmed}
                  onChange={(e) => setHasConfirmed(e.target.checked)}
                  className="mt-1 w-5 h-5 text-purple-600 bg-white/5 border-white/20 rounded focus:ring-purple-500 focus:ring-2"
                />
                <label htmlFor="confirmBackup" className="text-white/90 text-sm leading-relaxed">
                  I understand that I am responsible for securing my private key. I have saved it securely and understand that if I lose it, I will lose access to my wallet and funds permanently.
                </label>
              </div>
            </div>
          </>
        )}

        {/* Simple confirmation for imported wallets */}
        {walletType === "import" && (
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="confirmImport"
                checked={hasConfirmed}
                onChange={(e) => setHasConfirmed(e.target.checked)}
                className="mt-1 w-5 h-5 text-purple-600 bg-white/5 border-white/20 rounded focus:ring-purple-500 focus:ring-2"
              />
              <label htmlFor="confirmImport" className="text-white/90 text-sm leading-relaxed">
                I confirm that I have provided my own wallet private key and understand that this wallet will be used for all agent transactions.
              </label>
            </div>
          </div>
        )}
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
            disabled={!hasConfirmed}
            onClick={handleSubmit}
            className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:from-purple-600 enabled:hover:to-purple-700 enabled:shadow-lg enabled:shadow-purple-500/25 enabled:transform enabled:hover:scale-[1.02]"
          >
            I've Secured My Wallet
          </button>
        </div>

        {/* Additional Security Tips */}
        <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
          <h3 className="text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-400" />
            Security Best Practices:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• Store private key in a password manager</li>
            <li>• Write it down and store in a safe deposit box</li>
            <li>• Use hardware wallets for large amounts</li>
            <li>• Never store it on cloud services</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
