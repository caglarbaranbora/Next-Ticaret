import { NextRequest, NextResponse } from "next/server";

// Mock settings data
const mockSettings = {
  siteSettings: {
    siteName: "NextTicaret",
    siteDescription: "Modern e-ticaret platformu",
    siteUrl: "https://nextticaret.com",
    contactEmail: "info@nextticaret.com",
    supportEmail: "support@nextticaret.com",
    phone: "+90 555 123 45 67",
    address: "İstanbul, Türkiye",
    facebookUrl: "",
    instagramUrl: "",
    twitterUrl: "",
    maintenanceMode: false,
    allowRegistration: true,
  },
  emailSettings: {
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpPassword: "",
    smtpSecure: true,
    fromEmail: "noreply@nextticaret.com",
    fromName: "NextTicaret",
    orderConfirmationEnabled: true,
    orderStatusUpdateEnabled: true,
    promotionalEmailsEnabled: false,
  },
  shippingSettings: {
    freeShippingThreshold: 250,
    standardShippingFee: 15,
    expressShippingFee: 25,
    processingDays: 1,
    standardDeliveryDays: "2-4",
    expressDeliveryDays: "1-2",
  },
  paymentSettings: {
    paymentMethods: {
      creditCard: true,
      paypal: false,
      bankTransfer: true,
      cashOnDelivery: true,
    },
    taxRate: 18,
    currency: "TRY",
    paypalClientId: "",
    stripePublishableKey: "",
  },
};

export async function GET() {
  try {
    return NextResponse.json(mockSettings);
  } catch (error) {
    console.error("GET settings error:", error);
    return NextResponse.json(
      { error: "Ayarlar yüklenirken hata oluştu" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, settings } = body;

    // Mock update
    console.log(`Updating ${category} settings:`, settings);

    return NextResponse.json({
      message: "Ayarlar kaydedildi",
      category,
      settings,
    });
  } catch (error) {
    console.error("PUT settings error:", error);
    return NextResponse.json(
      { error: "Ayarlar kaydedilirken hata oluştu" },
      { status: 500 }
    );
  }
}
