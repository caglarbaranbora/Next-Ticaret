"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";

export default function VerifyOTPPage() {
  const [otp, setOTP] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [countdown, setCountdown] = useState(0);

  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    const emailFromUrl = searchParams.get("email");
    if (!emailFromUrl) {
      setError("Invalid verification link");
      return;
    }
    setEmail(emailFromUrl);
  }, [searchParams]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOTPChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit

    const newOTP = [...otp];
    newOTP[index] = value;
    setOTP(newOTP);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are entered
    if (newOTP.every((digit) => digit !== "") && newOTP.join("").length === 6) {
      handleSubmit(newOTP.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (otpCode?: string) => {
    const code = otpCode || otp.join("");

    if (code.length !== 6) {
      setError("Please enter the 6-digit verification code");
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otpCode: code }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Email verified successfully!");
        await checkAuth();
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        setError(data.error || "Verification failed");
        setOTP(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("New verification code sent!");
        setCountdown(60);
        setOTP(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      } else {
        setError(data.error || "Failed to send code");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <main className="max-w-md mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-8">
            <Image
              src="/assets/images/secrete.png"
              alt="secrète"
              width={150}
              height={50}
              priority
            />
          </Link>
          <h1 className="text-2xl font-light text-black tracking-[0.1em] uppercase mb-4">
            VERIFY YOUR EMAIL
          </h1>
          <p className="text-sm text-gray-600 mb-8">
            We've sent a 6-digit verification code to
            <br />
            <span className="font-medium text-black">{email}</span>
          </p>
        </div>

        <div className="space-y-8">
          {/* OTP Input */}
          <div>
            <label className="block text-xs text-gray-600 mb-4 uppercase tracking-[0.1em] text-center">
              Enter Verification Code
            </label>
            <div className="flex justify-center space-x-3">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]"
                  maxLength={1}
                  value={digit}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleOTPChange(index, e.target.value.replace(/\D/g, ""))
                  }
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-lg font-medium border-gray-300 focus:border-black text-black"
                  disabled={isLoading}
                />
              ))}
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded">
              {error}
            </div>
          )}

          {message && (
            <div className="text-green-600 text-sm text-center bg-green-50 p-3 rounded">
              {message}
            </div>
          )}

          {/* Verify Button */}
          <Button
            onClick={() => handleSubmit()}
            disabled={isLoading || otp.some((digit) => digit === "")}
            className="w-full h-12 bg-black hover:bg-gray-800 text-white font-normal uppercase tracking-[0.1em] disabled:opacity-50"
          >
            {isLoading ? "VERIFYING..." : "VERIFY EMAIL"}
          </Button>

          {/* Resend Code */}
          <div className="text-center space-y-4">
            <p className="text-sm text-gray-600">Didn't receive the code?</p>

            {countdown > 0 ? (
              <p className="text-sm text-gray-500">
                Resend code in {countdown} seconds
              </p>
            ) : (
              <Button
                variant="outline"
                onClick={handleResendOTP}
                disabled={isResending}
                className="h-10 border-gray-300 hover:bg-gray-50 text-black font-normal uppercase tracking-[0.1em]"
              >
                {isResending ? "SENDING..." : "RESEND CODE"}
              </Button>
            )}
          </div>

          {/* Back to Login */}
          <div className="text-center pt-8">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-black transition-colors uppercase tracking-[0.05em]"
            >
              ← Back to Sign In
            </Link>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-16 text-center">
          <h3 className="text-lg font-light text-black mb-6 tracking-[0.05em] uppercase">
            NEED HELP?
          </h3>

          <div className="space-y-4 text-sm text-gray-600">
            <p>
              If you're having trouble receiving the verification code, please
              check your spam folder or contact our support team.
            </p>

            <Link
              href="/contact"
              className="inline-block text-black hover:text-gray-600 transition-colors uppercase tracking-[0.05em] font-medium"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
