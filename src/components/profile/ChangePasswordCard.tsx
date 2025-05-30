"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Shield, Key } from "lucide-react";

export default function ChangePasswordCard() {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lock className="mr-2 h-5 w-5" />
          Şifre ve Güvenlik
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Şifre Güvenliği</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Hesabınızın güvenliği için düzenli olarak şifrenizi değiştirin.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Key className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Güçlü Şifre</span>
            </div>
            <p className="text-sm text-muted-foreground">
              En az 8 karakter, büyük/küçük harf ve rakam içeren şifre kullanın.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t">
          <Button
            onClick={() => router.push("/profile/change-password")}
            className="w-full sm:w-auto"
          >
            <Lock className="mr-2 h-4 w-4" />
            Şifre Değiştir
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
