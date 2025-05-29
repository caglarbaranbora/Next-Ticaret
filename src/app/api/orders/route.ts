import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError, generateOrderNumber } from "@/lib/utils";

const prisma = new PrismaClient();

// Create new order
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const { addressId, items } = await request.json();

    if (!addressId || !items || !Array.isArray(items) || items.length === 0) {
      return apiError("Adres ve ürünler gerekli", 400);
    }

    // Verify address belongs to user
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: user.id,
      },
    });

    if (!address) {
      return apiError("Geçersiz adres", 400);
    }

    // Calculate total
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return apiError(`Ürün bulunamadı: ${item.productId}`, 400);
      }

      if (product.stock < item.quantity) {
        return apiError(`Yetersiz stok: ${product.title}`, 400);
      }

      const itemTotal = product.price * item.quantity;
      total += itemTotal;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: user.id,
        addressId,
        totalAmount: total,
        status: "PENDING",
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
      },
    });

    // Update product stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });
    }

    // Clear cart
    await prisma.cartItem.deleteMany({
      where: {
        userId: user.id,
        productId: {
          in: items.map((item: { productId: string }) => item.productId),
        },
      },
    });

    return apiResponse({
      message: "Sipariş başarıyla oluşturuldu",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return apiError("Sipariş oluşturulamadı", 500);
  }
}
