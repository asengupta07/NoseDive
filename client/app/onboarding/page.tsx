"use client";

import { useState } from "react";
import OnboardingStep1 from "@/components/onboarding/OnboardingStep1";
import OnboardingStep2 from "@/components/onboarding/OnboardingStep2";
import OnboardingStep3 from "@/components/onboarding/OnboardingStep3";
import OnboardingStep4 from "@/components/onboarding/OnboardingStep4";
import OnboardingStep5 from "@/components/onboarding/OnboardingStep5";
import OnboardingStep6 from "@/components/onboarding/OnboardingStep6";
import OnboardingStep7 from "@/components/onboarding/OnboardingStep7";
import DarkVeil from "@/components/DarkVeil/DarkVeil";

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    handle: "",
    password: "",
    confirmPassword: "",
    bio: "",
    profilePic: null as File | null,
    walletType: "create" as "create" | "import",
    privateKey: "",
    interests: [] as string[],
    suggestedFollows: [] as string[],
  });

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < 7) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <OnboardingStep1
            handle={formData.handle}
            onHandleChange={(value) => updateFormData("handle", value)}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <OnboardingStep2
            password={formData.password}
            confirmPassword={formData.confirmPassword}
            onPasswordChange={(value) => updateFormData("password", value)}
            onConfirmPasswordChange={(value) =>
              updateFormData("confirmPassword", value)
            }
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 3:
        return (
          <OnboardingStep3
            bio={formData.bio}
            onBioChange={(value) => updateFormData("bio", value)}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <OnboardingStep4
            profilePic={formData.profilePic}
            onProfilePicChange={(value) => updateFormData("profilePic", value)}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 5:
        return (
          <OnboardingStep5
            walletType={formData.walletType}
            privateKey={formData.privateKey}
            onWalletTypeChange={(value) => updateFormData("walletType", value)}
            onPrivateKeyChange={(value) => updateFormData("privateKey", value)}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 6:
        return (
          <OnboardingStep6
            interests={formData.interests}
            onInterestsChange={(value) => updateFormData("interests", value)}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 7:
        return (
          <OnboardingStep7
            suggestedFollows={formData.suggestedFollows}
            onSuggestedFollowsChange={(value) =>
              updateFormData("suggestedFollows", value)
            }
            onComplete={() => {
              // Handle completion - redirect to main app
              console.log("Onboarding complete:", formData);
            }}
            onBack={prevStep}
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
                Step {currentStep} of 7
              </span>
              <span className="text-white/80 text-sm font-light">
                {Math.round((currentStep / 7) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1">
              <div
                className="bg-gradient-to-r from-purple-400 to-purple-600 h-1 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(currentStep / 7) * 100}%` }}
              />
            </div>
          </div>

          {/* Step Content */}
          <div className="flex-1 overflow-hidden">{renderStep()}</div>
        </div>
      </div>
    </>
  );
}
