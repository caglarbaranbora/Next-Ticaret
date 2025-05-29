import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import {
  apiResponse,
  apiError,
  isValidEmail,
  isValidPassword,
  hashPassword,
  generateOTP,
  sanitizeHtml,
} from "@/lib/utils";
import { sendOTPEmail } from "@/lib/email";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // Validation
    if (!name || !email || !password) {
      return apiError("Tüm alanlar zorunludur", 400);
    }

    // Sanitize inputs
    const sanitizedName = sanitizeHtml(name.trim());

    if (sanitizedName.length < 2) {
      return apiError("İsim en az 2 karakter olmalıdır", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Geçersiz email adresi", 400);
    }

    if (!isValidPassword(password)) {
      return apiError("Şifre en az 8 karakter olmalıdır", 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return apiError("Bu email adresi zaten kullanılıyor", 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate OTP
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = await prisma.user.create({
      data: {
        name: sanitizedName,
        email: email.toLowerCase(),
        password: hashedPassword,
        otpCode,
        otpExpires,
        emailVerified: false, // Will be verified after OTP
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
      },
    });

    // Send OTP email
    try {
      const emailSent = await sendOTPEmail(user.email, user.name, otpCode);

      if (!emailSent) {
        console.error("Failed to send OTP email to:", user.email);
        return apiError("E-posta gönderilemedi. Lütfen tekrar deneyin.", 500);
      }

      return apiResponse(
        {
          message:
            "Kayıt başarılı! E-posta adresinize gönderilen 6 haneli doğrulama kodunu girin.",
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
          },
          otpSent: true,
        },
        201
      );
    } catch (emailError) {
      console.error("Email sending error:", emailError);
      return apiError("E-posta gönderilemedi. Lütfen tekrar deneyin.", 500);
    }
  } catch (error: unknown) {
    console.error("Register error:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Kayıt sırasında bir hata oluştu";
    return apiError(errorMessage, 500);
  }
}
