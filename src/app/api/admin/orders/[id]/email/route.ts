import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { sendEmail } from "@/lib/email";

const prisma = new PrismaClient();

// Send email to customer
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
    const { type, message } = await request.json();

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Email templates based on type
    let subject = "";
    let htmlContent = "";

    switch (type) {
      case "status_update":
        subject = `Sipariş Durumu Güncellendi - #${order.orderNumber}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Merhaba ${order.user.name},</h2>
            <p>Siparişinizin durumu güncellendi:</p>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Sipariş #${order.orderNumber}</h3>
              <p><strong>Durum:</strong> ${message}</p>
              ${
                order.trackingNumber
                  ? `<p><strong>Takip Numarası:</strong> ${order.trackingNumber}</p>`
                  : ""
              }
            </div>
            <p>Sipariş detaylarınıza buradan ulaşabilirsiniz: <a href="${
              process.env.FRONTEND_URL
            }/orders/${order.id}">Sipariş Detayları</a></p>
            <p>Teşekkürler,<br>NextTicaret Ekibi</p>
          </div>
        `;
        break;

      case "tracking_added":
        subject = `Kargo Takip Numarası - #${order.orderNumber}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Merhaba ${order.user.name},</h2>
            <p>Siparişiniz kargoya verildi!</p>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Sipariş #${order.orderNumber}</h3>
              <p><strong>Takip Numarası:</strong> ${order.trackingNumber}</p>
              <p><a href="https://kargotakip.gov.tr/takip?kod=${order.trackingNumber}" target="_blank">Kargo Takip</a></p>
            </div>
            <p>Teşekkürler,<br>NextTicaret Ekibi</p>
          </div>
        `;
        break;

      default:
        subject = `Sipariş Bilgisi - #${order.orderNumber}`;
        htmlContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Merhaba ${order.user.name},</h2>
            <p>${message}</p>
            <p>Sipariş detaylarınıza buradan ulaşabilirsiniz: <a href="${process.env.FRONTEND_URL}/orders/${order.id}">Sipariş Detayları</a></p>
            <p>Teşekkürler,<br>NextTicaret Ekibi</p>
          </div>
        `;
    }

    // Send email
    await sendEmail(order.user.email, subject, htmlContent);

    return NextResponse.json({
      message: "Email sent successfully",
    });
  } catch (error) {
    console.error("Send email error:", error);
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    );
  }
}
