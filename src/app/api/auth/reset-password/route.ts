import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import {
  hashPassword,
  apiResponse,
  apiError,
  isValidPassword,
} from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { token, password, confirmPassword } = await request.json();

    if (!token || !password || !confirmPassword) {
      return apiError("Tüm alanlar gereklidir", 400);
    }

    if (password !== confirmPassword) {
      return apiError("Şifreler eşleşmiyor", 400);
    }

    if (!isValidPassword(password)) {
      return apiError("Şifre en az 8 karakter olmalıdır", 400);
    }

    // Find user with valid reset token
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: {
          gte: new Date(),
        },
        isActive: true,
      },
    });

    if (!user) {
      return apiError("Geçersiz veya süresi dolmuş token", 400);
    }

    // Hash new password
    const hashedPassword = await hashPassword(password);

    // Update user password and clear reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
        loginAttempts: 0, // Reset login attempts
        lockedUntil: null, // Remove account lock if any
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
