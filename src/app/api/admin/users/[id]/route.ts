import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { apiResponse, apiError } from "@/lib/utils";

const prisma = new PrismaClient();

// Mock user data
const mockUsers = {
  "1": {
    id: "1",
    name: "Ahmet Yılmaz",
    email: "ahmet@example.com",
    role: "USER",
    isVerified: true,
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-03-20T14:20:00Z",
    addresses: [
      {
        id: "addr1",
        fullName: "Ahmet Yılmaz",
        phone: "+90 555 123 45 67",
        address: "Atatürk Mahallesi, Cumhuriyet Caddesi No: 123/4",
        city: "İstanbul",
        district: "Şişli",
        zipCode: "34360",
        isDefault: true,
      },
      {
        id: "addr2",
        fullName: "Ahmet Yılmaz",
        phone: "+90 555 123 45 67",
        address: "İş Merkezi, Levent Plaza Kat: 5",
        city: "İstanbul",
        district: "Beşiktaş",
        zipCode: "34330",
        isDefault: false,
      },
    ],
    orders: [
      {
        id: "order1",
        orderNumber: "ORD-2024-001",
        status: "DELIVERED",
        totalAmount: 299.99,
        createdAt: "2024-03-15T09:00:00Z",
        itemCount: 3,
      },
      {
        id: "order2",
        orderNumber: "ORD-2024-015",
        status: "SHIPPED",
        totalAmount: 149.5,
        createdAt: "2024-03-18T14:30:00Z",
        itemCount: 1,
      },
      {
        id: "order3",
        orderNumber: "ORD-2024-022",
        status: "PREPARING",
        totalAmount: 89.99,
        createdAt: "2024-03-20T11:15:00Z",
        itemCount: 2,
      },
    ],
    totalSpent: 1250.48,
    orderCount: 8,
  },
  "2": {
    id: "2",
    name: "Ayşe Demir",
    email: "ayse@example.com",
    role: "USER",
    isVerified: false,
    createdAt: "2024-02-10T16:45:00Z",
    updatedAt: "2024-03-19T10:10:00Z",
    addresses: [
      {
        id: "addr3",
        fullName: "Ayşe Demir",
        phone: "+90 532 987 65 43",
        address: "Bahçelievler Mahallesi, 5. Cadde No: 78",
        city: "Ankara",
        district: "Çankaya",
        zipCode: "06500",
        isDefault: true,
      },
    ],
    orders: [
      {
        id: "order4",
        orderNumber: "ORD-2024-008",
        status: "DELIVERED",
        totalAmount: 199.99,
        createdAt: "2024-02-25T13:20:00Z",
        itemCount: 2,
      },
    ],
    totalSpent: 350.75,
    orderCount: 3,
  },
};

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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = mockUsers[id as keyof typeof mockUsers];

    if (!user) {
      return NextResponse.json(
        { error: "Kullanıcı bulunamadı" },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("GET user error:", error);
    return NextResponse.json(
      { error: "Kullanıcı yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}
