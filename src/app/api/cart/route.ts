import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

const prisma = new PrismaClient();

// Get user cart
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            images: true,
            slug: true,
            stock: true,
          },
        },
      },
    });

    return apiResponse({ cartItems });
  } catch (error) {
    console.error("Get cart error:", error);
    return apiError("Sepet alınamadı", 500);
  }
}

// Add item to cart
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { productId, quantity = 1 } = await request.json();

    if (!productId) {
      return apiError("Ürün ID'si gerekli", 400);
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return apiError("Ürün bulunamadı", 404);
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    if (existingItem) {
      // Update quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              price: true,
              images: true,
              slug: true,
            },
          },
        },
      });

      return apiResponse({
        message: "Ürün sepete eklendi",
        cartItem: updatedItem,
      });
    } else {
      // Create new cart item
      const newItem = await prisma.cartItem.create({
        data: {
          userId: user.id,
          productId,
          quantity,
        },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              price: true,
              images: true,
              slug: true,
            },
          },
        },
      });

      return apiResponse({
        message: "Ürün sepete eklendi",
        cartItem: newItem,
      });
    }
  } catch (error) {
    console.error("Add to cart error:", error);
    return apiError("Ürün sepete eklenemedi", 500);
  }
}
