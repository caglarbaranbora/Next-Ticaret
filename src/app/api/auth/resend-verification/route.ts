import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { generateVerificationToken, apiResponse, apiError } from "@/lib/utils";
import { sendVerificationEmail } from "@/lib/email";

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
        emailVerified: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return apiError(
        "Bu e-posta adresine kayıtlı aktif bir hesap bulunamadı",
        404
      );
    }

    if (user.emailVerified) {
      return apiResponse({
        message: "E-posta adresi zaten doğrulanmış.",
      });
    }

    // Generate new verification token
    const verificationToken = generateVerificationToken();

    // Update user with new verification token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: verificationToken,
      },
    });

    // Send verification email
    const emailSent = await sendVerificationEmail(
      user.email,
      user.firstName,
      verificationToken
    );

    if (!emailSent) {
      console.error("Failed to send verification email to:", user.email);
      return apiError("E-posta gönderilemedi. Lütfen tekrar deneyin.", 500);
    }

    return apiResponse({
      message:
        "Doğrulama e-postası yeniden gönderildi. Lütfen e-posta kutunuzu kontrol edin.",
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    return apiError("Bir hata oluştu. Lütfen tekrar deneyin.", 500);
  }
}
