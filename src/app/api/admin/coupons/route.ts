import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

// GET - Kuponları listele
export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    // Transform data to match frontend interface
    const transformedCoupons = coupons.map((coupon) => ({
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minAmount: coupon.minAmount,
      maxDiscount: coupon.maxDiscount,
      usageLimit: coupon.usageLimit,
      usedCount: coupon.usedCount,
      isActive: coupon.isActive,
      validFrom: coupon.validFrom,
      validUntil: coupon.validUntil,
      createdAt: coupon.createdAt,
      updatedAt: coupon.updatedAt,
    }));

    return NextResponse.json(transformedCoupons);
  } catch (error) {
    console.error("GET coupons error:", error);
    return NextResponse.json(
      { error: "Kuponlar yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// POST - Yeni kupon oluştur
export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      code,
      description,
      discountType,
      discountValue,
      minAmount,
      maxDiscount,
      usageLimit,
      isActive,
      validFrom,
      validUntil,
    } = await request.json();

    // Validation
    if (!code?.trim()) {
      return NextResponse.json(
        { error: "Kupon kodu gerekli" },
        { status: 400 }
      );
    }

    if (!discountValue || discountValue <= 0) {
      return NextResponse.json(
        { error: "İndirim değeri gerekli ve 0'dan büyük olmalı" },
        { status: 400 }
      );
    }

    if (!validFrom || !validUntil) {
      return NextResponse.json(
        { error: "Başlangıç ve bitiş tarihleri gerekli" },
        { status: 400 }
      );
    }

    if (new Date(validFrom) >= new Date(validUntil)) {
      return NextResponse.json(
        { error: "Bitiş tarihi başlangıç tarihinden sonra olmalı" },
        { status: 400 }
      );
    }

    // Check if coupon code already exists
    const existingCoupon = await prisma.coupon.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (existingCoupon) {
      return NextResponse.json(
        { error: "Bu kupon kodu zaten kullanılıyor" },
        { status: 400 }
      );
    }

    // Create coupon
    const newCoupon = await prisma.coupon.create({
      data: {
        code: code.trim().toUpperCase(),
        description: description?.trim() || null,
        discountType,
        discountValue: parseFloat(discountValue),
        minAmount: minAmount ? parseFloat(minAmount) : null,
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        isActive: Boolean(isActive),
        validFrom: new Date(validFrom),
        validUntil: new Date(validUntil),
      },
    });

    return NextResponse.json(newCoupon, { status: 201 });
  } catch (error: any) {
    console.error("POST coupon error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Bu kupon kodu zaten kullanılıyor" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Kupon oluşturulurken hata oluştu" },
      { status: 500 }
    );
  }
}

// DELETE - Kupon sil
export async function DELETE(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Kupon ID gerekli" }, { status: 400 });
    }

    // Check if coupon exists
    const existingCoupon = await prisma.coupon.findUnique({
      where: { id },
    });

    if (!existingCoupon) {
      return NextResponse.json({ error: "Kupon bulunamadı" }, { status: 404 });
    }

    // Check if coupon is being used in orders
    const ordersWithCoupon = await prisma.order.findFirst({
      where: { couponId: id },
    });

    if (ordersWithCoupon) {
      return NextResponse.json(
        { error: "Bu kupon siparişlerde kullanıldığı için silinemez" },
        { status: 400 }
      );
    }

    // Delete coupon
    await prisma.coupon.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Kupon başarıyla silindi" });
  } catch (error) {
    console.error("DELETE coupon error:", error);
    return NextResponse.json(
      { error: "Kupon silinirken hata oluştu" },
      { status: 500 }
    );
  }
}
