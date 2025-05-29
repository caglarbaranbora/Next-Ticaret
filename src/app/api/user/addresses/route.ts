import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError, sanitizeHtml } from "@/lib/utils";

const prisma = new PrismaClient();

// Get user addresses
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    return apiResponse({ addresses });
  } catch (error) {
    console.error("Get addresses error:", error);
    return apiError("Adresler alınamadı", 500);
  }
}

// Create new address
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const {
      title,
      fullName,
      phone,
      address,
      city,
      district,
      zipCode,
      isDefault,
    } = await request.json();

    // Validation
    if (
      !title ||
      !fullName ||
      !phone ||
      !address ||
      !city ||
      !district ||
      !zipCode
    ) {
      return apiError("Tüm alanlar zorunludur", 400);
    }

    // Sanitize inputs
    const sanitizedData = {
      title: sanitizeHtml(title.trim()),
      fullName: sanitizeHtml(fullName.trim()),
      phone: sanitizeHtml(phone.trim()),
      address: sanitizeHtml(address.trim()),
      city: sanitizeHtml(city.trim()),
      district: sanitizeHtml(district.trim()),
      zipCode: sanitizeHtml(zipCode.trim()),
    };

    // Validate phone format (basic)
    if (!/^[0-9\s\-\+\(\)]{10,}$/.test(sanitizedData.phone)) {
      return apiError("Geçersiz telefon numarası", 400);
    }

    // If this is set as default, unset other defaults
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Create address
    const newAddress = await prisma.address.create({
      data: {
        ...sanitizedData,
        userId: user.id,
        isDefault: Boolean(isDefault),
      },
    });

    return apiResponse(
      {
        message: "Adres başarıyla eklendi",
        address: newAddress,
      },
      201
    );
  } catch (error) {
    console.error("Create address error:", error);
    return apiError("Adres eklenemedi", 500);
  }
}
