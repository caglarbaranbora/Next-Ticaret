import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { apiResponse, apiError, createJWT } from "@/lib/utils";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email, otpCode } = await request.json();

    if (!email || !otpCode) {
      return apiError("E-posta ve doğrulama kodu gereklidir", 400);
    }

    // Find user with OTP
    const user = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase(),
        otpCode,
        otpExpires: {
          gte: new Date(), // OTP henüz geçerli
        },
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        otpCode: true,
        otpExpires: true,
        isActive: true,
      },
    });

    if (!user) {
      return apiError("Geçersiz veya süresi dolmuş doğrulama kodu", 400);
    }

    // Update user - verify email and clear OTP
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        otpCode: null,
        otpExpires: null,
        lastLoginAt: new Date(),
      },
    });

    // Create JWT token and set cookie for auto-login
    const token = createJWT({ userId: user.id, role: user.role });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return apiResponse({
      message: "E-posta adresiniz başarıyla doğrulandı! Giriş yapılıyor...",
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        name: `${user.firstName} ${user.lastName}`,
        role: user.role,
      },
      verified: true,
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    return apiError("Bir hata oluştu. Lütfen tekrar deneyin.", 500);
  }
}
