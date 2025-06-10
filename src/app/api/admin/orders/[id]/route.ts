import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { sendEmail } from "@/lib/email";

const prisma = new PrismaClient();

// Get single order (Admin)
export async function GET(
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

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        address: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            address: true,
            city: true,
            district: true,
            zipCode: true, // postalCode için zipCode field'ını kullanıyoruz
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                slug: true,
                images: true,
                sku: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Get order error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

// Update order status (Admin)
export async function PUT(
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
    const { status } = await request.json();

    console.log(`Updating order ${id} status to ${status}`);

    // Validate status
    const validStatuses = [
      "PENDING",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Get current order to check status change
    const currentOrder = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!currentOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const oldStatus = currentOrder.status;

    // Update order status
    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                title: true,
              },
            },
          },
        },
      },
    });

    console.log(`Order ${id} status updated from ${oldStatus} to ${status}`);

    // Send status update email if status actually changed
    if (oldStatus !== status) {
      try {
        await sendOrderStatusUpdateEmail(order);
        console.log(`Status update email sent for order ${order.orderNumber}`);
      } catch (emailError) {
        console.error("Failed to send status update email:", emailError);
        // Log error but don't fail the status update
      }
    }

    return NextResponse.json({
      message: "Order status updated successfully",
      order: {
        id: order.id,
        status: order.status,
        orderNumber: order.orderNumber,
      },
    });
  } catch (error) {
    console.error("Update order status error:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}

// Send order status update email
async function sendOrderStatusUpdateEmail(order: any): Promise<void> {
  try {
    const statusTexts: { [key: string]: string } = {
      PENDING: "Beklemede",
      PROCESSING: "İşleniyor",
      SHIPPED: "Kargoda",
      DELIVERED: "Teslim Edildi",
      CANCELLED: "İptal Edildi",
    };

    const statusColors: { [key: string]: string } = {
      PENDING: "#ffc107",
      PROCESSING: "#007bff",
      SHIPPED: "#fd7e14",
      DELIVERED: "#28a745",
      CANCELLED: "#dc3545",
    };

    const statusText = statusTexts[order.status] || order.status;
    const statusColor = statusColors[order.status] || "#6c757d";

    const subject = `Sipariş Durumu Güncellendi - ${order.orderNumber}`;
    const html = `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="color: #007bff; margin: 0;">NextTicaret</h1>
          <h2 style="color: #333; margin: 10px 0 0 0;">Sipariş Güncelleme</h2>
        </div>

        <div style="margin-bottom: 30px;">
          <h3 style="color: #333;">Sayın ${order.user.name},</h3>
          <p>Sipariş numarası <strong>${
            order.orderNumber
          }</strong> olan siparişinizin durumu güncellendi.</p>
        </div>

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
          <h3 style="margin: 0 0 15px 0; color: #333;">Yeni Sipariş Durumu</h3>
          <div style="display: inline-block; background-color: ${statusColor}; color: white; padding: 12px 24px; border-radius: 25px; font-weight: bold; font-size: 16px;">
            ${statusText}
          </div>
        </div>

        ${getStatusDescription(order.status)}

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
          <h4 style="color: #333; margin: 0 0 15px 0;">Sipariş Özeti</h4>
          ${order.items
            .map(
              (item: any) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e9ecef;">
              <span>${item.product.title}</span>
              <span style="color: #666;">×${item.quantity}</span>
            </div>
          `
            )
            .join("")}
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/orders/${order.id}" 
             style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Siparişimi Görüntüle
          </a>
        </div>

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
          <p style="color: #666; margin: 0;">
            Herhangi bir sorunuz varsa bizimle iletişime geçebilirsiniz.
          </p>
        </div>
      </div>
    `;

    await sendEmail(order.user.email, subject, html);
  } catch (error) {
    console.error("Error sending status update email:", error);
    throw error;
  }
}

// Get status description
function getStatusDescription(status: string): string {
  const descriptions: { [key: string]: string } = {
    PENDING: `
      <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 0; color: #856404;">
          <strong>Sipariş Beklemede:</strong> Siparişiniz alınmıştır ve işleme alınması için beklemektedir.
        </p>
      </div>
    `,
    PROCESSING: `
      <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 0; color: #0c5460;">
          <strong>Sipariş İşleniyor:</strong> Siparişiniz işleme alınmıştır ve hazırlanmaya başlanacaktır.
        </p>
      </div>
    `,
    SHIPPED: `
      <div style="background-color: #ffe8d1; border: 1px solid #ffd8a8; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 0; color: #8a4a00;">
          <strong>Sipariş Kargoda:</strong> Siparişiniz kargoya verilmiştir. Takip numarası ile kargonuzu takip edebilirsiniz.
        </p>
      </div>
    `,
    DELIVERED: `
      <div style="background-color: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 0; color: #155724;">
          <strong>Sipariş Teslim Edildi:</strong> Siparişiniz başarıyla teslim edilmiştir. İyi alışverişler!
        </p>
      </div>
    `,
    CANCELLED: `
      <div style="background-color: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 0; color: #721c24;">
          <strong>Sipariş İptal Edildi:</strong> Siparişiniz iptal edilmiştir. Sorularınız için bizimle iletişime geçebilirsiniz.
        </p>
      </div>
    `,
  };

  return descriptions[status] || "";
}
