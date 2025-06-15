import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { generateVerificationToken } from "@/lib/utils";
import { sendPasswordResetEmail } from "@/lib/email";
import { apiResponse, apiError } from "@/lib/utils";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return apiError("E-posta adresi gereklidir", 400);
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isActive: true,
      },
    });

    // Always return success to prevent email enumeration
    if (!user || !user.isActive) {
      return apiResponse({
        message:
          "Eğer bu e-posta adresine kayıtlı bir hesap varsa, şifre sıfırlama bağlantısı gönderilecektir.",
      });
    }

    // Generate reset token
    const resetToken = generateVerificationToken();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Save reset token to database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: resetToken,
        otpExpires: resetExpires,
      },
    });

    // Send reset email
    const emailSent = await sendPasswordResetEmail(
      user.email,
      user.firstName + " " + user.lastName,
      resetToken
    );

    if (!emailSent) {
      console.error("Failed to send password reset email to:", user.email);
    }

    return apiResponse({
      message:
        "Eğer bu e-posta adresine kayıtlı bir hesap varsa, şifre sıfırlama bağlantısı gönderilecektir.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return apiError("Bir hata oluştu. Lütfen tekrar deneyin.", 500);
  }
}
