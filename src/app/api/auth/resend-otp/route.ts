import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { generateOTP, apiResponse, apiError } from "@/lib/utils";
import { sendOTPEmail } from "@/lib/email";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return apiError("E-posta adresi gereklidir", 400);
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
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

    // Generate new OTP
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update user with new OTP
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode,
        otpExpires,
      },
    });

    // Send OTP email
    try {
      const emailSent = await sendOTPEmail(user.email, user.firstName, otpCode);

      if (!emailSent) {
        console.error("Failed to send OTP email to:", user.email);
        return apiError("E-posta gönderilemedi. Lütfen tekrar deneyin.", 500);
      }

      return apiResponse({
        message:
          "Doğrulama kodu yeniden gönderildi. Lütfen e-posta kutunuzu kontrol edin.",
      });
    } catch (emailError) {
      console.error("Email sending error:", emailError);
      return apiError("E-posta gönderilemedi. Lütfen tekrar deneyin.", 500);
    }
  } catch (error) {
    console.error("Resend OTP error:", error);
    return apiError("Bir hata oluştu. Lütfen tekrar deneyin.", 500);
  }
}
