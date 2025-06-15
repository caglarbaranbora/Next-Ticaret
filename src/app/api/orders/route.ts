import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { sendEmail } from "@/lib/email";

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

    // Sipariş başarılı olduktan sonra fatura PDF'i gönder
    try {
      await sendOrderInvoiceEmail(order.id);
      console.log(`Invoice email sent for order ${order.orderNumber}`);
    } catch (emailError) {
      console.error("Failed to send invoice email:", emailError);
      // E-posta hatası sipariş başarısını etkilemez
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

// Send order invoice email with PDF
async function sendOrderInvoiceEmail(orderId: string): Promise<void> {
  try {
    // Sipariş detaylarını al
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        address: true,
        items: {
          include: {
            product: {
              select: {
                title: true,
                sku: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const invoiceDate = new Date().toLocaleDateString("tr-TR");
    const formatCurrency = (amount: number) =>
      new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY",
      }).format(amount);

    // Invoice email template
    const subject = `Sipariş Faturanız - ${order.orderNumber}`;
    const html = `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="color: #007bff; margin: 0;">NextTicaret</h1>
          <h2 style="color: #333; margin: 10px 0 0 0;">FATURA</h2>
        </div>

        <div style="margin-bottom: 30px;">
          <h3 style="color: #333;">Sayın ${order.user.firstName} ${
      order.user.lastName
    },</h3>
          <p>Siparişiniz başarıyla alınmıştır. Fatura detayları aşağıdadır:</p>
        </div>

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <strong>Sipariş No:</strong>
            <span>${order.orderNumber}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <strong>Fatura Tarihi:</strong>
            <span>${invoiceDate}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <strong>Ödeme Durumu:</strong>
            <span style="color: ${order.isPaid ? "#28a745" : "#dc3545"};">
              ${order.isPaid ? "Ödendi" : "Ödeme Bekliyor"}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <strong>Sipariş Durumu:</strong>
            <span>${getStatusText(order.status)}</span>
          </div>
        </div>

        <div style="margin-bottom: 30px;">
          <h4 style="color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Teslimat Adresi</h4>
          <p style="margin: 10px 0; line-height: 1.6;">
            <strong>${order.address.fullName}</strong><br>
            ${order.address.address}<br>
            ${order.address.district}, ${order.address.city} ${
      order.address.zipCode || ""
    }<br>
            Tel: ${order.address.phone}
          </p>
        </div>

        <div style="margin-bottom: 30px;">
          <h4 style="color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px;">Sipariş Detayları</h4>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
              <tr style="background-color: #f8f9fa;">
                <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Ürün</th>
                <th style="padding: 12px; text-align: center; border: 1px solid #ddd;">Adet</th>
                <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">Birim Fiyat</th>
                <th style="padding: 12px; text-align: right; border: 1px solid #ddd;">Toplam</th>
              </tr>
            </thead>
            <tbody>
              ${order.items
                .map(
                  (item) => `
                <tr>
                  <td style="padding: 12px; border: 1px solid #ddd;">
                    ${item.title}
                    ${
                      item.sku
                        ? `<br><small style="color: #666;">SKU: ${item.sku}</small>`
                        : ""
                    }
                  </td>
                  <td style="padding: 12px; text-align: center; border: 1px solid #ddd;">${
                    item.quantity
                  }</td>
                  <td style="padding: 12px; text-align: right; border: 1px solid #ddd;">${formatCurrency(
                    item.price
                  )}</td>
                  <td style="padding: 12px; text-align: right; border: 1px solid #ddd;">${formatCurrency(
                    item.price * item.quantity
                  )}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 30px;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Ara Toplam:</span>
              <span>${formatCurrency(
                order.totalAmount - order.shippingFee + order.discountAmount
              )}</span>
            </div>
            ${
              order.discountAmount > 0
                ? `
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px; color: #28a745;">
                <span>İndirim:</span>
                <span>-${formatCurrency(order.discountAmount)}</span>
              </div>
            `
                : ""
            }
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Kargo:</span>
              <span>${
                order.shippingFee > 0
                  ? formatCurrency(order.shippingFee)
                  : "Ücretsiz"
              }</span>
            </div>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 15px 0;">
            <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold;">
              <span>TOPLAM:</span>
              <span>${formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
          <p style="color: #666; margin: 0;">
            Teşekkürler! Siparişinizle ilgili güncellemeler e-posta ile bildirilecektir.
          </p>
          <p style="color: #666; margin: 10px 0 0 0; font-size: 14px;">
            Bu fatura elektronik olarak oluşturulmuştur.
          </p>
        </div>
      </div>
    `;

    await sendEmail(order.user.email, subject, html);
  } catch (error) {
    console.error("Error sending invoice email:", error);
    throw error;
  }
}

// Status text helper function
function getStatusText(status: string): string {
  const statusMap: { [key: string]: string } = {
    PENDING: "Beklemede",
    PROCESSING: "İşleniyor",
    SHIPPED: "Kargoda",
    DELIVERED: "Teslim Edildi",
    CANCELLED: "İptal Edildi",
  };
  return statusMap[status] || status;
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
