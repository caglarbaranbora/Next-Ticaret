import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifyPassword, createJWT } from "@/lib/utils";
import {
  apiError,
  isValidEmail,
  isAccountLocked,
  shouldLockAccount,
  calculateLockDuration,
} from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return apiError("Email ve şifre zorunludur", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Geçersiz email adresi", 400);
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      return apiError("Email veya şifre hatalı", 401);
    }

    // Check if account is locked
    if (isAccountLocked(user)) {
      const lockTimeLeft = Math.ceil(
        (user.lockedUntil!.getTime() - Date.now()) / (1000 * 60)
      );
      return apiError(
        `Hesabınız geçici olarak kilitlenmiştir. ${lockTimeLeft} dakika sonra tekrar deneyin.`,
        423
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);

    if (!isValidPassword) {
      // Increment login attempts
      const newLoginAttempts = user.loginAttempts + 1;
      const shouldLock = shouldLockAccount(newLoginAttempts);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          loginAttempts: newLoginAttempts,
          lockedUntil: shouldLock
            ? calculateLockDuration(newLoginAttempts)
            : null,
        },
      });

      if (shouldLock) {
        return apiError(
          "Çok fazla hatalı giriş denemesi. Hesabınız geçici olarak kilitlenmiştir.",
          423
        );
      }

      return apiError("Email veya şifre hatalı", 401);
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return apiError(
        "E-posta adresinizi doğrulamanız gerekiyor. Lütfen e-posta kutunuzu kontrol edin.",
        403
      );
    }

    // Reset login attempts and update last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    // Create JWT token - role ekliyoruz
    const token = createJWT({ userId: user.id, role: user.role } as any);

    // Create response with cookie
    const response = NextResponse.json({
      message: "Giriş başarılı",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    // Set cookie using NextResponse
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return apiError(error.message || "Giriş sırasında bir hata oluştu", 500);
  }
}
