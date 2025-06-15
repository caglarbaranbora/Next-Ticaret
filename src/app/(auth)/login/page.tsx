"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";

interface FormData {
  email: string;
  password?: string;
}

export default function AuthPage() {
  const [step, setStep] = useState<"email" | "login">("email");
  const [formData, setFormData] = useState<FormData>({
    email: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuthStore();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Check if user exists
      const response = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();

      if (data.exists) {
        setStep("login");
      } else {
        // Redirect to register page
        window.location.href = `/register?email=${encodeURIComponent(
          formData.email
        )}`;
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await login(formData.email, formData.password || "");
    } catch (error: any) {
      setError(error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Main Content */}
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
            MY secrète ACCOUNT
          </h1>
        </div>

        {/* Social Login Buttons */}
        {step === "email" && (
          <div className="space-y-4 mb-8">
            <Button
              variant="outline"
              className="w-full h-12 border-gray-300 hover:bg-gray-50 text-black font-normal"
            >
              <span className="mr-2">G</span>
              CONTINUE WITH GOOGLE
            </Button>
            <Button
              variant="outline"
              className="w-full h-12 border-gray-300 hover:bg-gray-50 text-black font-normal"
            >
              <span className="mr-2">🍎</span>
              CONTINUE WITH APPLE
            </Button>
          </div>
        )}

        <div className="text-center mb-6">
          <span className="text-sm text-gray-500 uppercase tracking-[0.1em]">
            OR
          </span>
        </div>

        {/* Email Step */}
        {step === "email" && (
          <div>
            <h2 className="text-lg font-light text-black text-center mb-6 tracking-[0.05em] uppercase">
              CONTINUE WITH YOUR EMAIL ADDRESS
            </h2>
            <p className="text-sm text-gray-600 text-center mb-8">
              Sign in with your email and password or create a profile if you
              are new.
            </p>

            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div>
                <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
                  Email*
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="w-full h-12 border-gray-300 focus:border-black text-black"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-black hover:bg-gray-800 text-white font-normal uppercase tracking-[0.1em]"
              >
                {isLoading ? "LOADING..." : "CONTINUE"}
              </Button>
            </form>
          </div>
        )}

        {/* Login Step */}
        {step === "login" && (
          <div>
            <h2 className="text-lg font-light text-black text-center mb-6 tracking-[0.05em] uppercase">
              WELCOME BACK
            </h2>
            <p className="text-sm text-gray-600 text-center mb-8">
              Sign in to your secrète account.
            </p>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
                  Email*
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="w-full h-12 border-gray-300 focus:border-black bg-gray-50 text-black"
                  disabled
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
                  Password*
                </label>
                <Input
                  type="password"
                  value={formData.password || ""}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  className="w-full h-12 border-gray-300 focus:border-black text-black"
                  required
                />
              </div>

              {error && (
                <div className="text-red-600 text-sm text-center">{error}</div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-black hover:bg-gray-800 text-white font-normal uppercase tracking-[0.1em]"
              >
                {isLoading ? "SIGNING IN..." : "SIGN IN"}
              </Button>
            </form>

            <div className="text-center mt-6">
              <Link
                href="/forgot-password"
                className="text-sm text-gray-600 underline"
              >
                Forgot your password?
              </Link>
            </div>
          </div>
        )}

        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link href="/register" className="text-black underline">
              Create Account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
