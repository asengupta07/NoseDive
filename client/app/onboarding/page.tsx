"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import OnboardingStep1 from "@/components/onboarding/OnboardingStep1";
import OnboardingStep2 from "@/components/onboarding/OnboardingStep2";
import OnboardingStep3 from "@/components/onboarding/OnboardingStep3";
import OnboardingStep4 from "@/components/onboarding/OnboardingStep4";
import OnboardingStep5 from "@/components/onboarding/OnboardingStep5";
import OnboardingStep6 from "@/components/onboarding/OnboardingStep6";
import OnboardingStep7 from "@/components/onboarding/OnboardingStep7";
import OnboardingStep8 from "@/components/onboarding/OnboardingStep8";
import DarkVeil from "@/components/DarkVeil/DarkVeil";
import { useUser } from "@/lib/user-context";
import { ChatService } from "@/lib/chat-service";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import {
  generateSaltBase64,
  saveAgentPrivateKeyLocally,
} from "@/lib/secure-storage";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setUser, updateUserProfile, isInitialized } = useUser();
  const [currentStep, setCurrentStep] = useState(1);
  const [isCompleting, setIsCompleting] = useState(false);
  const [generatedWallet, setGeneratedWallet] = useState<{
    address: string;
    privateKey: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    handle: "",
    bio: "",
    profilePic: null as File | null,
    profilePicUrl: null as string | null,
    walletType: "create" as "create" | "import",
    privateKey: "",
    walletAddress: "",
    interests: [] as string[],
    suggestedFollows: [] as string[],
    encryptionSalt: "",
  });

  const form = useForm({
    defaultValues: {
      handle: "",
      bio: "",
      profilePic: null as File | null,
      profilePicUrl: null as string | null,
      walletType: "create" as "create" | "import",
      privateKey: "",
      walletAddress: "",
      interests: [] as string[],
      suggestedFollows: [] as string[],
    },
  });

  // Load existing progress from DB
  useEffect(() => {
    const loadProgress = async () => {
      if (formData.walletAddress) {
        try {
          const response = await fetch(
            `/api/onboarding/progressive?walletAddress=${formData.walletAddress}`
          );
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.user) {
              const userData = data.user;

              // Update form data with existing progress
              if (userData.handle) {
                updateFormData("handle", userData.handle);
                form.setValue("handle", userData.handle);
              }
              if (userData.bio) {
                updateFormData("bio", userData.bio);
                form.setValue("bio", userData.bio);
              }
              if (userData.profilePicUrl) {
                updateFormData("profilePicUrl", userData.profilePicUrl);
                form.setValue("profilePicUrl", userData.profilePicUrl);
              }
              if (userData.interests && userData.interests.length > 0) {
                const interestNames = userData.interests.map(
                  (interest: any) => interest.name
                );
                updateFormData("interests", interestNames);
                form.setValue("interests", interestNames);
              }

              // Set current step
              if (userData.currentStep && userData.currentStep > 1) {
                setCurrentStep(userData.currentStep);
              }
            }
          }
        } catch (error) {
          console.warn("Failed to load progress:", error);
        }
      }
    };

    loadProgress();
  }, [formData.walletAddress]);

  // Enforce wallet-first: if user is onboarded, go to feed
  useEffect(() => {
    if (isInitialized && user?.isOnboarded) {
      router.push("/feed");
    }
  }, [isInitialized, user, router]);

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveProgressToDB = async (step: number, additionalData: any = {}) => {
    try {
      const payload = {
        step,
        walletAddress:
          form.getValues("walletAddress") || formData.walletAddress,
        handle: form.getValues("handle") || formData.handle,
        bio: form.getValues("bio") || formData.bio,
        profilePicUrl:
          form.getValues("profilePicUrl") || formData.profilePicUrl,
        interests: form.getValues("interests") || formData.interests,
        ...additionalData,
      };

      const response = await fetch("/api/onboarding/progressive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.warn("Failed to save progress to DB");
      }
    } catch (error) {
      console.warn("Error saving progress:", error);
    }
  };

  const nextStep = () => {
    if (currentStep < 8) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleOnboardingComplete = async () => {
    setIsCompleting(true);
    try {
      // Use the connected or generated wallet
      let walletAddress =
        form.getValues("walletAddress") || user?.walletAddress || "";
      let privateKey = form.getValues("privateKey") || formData.privateKey;
      if (generatedWallet) {
        walletAddress = generatedWallet.address;
        privateKey = generatedWallet.privateKey;
      }
      if (!walletAddress || !privateKey) {
        throw new Error("Wallet not connected or private key missing");
      }

      // Create user profile
      const values = form.getValues();
      const userProfile = {
        handle: values.handle || formData.handle,
        bio: values.bio || formData.bio,
        profilePic: values.profilePic || formData.profilePic,
        interests: values.interests || formData.interests,
        suggestedFollows: values.suggestedFollows || formData.suggestedFollows,
        walletAddress,
        isOnboarded: true,
        encryptionSalt: "",
      };

      // Generate salt, encrypt and store agent private key locally
      const saltBase64 = generateSaltBase64();
      await saveAgentPrivateKeyLocally(privateKey, saltBase64);

      // Persist to DB (excluding suggested follows and private key)
      try {
        await fetch("/api/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            handle: userProfile.handle,
            bio: userProfile.bio,
            profilePicUrl: null,
            walletAddress: userProfile.walletAddress,
            encryptionSalt: saltBase64,
            interests: userProfile.interests,
          }),
        });
      } catch (e) {
        console.warn("Failed to persist onboarding to DB", e);
      }

      // Save user profile locally
      setUser({ ...userProfile, encryptionSalt: saltBase64 });

      // Initialize AI agent
      if (privateKey) {
        const agentResult = await ChatService.initializeAgent(privateKey);
        if (!agentResult.success) {
          console.warn("Failed to initialize AI agent:", agentResult.error);
        }
      }

      // Move to suggested follows step
      nextStep();
    } catch (error) {
      console.error("Error completing onboarding:", error);
      setIsCompleting(false);
    } finally {
      setIsCompleting(false);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleWalletGenerated = (wallet?: {
    address: string;
    privateKey: string;
  }) => {
    if (wallet) {
      setGeneratedWallet(wallet);
    }
    nextStep();
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <OnboardingStep1
            walletAddress={form.getValues("walletAddress")}
            onWalletConnected={async (addr) => {
              form.setValue("walletAddress", addr);
              updateFormData("walletAddress", addr);
              await saveProgressToDB(1, { walletAddress: addr });
            }}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <OnboardingStep2
            handle={formData.handle}
            onHandleChange={(value) => {
              updateFormData("handle", value);
              form.setValue("handle", value);
            }}
            onNext={async () => {
              await saveProgressToDB(2, { handle: formData.handle });
              nextStep();
            }}
            onBack={prevStep}
          />
        );
      case 3:
        return (
          <OnboardingStep3
            bio={formData.bio}
            onBioChange={(value) => {
              updateFormData("bio", value);
              form.setValue("bio", value);
            }}
            onNext={async () => {
              await saveProgressToDB(3, { bio: formData.bio });
              nextStep();
            }}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <OnboardingStep4
            profilePic={formData.profilePic}
            profilePicUrl={formData.profilePicUrl}
            onProfilePicChange={(value) => {
              updateFormData("profilePic", value);
              form.setValue("profilePic", value);
            }}
            onProfilePicUrlChange={(value) => {
              updateFormData("profilePicUrl", value);
              form.setValue("profilePicUrl", value);
            }}
            onNext={async () => {
              await saveProgressToDB(4, {
                profilePicUrl: formData.profilePicUrl,
              });
              nextStep();
            }}
            onBack={prevStep}
          />
        );
      case 5:
        return (
          <OnboardingStep5
            walletType={form.getValues("walletType")}
            privateKey={form.getValues("privateKey")}
            onWalletTypeChange={(type) => {
              updateFormData("walletType", type);
              form.setValue("walletType", type);
            }}
            onPrivateKeyChange={(key) => {
              updateFormData("privateKey", key);
              form.setValue("privateKey", key);
            }}
            onNext={handleWalletGenerated}
            onBack={prevStep}
          />
        );
      case 6:
        return (
          <OnboardingStep6
            wallet={
              generatedWallet ||
              (form.getValues("walletType") === "import" &&
              form.getValues("privateKey")
                ? {
                    privateKey: form.getValues("privateKey").startsWith("0x")
                      ? form.getValues("privateKey")
                      : `0x${form.getValues("privateKey")}`,
                    address: require("@/lib/wallet").privateKeyToAddress(
                      (form.getValues("privateKey").startsWith("0x")
                        ? form.getValues("privateKey")
                        : `0x${form.getValues("privateKey")}`) as `0x${string}`
                    ),
                  }
                : null)
            }
            walletType={form.getValues("walletType")}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 7:
        return (
          <OnboardingStep7
            interests={formData.interests}
            onInterestsChange={(value) => {
              updateFormData("interests", value);
              form.setValue("interests", value);
            }}
            onNext={async () => {
              await saveProgressToDB(7, { interests: formData.interests });
              handleOnboardingComplete();
            }}
            onBack={prevStep}
            username={formData.handle}
            walletAddress={formData.walletAddress}
            privateKey={formData.privateKey}
          />
        );
      case 8:
        return (
          <OnboardingStep8
            suggestedFollows={formData.suggestedFollows}
            onSuggestedFollowsChange={(value) =>
              updateFormData("suggestedFollows", value)
            }
            onComplete={() => router.push("/feed")}
            onBack={prevStep}
            isCompleting={isCompleting}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div
        style={{
          width: "100%",
          height: "100vh",
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: -1000,
        }}
      >
        <DarkVeil
          hueShift={280}
          noiseIntensity={0.02}
          scanlineIntensity={0.1}
          speed={0.3}
          warpAmount={0.02}
        />
      </div>

      <div className="h-screen flex items-center justify-center relative z-10 p-30">
        <div className="w-full max-w-md h-full flex flex-col">
          {/* Progress Bar */}
          <div className="flex-shrink-0 mb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-white/60 text-sm font-light">
                Step {currentStep} of 8
              </span>
              <span className="text-white/80 text-sm font-light">
                {Math.round((currentStep / 8) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1">
              <div
                className="bg-gradient-to-r from-purple-400 to-purple-600 h-1 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(currentStep / 8) * 100}%` }}
              />
            </div>
          </div>

          {/* Step Content */}
          <div className="flex-1 overflow-hidden">
            <Form {...form}>{renderStep()}</Form>
          </div>
        </div>
      </div>
    </>
  );
}
