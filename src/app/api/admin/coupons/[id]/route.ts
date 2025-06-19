import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

// GET - Tek kupon getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const coupon = await prisma.coupon.findUnique({
      where: { id },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Kupon bulunamadı" }, { status: 404 });
    }

    return NextResponse.json(coupon);
  } catch (error) {
    console.error("GET coupon error:", error);
    return NextResponse.json(
      { error: "Kupon yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// PUT - Kupon güncelle
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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

    // Check if coupon exists
    const existingCoupon = await prisma.coupon.findUnique({
      where: { id },
    });

    if (!existingCoupon) {
      return NextResponse.json({ error: "Kupon bulunamadı" }, { status: 404 });
    }

    // Check if usage limit is valid
    if (usageLimit && usageLimit < existingCoupon.usedCount) {
      return NextResponse.json(
        {
          error: `Kullanım limiti mevcut kullanım sayısından (${existingCoupon.usedCount}) az olamaz`,
        },
        { status: 400 }
      );
    }

    // Check if code is unique (if changed)
    if (code.trim().toUpperCase() !== existingCoupon.code) {
      const duplicateCoupon = await prisma.coupon.findUnique({
        where: { code: code.trim().toUpperCase() },
      });

      if (duplicateCoupon) {
        return NextResponse.json(
          { error: "Bu kupon kodu zaten kullanılıyor" },
          { status: 400 }
        );
      }
    }

    // Update coupon
    const updatedCoupon = await prisma.coupon.update({
      where: { id },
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

    return NextResponse.json(updatedCoupon);
  } catch (error: any) {
    console.error("PUT coupon error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Bu kupon kodu zaten kullanılıyor" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Kupon güncellenirken hata oluştu" },
      { status: 500 }
    );
  }
}

// DELETE - Kupon sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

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
