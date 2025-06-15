import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { apiResponse, apiError } from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return apiError("Doğrulama kodu gereklidir", 400);
    }

    // Find user by verification token
    const user = await prisma.user.findFirst({
      where: {
        otpCode: token,
      },
    });

    if (!user) {
      return apiError("Geçersiz veya süresi dolmuş doğrulama kodu", 400);
    }

    // Update user email verification status
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        otpCode: null,
      },
    });

    return apiResponse({
      message: "E-posta başarıyla doğrulandı",
    });
  } catch (error) {
    console.error("Email verification error:", error);
    return apiError("E-posta doğrulama hatası", 500);
  }
}

// GET method for verification via URL
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return apiError("Doğrulama token'ı gereklidir", 400);
    }

    // Find user with verification token
    const user = await prisma.user.findFirst({
      where: {
        otpCode: token,
        isActive: true,
      },
    });

    if (!user) {
      return apiError("Geçersiz veya süresi dolmuş doğrulama kodu", 400);
    }

    if (user.emailVerified) {
      return apiResponse({
        message: "E-posta adresi zaten doğrulanmış.",
        verified: true,
      });
    }

    // Verify user email
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        otpCode: null,
      },
    });

    return apiResponse({
      message: "E-posta adresiniz başarıyla doğrulandı.",
      verified: true,
    });
  } catch (error) {
    console.error("Email verification error:", error);
    return apiError("Bir hata oluştu. Lütfen tekrar deneyin.", 500);
  }
}
