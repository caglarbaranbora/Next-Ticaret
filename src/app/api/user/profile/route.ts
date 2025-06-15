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
        firstName: true,
        lastName: true,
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

    const { firstName, lastName, email } = await request.json();

    // Validation
    if (!firstName || !lastName || !email) {
      return apiError("Ad, soyad ve e-posta zorunludur", 400);
    }

    // Sanitize inputs
    const sanitizedFirstName = sanitizeHtml(firstName.trim());
    const sanitizedLastName = sanitizeHtml(lastName.trim());
    const sanitizedEmail = sanitizeHtml(email.trim()).toLowerCase();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(sanitizedEmail)) {
      return apiError("Geçersiz e-posta adresi", 400);
    }

    // Check if email is already taken by another user
    if (sanitizedEmail !== user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: sanitizedEmail },
      });

      if (existingUser) {
        return apiError("Bu e-posta adresi zaten kullanılıyor", 400);
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        firstName: sanitizedFirstName,
        lastName: sanitizedLastName,
        email: sanitizedEmail,
        // If email changed, mark as unverified
        emailVerified:
          sanitizedEmail === user.email ? user.emailVerified : false,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        isActive: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });

    return apiResponse({
      message: "Profil başarıyla güncellendi",
      user: {
        ...updatedUser,
        createdAt: updatedUser.createdAt.toISOString(),
        lastLoginAt: updatedUser.lastLoginAt?.toISOString(),
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return apiError("Profil güncellenemedi", 500);
  }
}
