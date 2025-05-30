"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const validatePassword = (password: string) => {
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
    };
    return requirements;
  };

  const passwordRequirements = validatePassword(passwordData.newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validasyon kontrolleri
    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setError("Tüm alanlar zorunludur");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Yeni şifreler eşleşmiyor");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setError("Yeni şifre en az 8 karakter olmalıdır");
      return;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setError("Yeni şifre mevcut şifreden farklı olmalıdır");
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch("/api/user/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(passwordData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message);
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        toast.success("Şifre başarıyla değiştirildi");

        // 2 saniye sonra profile sayfasına yönlendir
        setTimeout(() => {
          router.push("/profile");
        }, 2000);
      } else {
        setError(data.error || "Şifre değiştirilemedi");
      }
    } catch (error) {
      console.error("Change password error:", error);
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (success) {
    return (
      <div className="container flex h-screen w-screen flex-col items-center justify-center">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[450px]">
          <Card>
            <CardContent className="p-6 text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-600 mb-4" />
              <h2 className="text-2xl font-semibold mb-2">
                Şifre Değiştirildi!
              </h2>
              <p className="text-muted-foreground mb-4">
                Şifreniz başarıyla değiştirildi. Profile sayfasına
                yönlendiriliyorsunuz...
              </p>
              <Button onClick={() => router.push("/profile")}>
                Profile Dön
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[450px]">
        <div className="flex flex-col space-y-2 text-center">
          <Link
            href="/profile"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Profile dön
          </Link>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-semibold tracking-tight flex items-center">
              <Lock className="mr-2 h-5 w-5" />
              Şifre Değiştir
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Hesabınızın güvenliği için güçlü bir şifre seçin
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="currentPassword">Mevcut Şifre</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="currentPassword"
                    type={showPasswords.current ? "text" : "password"}
                    placeholder="Mevcut şifrenizi girin"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    required
                    disabled={isLoading}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("current")}
                    className="absolute right-3 top-3 h-4 w-4 text-muted-foreground hover:text-foreground"
                  >
                    {showPasswords.current ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="newPassword">Yeni Şifre</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="newPassword"
                    type={showPasswords.new ? "text" : "password"}
                    placeholder="En az 8 karakter"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    required
                    disabled={isLoading}
                    className="pl-10 pr-10"
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("new")}
                    className="absolute right-3 top-3 h-4 w-4 text-muted-foreground hover:text-foreground"
                  >
                    {showPasswords.new ? <EyeOff /> : <Eye />}
                  </button>
                </div>

                {/* Şifre gereksinimleri */}
                {passwordData.newPassword && (
                  <div className="mt-2 space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Şifre gereksinimleri:
                    </p>
                    <div className="space-y-1">
                      <div
                        className={`flex items-center text-xs ${
                          passwordRequirements.length
                            ? "text-green-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        <CheckCircle
                          className={`h-3 w-3 mr-1 ${
                            passwordRequirements.length
                              ? "text-green-600"
                              : "text-muted-foreground"
                          }`}
                        />
                        En az 8 karakter
                      </div>
                      <div
                        className={`flex items-center text-xs ${
                          passwordRequirements.uppercase
                            ? "text-green-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        <CheckCircle
                          className={`h-3 w-3 mr-1 ${
                            passwordRequirements.uppercase
                              ? "text-green-600"
                              : "text-muted-foreground"
                          }`}
                        />
                        En az 1 büyük harf
                      </div>
                      <div
                        className={`flex items-center text-xs ${
                          passwordRequirements.lowercase
                            ? "text-green-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        <CheckCircle
                          className={`h-3 w-3 mr-1 ${
                            passwordRequirements.lowercase
                              ? "text-green-600"
                              : "text-muted-foreground"
                          }`}
                        />
                        En az 1 küçük harf
                      </div>
                      <div
                        className={`flex items-center text-xs ${
                          passwordRequirements.number
                            ? "text-green-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        <CheckCircle
                          className={`h-3 w-3 mr-1 ${
                            passwordRequirements.number
                              ? "text-green-600"
                              : "text-muted-foreground"
                          }`}
                        />
                        En az 1 rakam
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="confirmPassword">Yeni Şifreyi Tekrar</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type={showPasswords.confirm ? "text" : "password"}
                    placeholder="Yeni şifrenizi tekrar girin"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    required
                    disabled={isLoading}
                    className="pl-10 pr-10"
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("confirm")}
                    className="absolute right-3 top-3 h-4 w-4 text-muted-foreground hover:text-foreground"
                  >
                    {showPasswords.confirm ? <EyeOff /> : <Eye />}
                  </button>
                </div>
                {passwordData.confirmPassword && passwordData.newPassword && (
                  <div className="mt-1">
                    {passwordData.newPassword ===
                    passwordData.confirmPassword ? (
                      <p className="text-xs text-green-600 flex items-center">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Şifreler eşleşiyor
                      </p>
                    ) : (
                      <p className="text-xs text-red-600">
                        Şifreler eşleşmiyor
                      </p>
                    )}
                  </div>
                )}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex space-x-2">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? "Şifre Değiştiriliyor..." : "Şifre Değiştir"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/profile")}
                  disabled={isLoading}
                >
                  İptal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
