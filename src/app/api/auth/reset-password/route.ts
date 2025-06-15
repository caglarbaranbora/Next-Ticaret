import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import {
  apiResponse,
  apiError,
  hashPassword,
  isValidPassword,
} from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return apiError("Token ve yeni şifre gereklidir", 400);
    }

    // Validate password strength
    if (!isValidPassword(password)) {
      return apiError(
        "Şifre en az 8 karakter olmalı ve büyük harf, küçük harf, rakam içermelidir",
        400
      );
    }

    // Find user with valid reset token
    const user = await prisma.user.findFirst({
      where: {
        otpCode: token,
        otpExpires: {
          gte: new Date(),
        },
        isActive: true,
      },
    });

    if (!user) {
      return apiError("Geçersiz veya süresi dolmuş sıfırlama kodu", 400);
    }

    // Hash new password
    const hashedPassword = await hashPassword(password);

    // Update user password and clear reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        otpCode: null,
        otpExpires: null,
      },
    });

    return apiResponse({
      message:
        "Şifreniz başarıyla güncellendi. Artık yeni şifrenizle giriş yapabilirsiniz.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return apiError("Bir hata oluştu. Lütfen tekrar deneyin.", 500);
  }
}
