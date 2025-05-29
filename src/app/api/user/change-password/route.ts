import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import {
  apiResponse,
  apiError,
  verifyPassword,
  hashPassword,
  isValidPassword,
} from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { currentPassword, newPassword, confirmPassword } =
      await request.json();

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return apiError("Tüm alanlar zorunludur", 400);
    }

    if (newPassword !== confirmPassword) {
      return apiError("Yeni şifreler eşleşmiyor", 400);
    }

    if (!isValidPassword(newPassword)) {
      return apiError("Yeni şifre en az 8 karakter olmalıdır", 400);
    }

    if (currentPassword === newPassword) {
      return apiError("Yeni şifre mevcut şifreden farklı olmalıdır", 400);
    }

    // Get user's current password
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    });

    if (!userData) {
      return apiError("Kullanıcı bulunamadı", 404);
    }

    // Verify current password
    const isCurrentPasswordValid = await verifyPassword(
      currentPassword,
      userData.password
    );
    if (!isCurrentPasswordValid) {
      return apiError("Mevcut şifre yanlış", 400);
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedNewPassword,
        loginAttempts: 0, // Reset login attempts
        lockedUntil: null,
      },
    });

    return apiResponse({
      message: "Şifre başarıyla değiştirildi",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return apiError("Şifre değiştirilemedi", 500);
  }
}
