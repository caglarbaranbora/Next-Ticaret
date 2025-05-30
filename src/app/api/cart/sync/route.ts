import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Sync cart with backend
export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { items } = await request.json();

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: "Items must be an array" },
        { status: 400 }
      );
    }

    // Clear existing cart items
    await prisma.cartItem.deleteMany({
      where: { userId: user.id },
    });

    // Add new items
    for (const item of items) {
      // Verify product exists and is active
      const product = await prisma.product.findUnique({
        where: { id: item.productId, isActive: true },
      });

      if (product && product.stock >= item.quantity) {
        await prisma.cartItem.create({
          data: {
            userId: user.id,
            productId: item.productId,
            quantity: item.quantity,
          },
        });
      }
    }

    // Return updated cart
    const updatedCartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            comparePrice: true,
            stock: true,
            images: true,
            sku: true,
            isActive: true,
          },
        },
      },
    });

    const formattedItems = updatedCartItems
      .filter((item) => item.product.isActive)
      .map((item) => ({
        id: item.id,
        productId: item.productId,
        title: item.product.title,
        slug: item.product.slug,
        price: item.product.price,
        comparePrice: item.product.comparePrice,
        image: item.product.images?.[0],
        quantity: item.quantity,
        stock: item.product.stock,
        sku: item.product.sku,
      }));

    return NextResponse.json({ items: formattedItems });
  } catch (error) {
    console.error("Cart sync error:", error);
    return NextResponse.json({ error: "Failed to sync cart" }, { status: 500 });
  }
}
