import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Mock update
    const updatedCoupon = {
      id,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ coupon: updatedCoupon });
  } catch (error) {
    console.error("PUT coupon error:", error);
    return NextResponse.json(
      { error: "Kupon güncellenirken hata oluştu" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Mock deletion
    return NextResponse.json({ message: "Kupon silindi" });
  } catch (error) {
    console.error("DELETE coupon error:", error);
    return NextResponse.json(
      { error: "Kupon silinirken hata oluştu" },
      { status: 500 }
    );
  }
}
