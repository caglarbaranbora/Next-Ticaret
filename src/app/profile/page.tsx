"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Calendar,
  ShoppingBag,
  MapPin,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import ChangePasswordCard from "@/components/profile/ChangePasswordCard";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });
  const router = useRouter();

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setLoading(true);
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        updateUser(data.user);
        toast.success("Profile updated successfully");
        setIsEditing(false);
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });
    }
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
            ACCOUNT SETTINGS
          </h1>
          <p className="text-gray-600 text-sm tracking-wide">
            Manage your personal information and preferences
          </p>
        </div>

        <div className="space-y-8">
          {/* Profile Information */}
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center text-lg font-medium text-black tracking-[0.05em] uppercase">
                <User className="mr-3 h-5 w-5" />
                PROFILE INFORMATION
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label
                        htmlFor="name"
                        className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                      >
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="mt-2 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                        required
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="email"
                        className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                      >
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="mt-2 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                        required
                      />
                    </div>
                  </div>
                  <div className="flex space-x-4 pt-4">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
                    >
                      {loading ? "SAVING..." : "SAVE CHANGES"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                    >
                      CANCEL
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="text-sm font-medium text-gray-600 tracking-[0.02em] uppercase">
                        Full Name
                      </Label>
                      <p className="mt-2 text-black font-medium">{user.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600 tracking-[0.02em] uppercase">
                        Email Address
                      </Label>
                      <div className="flex items-center space-x-3 mt-2">
                        <p className="text-black font-medium">{user.email}</p>
                        <Badge
                          className={`text-xs tracking-[0.05em] uppercase ${
                            user.emailVerified
                              ? "bg-green-50 text-green-800 border-green-200"
                              : "bg-red-50 text-red-800 border-red-200"
                          }`}
                        >
                          {user.emailVerified ? "VERIFIED" : "UNVERIFIED"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-4 pt-4">
                    <Button
                      onClick={() => setIsEditing(true)}
                      className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
                    >
                      EDIT PROFILE
                    </Button>
                    {!user.emailVerified && (
                      <Button
                        variant="outline"
                        className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                      >
                        VERIFY EMAIL
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center text-lg font-medium text-black tracking-[0.05em] uppercase">
                <Settings className="mr-3 h-5 w-5" />
                ACCOUNT DETAILS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600 tracking-[0.02em] uppercase">
                    Account Type
                  </Label>
                  <p className="mt-2 text-black font-medium">
                    {user.role === "ADMIN" ? "ADMINISTRATOR" : "CUSTOMER"}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600 tracking-[0.02em] uppercase">
                    Member Since
                  </Label>
                  <p className="mt-2 text-black font-medium">
                    {new Date(user.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600 tracking-[0.02em] uppercase">
                    Last Login
                  </Label>
                  <p className="mt-2 text-black font-medium">
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "Unknown"}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600 tracking-[0.02em] uppercase">
                    Account Status
                  </Label>
                  <div className="mt-2">
                    <Badge
                      className={`text-xs tracking-[0.05em] uppercase ${
                        user.isActive
                          ? "bg-green-50 text-green-800 border-green-200"
                          : "bg-red-50 text-red-800 border-red-200"
                      }`}
                    >
                      {user.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center text-lg font-medium text-black tracking-[0.05em] uppercase">
                <ShoppingBag className="mr-3 h-5 w-5" />
                QUICK ACTIONS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-16 border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                  onClick={() => router.push("/profile/orders")}
                >
                  <div className="flex flex-col items-center">
                    <ShoppingBag className="h-5 w-5 mb-1" />
                    <span className="text-xs">MY ORDERS</span>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                  onClick={() => router.push("/profile/addresses")}
                >
                  <div className="flex flex-col items-center">
                    <MapPin className="h-5 w-5 mb-1" />
                    <span className="text-xs">ADDRESSES</span>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Change Password */}
          <ChangePasswordCard />
        </div>
      </div>
    </div>
  );
}
