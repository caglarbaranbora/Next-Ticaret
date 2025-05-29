import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError, sanitizeHtml, isValidEmail } from "@/lib/utils";

const prisma = new PrismaClient();

// Get user profile
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const userProfile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return apiResponse({ user: userProfile });
  } catch (error) {
    console.error("Get profile error:", error);
    return apiError("Profil bilgileri alınamadı", 500);
  }
}

// Update user profile
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { name, email } = await request.json();

    // Validation
    if (!name || !email) {
      return apiError("Ad ve email zorunludur", 400);
    }

    const sanitizedName = sanitizeHtml(name.trim());
    if (sanitizedName.length < 2) {
      return apiError("İsim en az 2 karakter olmalıdır", 400);
    }

    if (!isValidEmail(email)) {
      return apiError("Geçersiz email adresi", 400);
    }

    // Check if email is already taken by another user
    if (email !== user.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email: email.toLowerCase(),
          id: { not: user.id },
        },
      });

      if (existingUser) {
        return apiError(
          "Bu email adresi başka bir kullanıcı tarafından kullanılıyor",
          400
        );
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: sanitizedName,
        email: email.toLowerCase(),
        // If email changed, require verification again
        emailVerified: email === user.email ? undefined : false,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
      },
    });

    return apiResponse({
      message:
        email !== user.email
          ? "Profil güncellendi. Yeni email adresinizi doğrulamanız gerekiyor."
          : "Profil başarıyla güncellendi",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return apiError("Profil güncellenemedi", 500);
  }
}
