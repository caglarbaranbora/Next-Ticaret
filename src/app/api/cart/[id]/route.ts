import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Update cart item quantity
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { quantity } = await request.json();

    if (quantity < 1) {
      return NextResponse.json(
        { error: "Quantity must be at least 1" },
        { status: 400 }
      );
    }

    // Get cart item with product info
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        product: {
          select: {
            stock: true,
            isActive: true,
          },
        },
      },
    });

    if (!cartItem) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    if (!cartItem.product.isActive) {
      return NextResponse.json(
        { error: "Product is no longer available" },
        { status: 400 }
      );
    }

    // Check stock
    if (quantity > cartItem.product.stock) {
      return NextResponse.json(
        { error: "Insufficient stock" },
        { status: 400 }
      );
    }

    // Update quantity
    const updatedItem = await prisma.cartItem.update({
      where: { id },
      data: { quantity },
      include: {
        product: {
          select: {
            title: true,
            slug: true,
            price: true,
            comparePrice: true,
            images: true,
            stock: true,
            sku: true,
          },
        },
      },
    });

    return NextResponse.json({
      item: {
        id: updatedItem.id,
        productId: updatedItem.productId,
        title: updatedItem.product.title,
        slug: updatedItem.product.slug,
        price: updatedItem.product.price,
        comparePrice: updatedItem.product.comparePrice,
        image: updatedItem.product.images?.[0],
        quantity: updatedItem.quantity,
        stock: updatedItem.product.stock,
        sku: updatedItem.product.sku,
      },
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    return NextResponse.json(
      { error: "Failed to update cart item" },
      { status: 500 }
    );
  }
}

// Remove cart item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if cart item exists and belongs to user
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!cartItem) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    // Delete cart item
    await prisma.cartItem.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Item removed from cart" });
  } catch (error) {
    console.error("Remove cart item error:", error);
    return NextResponse.json(
      { error: "Failed to remove cart item" },
      { status: 500 }
    );
  }
}
