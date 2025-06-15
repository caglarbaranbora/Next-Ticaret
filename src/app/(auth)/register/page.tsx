"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

interface FormData {
  email: string;
  firstName: string;
  lastName: string;
  title: string;
  dateOfBirth: {
    day: string;
    month: string;
    year: string;
  };
  createPassword: string;
  agreeToTerms: boolean;
  agreeToMarketing: boolean;
}

export default function RegisterPage() {
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState<FormData>({
    email: "",
    firstName: "",
    lastName: "",
    title: "",
    dateOfBirth: { day: "", month: "", year: "" },
    createPassword: "",
    agreeToTerms: false,
    agreeToMarketing: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Get email from URL params
  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setFormData((prev) => ({ ...prev, email: emailParam }));
    }
  }, [searchParams]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validation
    if (!formData.createPassword) {
      setError("Please create a password");
      setIsLoading(false);
      return;
    }

    if (!formData.firstName || !formData.lastName) {
      setError("Please enter your first and last name");
      setIsLoading(false);
      return;
    }

    if (!formData.title) {
      setError("Please select a title");
      setIsLoading(false);
      return;
    }

    if (!formData.agreeToTerms) {
      setError("Please agree to the terms and conditions");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.createPassword,
          firstName: formData.firstName,
          lastName: formData.lastName,
          title: formData.title,
          dateOfBirth: formData.dateOfBirth,
          agreeToTerms: formData.agreeToTerms,
          agreeToMarketing: formData.agreeToMarketing,
        }),
      });

      if (response.ok) {
        // Redirect to OTP verification
        window.location.href = `/verify-otp?email=${encodeURIComponent(
          formData.email
        )}`;
      } else {
        const data = await response.json();
        setError(data.message || "Registration failed");
      }
    } catch (error: any) {
      setError(error.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof FormData] as any),
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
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
            CREATE YOUR secrète ACCOUNT
          </h1>
        </div>

        {/* Social Login Buttons */}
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

        <div className="text-center mb-6">
          <span className="text-sm text-gray-500 uppercase tracking-[0.1em]">
            OR
          </span>
        </div>

        <h2 className="text-lg font-light text-black text-center mb-6 tracking-[0.05em] uppercase">
          CONTINUE WITH YOUR EMAIL ADDRESS
        </h2>
        <p className="text-sm text-gray-600 text-center mb-8">
          Create your profile with your email and personal information.
        </p>

        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
              Email*
            </label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              className={`w-full h-12 border-gray-300 focus:border-black text-black ${
                searchParams.get("email") ? "bg-gray-50" : ""
              }`}
              disabled={!!searchParams.get("email")}
              required
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
              Create Password*
            </label>
            <Input
              type="password"
              placeholder="Create your password"
              value={formData.createPassword}
              onChange={(e) =>
                handleInputChange("createPassword", e.target.value)
              }
              className="w-full h-12 border-gray-300 focus:border-black text-black placeholder:text-gray-400"
              required
            />
            <div className="text-xs text-gray-500 mt-2 space-y-1">
              <p>• Please enter at least 8 characters</p>
              <p>• Please enter at least 1 number</p>
              <p>• Please enter one special character (! @ # $ % ^ & *)</p>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
              Select Title*
            </label>
            <select
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              className="w-full h-12 border border-gray-300 focus:border-black bg-white text-black"
              required
            >
              <option value="">Select Title</option>
              <option value="Mr">Mr</option>
              <option value="Ms">Ms</option>
              <option value="Mrs">Mrs</option>
              <option value="Dr">Dr</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
              First Name*
            </label>
            <Input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleInputChange("firstName", e.target.value)}
              className="w-full h-12 border-gray-300 focus:border-black text-black"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
              Last Name*
            </label>
            <Input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleInputChange("lastName", e.target.value)}
              className="w-full h-12 border-gray-300 focus:border-black text-black"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-2 uppercase tracking-[0.1em]">
              Date of Birth*
            </label>
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="text"
                placeholder="DD"
                value={formData.dateOfBirth.day}
                onChange={(e) =>
                  handleInputChange("dateOfBirth.day", e.target.value)
                }
                className="h-12 border-gray-300 focus:border-black text-center text-black placeholder:text-gray-400"
                maxLength={2}
              />
              <Input
                type="text"
                placeholder="MM"
                value={formData.dateOfBirth.month}
                onChange={(e) =>
                  handleInputChange("dateOfBirth.month", e.target.value)
                }
                className="h-12 border-gray-300 focus:border-black text-center text-black placeholder:text-gray-400"
                maxLength={2}
              />
              <Input
                type="text"
                placeholder="YYYY"
                value={formData.dateOfBirth.year}
                onChange={(e) =>
                  handleInputChange("dateOfBirth.year", e.target.value)
                }
                className="h-12 border-gray-300 focus:border-black text-center text-black placeholder:text-gray-400"
                maxLength={4}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start space-x-2">
              <Checkbox
                checked={formData.agreeToTerms}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    agreeToTerms: Boolean(checked),
                  }))
                }
              />
              <label className="text-xs text-gray-600 leading-relaxed">
                I agree that my personal information may be transferred outside
                the country of residence as described in the privacy policy.
              </label>
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox
                checked={formData.agreeToMarketing}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    agreeToMarketing: Boolean(checked),
                  }))
                }
              />
              <label className="text-xs text-gray-600 leading-relaxed">
                I would like to receive updates about secrète new arrivals,
                exclusive products, tailored services and to be informed about
                promotional events based on my interests.
              </label>
            </div>
          </div>

          <div className="text-xs text-gray-600 leading-relaxed">
            By choosing "Create my profile", you confirm that you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms of Use
            </Link>{" "}
            that you have read our updated{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>{" "}
            and that you want to create your secrète profile.
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-black hover:bg-gray-800 text-white font-normal uppercase tracking-[0.1em]"
          >
            {isLoading ? "CREATING ACCOUNT..." : "CREATE MY PROFILE"}
          </Button>
        </form>

        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="text-black underline">
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
