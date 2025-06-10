import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Mock data for now
const mockCoupons = [
  {
    id: "1",
    code: "INDIRIM20",
    description: "20% indirim kuponu",
    discountType: "PERCENTAGE",
    discountValue: 20,
    minimumAmount: 100,
    maxDiscount: 50,
    maxUsage: 100,
    usageCount: 25,
    isActive: true,
    expiresAt: "2024-12-31T23:59:59Z",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    code: "WELCOME50",
    description: "Hoş geldin kuponu",
    discountType: "FIXED",
    discountValue: 50,
    minimumAmount: 200,
    maxDiscount: null,
    maxUsage: null,
    usageCount: 150,
    isActive: true,
    expiresAt: null,
    createdAt: "2024-01-15T00:00:00Z",
  },
];

// GET - Kuponları listele
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({ coupons: mockCoupons });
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
    const body = await request.json();

    // Mock creation
    const newCoupon = {
      id: Math.random().toString(),
      ...body,
      usageCount: 0,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ coupon: newCoupon }, { status: 201 });
  } catch (error) {
    console.error("POST coupon error:", error);
    return NextResponse.json(
      { error: "Kupon oluşturulurken hata oluştu" },
      { status: 500 }
    );
  }
}
