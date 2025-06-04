import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Add tracking number to order
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { trackingNumber } = await request.json();

    if (!trackingNumber || !trackingNumber.trim()) {
      return NextResponse.json(
        { error: "Tracking number is required" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        trackingNumber: trackingNumber.trim(),
        status: order.status === "PROCESSING" ? "SHIPPED" : order.status, // Auto update status if processing
      },
    });

    return NextResponse.json({
      message: "Tracking number added successfully",
      trackingNumber: updatedOrder.trackingNumber,
    });
  } catch (error) {
    console.error("Add tracking number error:", error);
    return NextResponse.json(
      { error: "Failed to add tracking number" },
      { status: 500 }
    );
  }
}
