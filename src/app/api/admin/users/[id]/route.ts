import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { apiResponse, apiError } from "@/lib/utils";

const prisma = new PrismaClient();

// Update user (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return apiError("Bu işlem için yetkiniz yok", 403);
    }

    const { id } = await params;
    const { isActive, role } = await request.json();

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!targetUser) {
      return apiError("Kullanıcı bulunamadı", 404);
    }

    // Prevent admin from deactivating themselves
    if (id === user.id && isActive === false) {
      return apiError("Kendi hesabınızı deaktive edemezsiniz", 400);
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
        role: role || undefined,
        // Reset login attempts if activating user
        loginAttempts: isActive === true ? 0 : undefined,
        lockedUntil: isActive === true ? null : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return apiResponse({
      message: "Kullanıcı başarıyla güncellendi",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);
    return apiError("Kullanıcı güncellenemedi", 500);
  }
}

// Delete user (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return apiError("Bu işlem için yetkiniz yok", 403);
    }

    const { id } = await params;

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!targetUser) {
      return apiError("Kullanıcı bulunamadı", 404);
    }

    // Prevent admin from deleting themselves
    if (id === user.id) {
      return apiError("Kendi hesabınızı silemezsiniz", 400);
    }

    // Check if user has orders
    const hasOrders = await prisma.order.findFirst({
      where: { userId: id },
    });

    if (hasOrders) {
      return apiError(
        "Bu kullanıcının siparişleri olduğu için hesap silinemez. Hesabı deaktive edebilirsiniz.",
        400
      );
    }

    // Delete user and related data
    await prisma.$transaction(async (tx) => {
      // Delete addresses
      await tx.address.deleteMany({
        where: { userId: id },
      });

      // Delete cart items
      await tx.cartItem.deleteMany({
        where: { userId: id },
      });

      // Delete user
      await tx.user.delete({
        where: { id },
      });
    });

    return apiResponse({
      message: "Kullanıcı başarıyla silindi",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return apiError("Kullanıcı silinemedi", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const { id } = await params;

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.role && { role: data.role }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}
