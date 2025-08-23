"use client";

import { useState, useEffect } from "react";
import { Lock, Shield } from "lucide-react";

interface OnboardingStep2Props {
  password: string;
  confirmPassword: string;
  onPasswordChange: (password: string) => void;
  onConfirmPasswordChange: (confirmPassword: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function OnboardingStep2({
  password,
  confirmPassword,
  onPasswordChange,
  onConfirmPasswordChange,
  onNext,
  onBack,
}: OnboardingStep2Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const calculatePasswordStrength = (pass: string) => {
    let strength = 0;
    if (pass.length >= 8) strength += 1;
    if (/[a-z]/.test(pass)) strength += 1;
    if (/[A-Z]/.test(pass)) strength += 1;
    if (/[0-9]/.test(pass)) strength += 1;
    if (/[^A-Za-z0-9]/.test(pass)) strength += 1;
    return strength;
  };

  const getStrengthColor = (strength: number) => {
    if (strength <= 2) return "from-red-400 to-red-600";
    if (strength <= 3) return "from-yellow-400 to-yellow-600";
    if (strength <= 4) return "from-blue-400 to-blue-600";
    return "from-green-400 to-green-600";
  };

  const getStrengthText = (strength: number) => {
    if (strength <= 2) return "Weak";
    if (strength <= 3) return "Fair";
    if (strength <= 4) return "Good";
    return "Strong";
  };

  useEffect(() => {
    const strength = calculatePasswordStrength(password);
    setPasswordStrength(strength);
  }, [password]);

  const validateForm = () => {
    const newErrors: string[] = [];

    if (password.length < 8) {
      newErrors.push("Password must be at least 8 characters long");
    }
    if (password !== confirmPassword) {
      newErrors.push("Passwords do not match");
    }
    if (passwordStrength < 3) {
      newErrors.push("Password is too weak");
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onNext();
    }
  };

  const isFormValid =
    password.length >= 8 &&
    password === confirmPassword &&
    passwordStrength >= 3;

  return (
    <div className="h-full flex flex-col">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-400/20 to-purple-600/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center">
            <Lock className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-light text-white mb-2">
              Secure Your Account
            </h1>
            <p className="text-white/60 font-light leading-relaxed">
              Create a strong password to protect your NoseDive account
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Password Field */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="block text-white/80 text-sm font-light"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                className="w-full pl-4 pr-12 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/30 font-light transition-all duration-300 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 focus:ring-2 focus:ring-purple-400/20"
                placeholder="Enter your password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
              >
                {showPassword ? (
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
          </div>

          {/* Password Strength */}
          {password && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-white/60 text-sm">Password strength</span>
                <span
                  className={`text-sm font-medium ${
                    passwordStrength <= 2
                      ? "text-red-400"
                      : passwordStrength <= 3
                        ? "text-yellow-400"
                        : passwordStrength <= 4
                          ? "text-blue-400"
                          : "text-green-400"
                  }`}
                >
                  {getStrengthText(passwordStrength)}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div
                  className={`h-2 rounded-full bg-gradient-to-r ${getStrengthColor(passwordStrength)} transition-all duration-300`}
                  style={{ width: `${(passwordStrength / 5) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <label
              htmlFor="confirmPassword"
              className="block text-white/80 text-sm font-light"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => onConfirmPasswordChange(e.target.value)}
                className="w-full pl-4 pr-12 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white placeholder-white/30 font-light transition-all duration-300 focus:outline-none focus:border-purple-400/50 focus:bg-white/10 focus:ring-2 focus:ring-purple-400/20"
                placeholder="Confirm your password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
              >
                {showConfirmPassword ? (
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
            {confirmPassword && password !== confirmPassword && (
              <p className="text-red-400 text-sm font-light">
                Passwords do not match
              </p>
            )}
            {confirmPassword &&
              password === confirmPassword &&
              password.length >= 8 && (
                <p className="text-green-400 text-sm font-light">
                  ✓ Passwords match!
                </p>
              )}
          </div>

          {/* Error Messages */}
          {errors.length > 0 && (
            <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-xl">
              <ul className="text-red-400 text-sm space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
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
            disabled={!isFormValid}
            onClick={handleSubmit}
            className="flex-1 py-4 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:from-purple-600 enabled:hover:to-purple-700 enabled:shadow-lg enabled:shadow-purple-500/25 enabled:transform enabled:hover:scale-[1.02]"
          >
            Continue
          </button>
        </div>

        {/* Password Requirements */}
        <div className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
          <h3 className="text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-400" />
            Password requirements:
          </h3>
          <ul className="text-white/60 text-sm space-y-1">
            <li>• At least 8 characters long</li>
            <li>• Include uppercase and lowercase letters</li>
            <li>• Include at least one number</li>
            <li>• Include at least one special character</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
