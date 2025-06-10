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
    const body = await request.json();
    const { type } = body;

    console.log(`Sending ${type} email for order ${id}`);

    // Get order details
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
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
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    let emailSent = false;
    let emailType = "";

    switch (type) {
      case "invoice":
        await sendInvoiceEmail(order);
        emailType = "Fatura";
        emailSent = true;
        break;
      case "tracking":
        if (!order.trackingNumber) {
          return NextResponse.json(
            { error: "Takip numarası bulunamadı" },
            { status: 400 }
          );
        }
        await sendTrackingEmail(order);
        emailType = "Takip bilgisi";
        emailSent = true;
        break;
      case "status_update":
        await sendStatusUpdateEmail(order);
        emailType = "Durum güncelleme";
        emailSent = true;
        break;
      default:
        return NextResponse.json(
          { error: "Invalid email type" },
          { status: 400 }
        );
    }

    return NextResponse.json({
      message: `${emailType} e-postası başarıyla gönderildi`,
      type,
      orderId: id,
      sent: emailSent,
    });
  } catch (error) {
    console.error("Email send error:", error);
    return NextResponse.json(
      { error: "E-posta gönderilirken hata oluştu" },
      { status: 500 }
    );
  }
}

// Send invoice email
async function sendInvoiceEmail(order: any): Promise<void> {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);

  const invoiceDate = new Date().toLocaleDateString("tr-TR");

  const subject = `Sipariş Faturanız - ${order.orderNumber}`;
  const html = `
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
      <div style="text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px;">
        <h1 style="color: #007bff; margin: 0;">NextTicaret</h1>
        <h2 style="color: #333; margin: 10px 0 0 0;">FATURA</h2>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="color: #333;">Sayın ${order.user.name},</h3>
        <p>Siparişinizin faturası ektedir. Fatura detayları aşağıdadır:</p>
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
        <div style="display: flex; justify-content: space-between;">
          <strong>Toplam Tutar:</strong>
          <span>${formatCurrency(order.totalAmount)}</span>
        </div>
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
                (item: any) => `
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

      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="color: #666; margin: 0;">
          Bu fatura elektronik olarak oluşturulmuştur.
        </p>
      </div>
    </div>
  `;

  await sendEmail(order.user.email, subject, html);
}

// Send tracking email
async function sendTrackingEmail(order: any): Promise<void> {
  const subject = `Kargo Takip Bilgileri - ${order.orderNumber}`;
  const html = `
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
      <div style="text-align: center; border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px;">
        <h1 style="color: #007bff; margin: 0;">NextTicaret</h1>
        <h2 style="color: #333; margin: 10px 0 0 0;">Kargo Takip</h2>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="color: #333;">Sayın ${order.user.name},</h3>
        <p>Sipariş numarası <strong>${
          order.orderNumber
        }</strong> olan siparişiniz kargoya verilmiştir.</p>
      </div>

      <div style="background-color: #ffe8d1; border: 1px solid #ffd8a8; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
        <h3 style="margin: 0 0 15px 0; color: #8a4a00;">📦 Kargo Takip Numaranız</h3>
        <div style="background-color: white; padding: 15px; border-radius: 8px; border: 2px dashed #007bff;">
          <span style="font-size: 20px; font-weight: bold; color: #007bff; letter-spacing: 2px;">
            ${order.trackingNumber}
          </span>
        </div>
      </div>

      <div style="text-align: center; margin-bottom: 30px;">
        <a href="https://kargotakip.gov.tr/takip?kod=${order.trackingNumber}" 
           style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
          🚚 Kargo Durumunu Takip Et
        </a>
      </div>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
        <h4 style="color: #333; margin: 0 0 15px 0;">Teslimat Adresi</h4>
        <p style="margin: 0; line-height: 1.6;">
          <strong>${order.address.fullName}</strong><br>
          ${order.address.address}<br>
          ${order.address.district}, ${order.address.city} ${
    order.address.zipCode || ""
  }<br>
          Tel: ${order.address.phone}
        </p>
      </div>

      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
        <p style="color: #666; margin: 0;">
          Kargonuz tahmini 1-3 iş günü içinde adresinize teslim edilecektir.
        </p>
      </div>
    </div>
  `;

  await sendEmail(order.user.email, subject, html);
}

// Send status update email
async function sendStatusUpdateEmail(order: any): Promise<void> {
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
        <p>Sipariş numarası <strong>${order.orderNumber}</strong> olan siparişinizin durumu güncellendi.</p>
      </div>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
        <h3 style="margin: 0 0 15px 0; color: #333;">Yeni Sipariş Durumu</h3>
        <div style="display: inline-block; background-color: ${statusColor}; color: white; padding: 12px 24px; border-radius: 25px; font-weight: bold; font-size: 16px;">
          ${statusText}
        </div>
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
}
