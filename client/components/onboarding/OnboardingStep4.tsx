"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, FileText, Upload, CheckCircle, Loader2 } from "lucide-react";
import { usePinata } from "@/lib/use-pinata";

interface OnboardingStep4Props {
  profilePic: File | null;
  profilePicUrl: string | null;
  onProfilePicChange: (file: File | null) => void;
  onProfilePicUrlChange: (url: string | null) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function OnboardingStep4({
  profilePic,
  profilePicUrl,
  onProfilePicChange,
  onProfilePicUrlChange,
  onNext,
  onBack,
}: OnboardingStep4Props) {
  const {
    uploadFile,
    isUploading,
    error: pinataError,
    clearError,
  } = usePinata();
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(profilePicUrl);

  // Update preview when profilePicUrl changes
  useEffect(() => {
    setPreviewUrl(profilePicUrl);
  }, [profilePicUrl]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (file && file.type.startsWith("image/")) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        alert("File size must be less than 5MB");
        return;
      }

      try {
        clearError();

        // Upload to Pinata
        const result = await uploadFile(file);

        if (result) {
          // Generate IPFS gateway URL
          const ipfsUrl = `https://azure-selective-termite-612.mypinata.cloud/ipfs/${result.cid}`;

          onProfilePicChange(file);
          onProfilePicUrlChange(ipfsUrl);
          setPreviewUrl(ipfsUrl);
        } else {
          alert("Upload failed. Please try again.");
        }
      } catch (error) {
        console.error("Upload error:", error);
        alert("Upload failed. Please try again.");
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemoveImage = () => {
    onProfilePicChange(null);
    onProfilePicUrlChange(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <Camera className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Add a Profile Picture
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Upload a photo to personalize your profile (optional)
            </p>
          </div>
        </div>

        {/* Error Display */}
        {pinataError && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
            <div className="flex items-center gap-2 text-red-400">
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
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{pinataError}</span>
              <button
                type="button"
                onClick={clearError}
                className="ml-auto text-red-300 hover:text-red-200 text-sm"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Picture Upload */}
          <div className="space-y-4">
            {!previewUrl && !profilePicUrl ? (
              <div
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                  isDragOver
                    ? "border-purple-400 bg-purple-400/10"
                    : "border-white/20 bg-white/5 backdrop-blur-sm hover:border-white/30 hover:bg-white/10"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {isUploading && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 mx-auto rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-white font-medium">
                          Uploading to IPFS...
                        </p>
                        <p className="text-white/60 text-sm">
                          This may take a few moments
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-white/10 flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-white/40"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white font-medium mb-2">
                      {isDragOver
                        ? "Drop your image here"
                        : "Upload a profile picture"}
                    </p>
                    <p className="text-white/60 text-sm mb-4">
                      Drag and drop an image, or click to browse. Images are
                      uploaded to IPFS.
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-6 py-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white font-medium transition-all duration-300 hover:bg-white/20 hover:border-white/30"
                    >
                      Choose File
                    </button>
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative w-32 h-32 mx-auto">
                  <img
                    src={previewUrl || profilePicUrl || ""}
                    alt="Profile preview"
                    className="w-full h-full object-cover rounded-full border-4 border-white/20"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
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
                </div>
                <div className="text-center">
                  <p className="text-white/80 text-sm mb-2">
                    Profile picture uploaded to IPFS!
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-purple-400 text-sm hover:text-purple-300 transition-colors"
                  >
                    Choose different image
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </div>
              </div>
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
            onClick={handleSubmit}
            className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium transition-all duration-300 hover:from-purple-600 hover:to-purple-700 shadow-lg shadow-purple-500/25 transform hover:scale-[1.02]"
          >
            Continue
          </button>
        </div>

        {/* File Requirements */}
        <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
          <h3 className="text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            File requirements:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• JPG, PNG, or GIF format</li>
            <li>• Maximum file size: 5MB</li>
            <li>• Recommended size: 400x400 pixels</li>
            <li>• Square images work best</li>
            <li>• Images are stored on IPFS for decentralization</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
