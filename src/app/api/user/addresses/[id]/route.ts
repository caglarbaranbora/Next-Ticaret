import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError, sanitizeHtml } from "@/lib/utils";

const prisma = new PrismaClient();

// Get single address
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { id } = await params;

    const address = await prisma.address.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!address) {
      return apiError("Adres bulunamadı", 404);
    }

    return apiResponse({ address });
  } catch (error) {
    console.error("Get address error:", error);
    return apiError("Adres alınamadı", 500);
  }
}

// Update address
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { id } = await params;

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

    // Check if address exists and belongs to user
    const existingAddress = await prisma.address.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingAddress) {
      return apiError("Adres bulunamadı", 404);
    }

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

    // Validate phone format
    if (!/^[0-9\s\-\+\(\)]{10,}$/.test(sanitizedData.phone)) {
      return apiError("Geçersiz telefon numarası", 400);
    }

    // If this is set as default, unset other defaults
    if (isDefault && !existingAddress.isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Update address
    const updatedAddress = await prisma.address.update({
      where: { id },
      data: {
        ...sanitizedData,
        isDefault: Boolean(isDefault),
      },
    });

    return apiResponse({
      message: "Adres başarıyla güncellendi",
      address: updatedAddress,
    });
  } catch (error) {
    console.error("Update address error:", error);
    return apiError("Adres güncellenemedi", 500);
  }
}

// Delete address
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { id } = await params;

    // Check if address exists and belongs to user
    const existingAddress = await prisma.address.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingAddress) {
      return apiError("Adres bulunamadı", 404);
    }

    // Check if there are any orders using this address
    const ordersWithAddress = await prisma.order.findFirst({
      where: { addressId: id },
    });

    if (ordersWithAddress) {
      return apiError(
        "Bu adres daha önceki siparişlerde kullanıldığı için silinemez",
        400
      );
    }

    await prisma.address.delete({
      where: { id },
    });

    return apiResponse({
      message: "Adres başarıyla silindi",
    });
  } catch (error) {
    console.error("Delete address error:", error);
    return apiError("Adres silinemedi", 500);
  }
}
