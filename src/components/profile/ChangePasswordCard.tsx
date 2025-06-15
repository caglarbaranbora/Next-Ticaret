"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Shield, Key } from "lucide-react";

export default function ChangePasswordCard() {
  const router = useRouter();

  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="flex items-center text-lg font-medium text-black tracking-[0.05em] uppercase">
          <Shield className="mr-3 h-5 w-5" />
          PASSWORD & SECURITY
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                <Shield className="h-4 w-4 text-blue-600" />
              </div>
              <span className="text-sm font-medium text-black tracking-[0.02em] uppercase">
                PASSWORD SECURITY
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Regularly update your password to maintain account security and
              protect your personal information.
            </p>
          </div>

          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center">
                <Key className="h-4 w-4 text-green-600" />
              </div>
              <span className="text-sm font-medium text-black tracking-[0.02em] uppercase">
                STRONG PASSWORD
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Use at least 8 characters with a combination of uppercase,
              lowercase letters, and numbers.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100">
          <Button
            onClick={() => router.push("/profile/change-password")}
            className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
          >
            <Lock className="mr-2 h-4 w-4" />
            CHANGE PASSWORD
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
