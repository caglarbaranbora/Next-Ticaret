import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Get user cart
export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ items: [] });
    }

    const cartItems = await prisma.cartItem.findMany({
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

    const formattedItems = cartItems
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
    console.error("Get cart error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

// Add item to cart
export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    const { productId, quantity = 1 } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Check if product exists and is active
    const product = await prisma.product.findUnique({
      where: { id: productId, isActive: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found or inactive" },
        { status: 404 }
      );
    }

    // Check stock
    if (product.stock < quantity) {
      return NextResponse.json(
        { error: "Insufficient stock" },
        { status: 400 }
      );
    }

    if (!user) {
      // For non-logged users, return product info to add to localStorage
      return NextResponse.json({
        item: {
          id: `${productId}-default`,
          productId,
          title: product.title,
          slug: product.slug,
          price: product.price,
          comparePrice: product.comparePrice,
          image: product.images?.[0],
          stock: product.stock,
          sku: product.sku,
        },
      });
    }

    // Check if item already exists in cart
    const existingCartItem = await prisma.cartItem.findFirst({
      where: {
        userId: user.id,
        productId,
      },
    });

    if (existingCartItem) {
      // Update quantity
      const newQuantity = existingCartItem.quantity + quantity;

      if (newQuantity > product.stock) {
        return NextResponse.json(
          { error: "Insufficient stock" },
          { status: 400 }
        );
      }

      const updatedItem = await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: { quantity: newQuantity },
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
    }

    // Create new cart item
    const newCartItem = await prisma.cartItem.create({
      data: {
        userId: user.id,
        productId,
        quantity,
      },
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
        id: newCartItem.id,
        productId: newCartItem.productId,
        title: newCartItem.product.title,
        slug: newCartItem.product.slug,
        price: newCartItem.product.price,
        comparePrice: newCartItem.product.comparePrice,
        image: newCartItem.product.images?.[0],
        quantity: newCartItem.quantity,
        stock: newCartItem.product.stock,
        sku: newCartItem.product.sku,
      },
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json(
      { error: "Failed to add item to cart" },
      { status: 500 }
    );
  }
}

// Clear cart
export async function DELETE(request: NextRequest) {
  try {
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.cartItem.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json({ message: "Cart cleared successfully" });
  } catch (error) {
    console.error("Clear cart error:", error);
    return NextResponse.json(
      { error: "Failed to clear cart" },
      { status: 500 }
    );
  }
}
