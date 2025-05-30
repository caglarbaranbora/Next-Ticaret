import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Create order
export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      addressId,
      paymentMethod,
      items,
      subtotal,
      discountAmount,
      total,
      couponCode,
      notes,
      paymentData,
    } = await request.json();

    if (!addressId || !items || items.length === 0) {
      return NextResponse.json(
        { error: "Address and items are required" },
        { status: 400 }
      );
    }

    // Verify address belongs to user
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: user.id,
      },
    });

    if (!address) {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }

    // Verify products and stock
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product ${item.title} is not available` },
          { status: 400 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${item.title}` },
          { status: 400 }
        );
      }
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    // Calculate final total (add cash on delivery fee if applicable)
    const shippingFee = 0; // Free shipping
    const cashOnDeliveryFee = paymentMethod === "cash-on-delivery" ? 5 : 0;
    const finalTotal = total + shippingFee + cashOnDeliveryFee;

    // Find coupon if provided
    let coupon = null;
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: couponCode },
      });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        orderNumber,
        status: "PENDING",
        totalAmount: finalTotal,
        shippingFee,
        discountAmount,
        addressId,
        paymentMethod,
        notes,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            title: item.title,
            image: item.image,
            sku: item.sku,
          })),
        },
      },
      include: {
        items: true,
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

    // Update coupon usage if used
    if (coupon) {
      await prisma.coupon.update({
        where: { id: coupon.id },
        data: {
          usedCount: {
            increment: 1,
          },
        },
      });
    }

    // Clear user's cart
    await prisma.cartItem.deleteMany({
      where: { userId: user.id },
    });

    // Process payment (mock implementation)
    let paymentResult: {
      success: boolean;
      paymentId?: string;
      error?: string;
    } = { success: true };

    if (paymentMethod === "credit-card" && paymentData) {
      // Mock credit card processing
      paymentResult = await processPayment(paymentData, finalTotal);

      if (paymentResult.success) {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            isPaid: true,
            paidAt: new Date(),
            paymentId: paymentResult.paymentId,
            status: "PROCESSING",
          },
        });
      } else {
        // Payment failed, revert stock changes
        for (const item of items) {
          await prisma.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }

        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: "CANCELLED",
          },
        });

        return NextResponse.json({ error: "Payment failed" }, { status: 400 });
      }
    }

    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
        isPaid: order.isPaid,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

// Mock payment processing function
async function processPayment(paymentData: any, amount: number) {
  // Simulate payment processing delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Mock validation
  if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv) {
    return { success: false, error: "Invalid card data" };
  }

  // Simulate random payment failure (10% chance)
  if (Math.random() < 0.1) {
    return { success: false, error: "Payment declined" };
  }

  return {
    success: true,
    paymentId: `PAY-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`,
  };
}

// Get user orders
export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: {
              select: {
                title: true,
                slug: true,
                images: true,
              },
            },
          },
        },
        address: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
