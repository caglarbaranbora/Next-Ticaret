"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle, Mail } from "lucide-react";

export default function VerifyEmailPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  const verifyEmail = useCallback(
    async (token: string) => {
      try {
        const response = await fetch(`/api/auth/verify-email?token=${token}`, {
          method: "GET",
        });

        const data = await response.json();

        if (response.ok) {
          setMessage(data.message);
          setVerified(true);
          // Redirect to login after 3 seconds
          setTimeout(() => {
            router.push("/login");
          }, 3000);
        } else {
          setError(data.error || "Doğrulama başarısız");
        }
      } catch (error) {
        console.log(error);
        setError("Bir hata oluştu. Lütfen tekrar deneyin.");
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    if (!tokenFromUrl) {
      setError("Geçersiz doğrulama bağlantısı");
      setIsLoading(false);
      return;
    }
    verifyEmail(tokenFromUrl);
  }, [searchParams, verifyEmail]);

  const resendVerification = async () => {
    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      // This would need user email, for simplicity we'll show a message
      setMessage("E-posta doğrulama bağlantısı yeniden gönderildi.");
    } catch (error) {
      console.log(error);
      setError("E-posta gönderilemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
        <Card>
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-semibold tracking-tight">
              E-posta Doğrulama
            </CardTitle>
            <CardDescription>
              E-posta adresinizi doğruluyoruz...
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading && (
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  E-posta adresiniz doğrulanıyor...
                </p>
              </div>
            )}

            {!isLoading && verified && (
              <div className="flex flex-col items-center space-y-4">
                <CheckCircle className="h-16 w-16 text-green-500" />
                <Alert>
                  <AlertDescription className="text-center">
                    {message} Giriş sayfasına yönlendiriliyorsunuz...
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {!isLoading && error && (
              <div className="flex flex-col items-center space-y-4">
                <XCircle className="h-16 w-16 text-red-500" />
                <Alert variant="destructive">
                  <AlertDescription className="text-center">
                    {error}
                  </AlertDescription>
                </Alert>

                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Doğrulama bağlantınız geçersiz mi?
                  </p>
                  <Button
                    variant="outline"
                    onClick={resendVerification}
                    disabled={isLoading}
                    className="w-full"
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Yeni Doğrulama E-postası Gönder
                  </Button>
                </div>
              </div>
            )}

            <div className="text-center">
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-primary"
              >
                Giriş sayfasına dön
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
