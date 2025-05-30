import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { apiResponse, apiError } from "@/lib/utils";

// Kullanıcı ayarlarını getir
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    // Şimdilik varsayılan ayarları döndür
    // Daha sonra Prisma modeli eklenecek
    const defaultSettings = {
      theme: "system",
      language: "tr",
      currency: "TRY",
      timezone: "Europe/Istanbul",
      emailNotifications: {
        orderUpdates: true,
        promotions: false,
        newsletter: false,
        securityAlerts: true,
      },
      smsNotifications: {
        orderUpdates: true,
        deliveryUpdates: true,
        securityAlerts: true,
      },
      pushNotifications: {
        orderUpdates: true,
        promotions: false,
        newProducts: false,
      },
      twoFactorEnabled: false,
      loginNotifications: true,
      sessionTimeout: 30,
      profileVisibility: "private",
      dataCollection: true,
      analyticsTracking: true,
      marketingData: false,
      defaultShippingMethod: "standard",
      savePaymentMethods: true,
      orderReminders: true,
      autoReorder: false,
    };

    return apiResponse({
      settings: defaultSettings,
    });
  } catch (error) {
    console.error("Get settings error:", error);
    return apiError("Ayarlar yüklenemedi", 500);
  }
}

// Kullanıcı ayarlarını güncelle
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return apiError("Giriş yapmanız gerekiyor", 401);
    }

    const body = await request.json();

    // Validation
    const allowedThemes = ["light", "dark", "system"];
    const allowedLanguages = ["tr", "en", "de", "fr"];
    const allowedCurrencies = ["TRY", "USD", "EUR", "GBP"];
    const allowedVisibility = ["public", "private"];
    const allowedShippingMethods = [
      "standard",
      "express",
      "same-day",
      "pickup",
    ];

    if (body.theme && !allowedThemes.includes(body.theme)) {
      return apiError("Geçersiz tema seçimi", 400);
    }

    if (body.language && !allowedLanguages.includes(body.language)) {
      return apiError("Geçersiz dil seçimi", 400);
    }

    if (body.currency && !allowedCurrencies.includes(body.currency)) {
      return apiError("Geçersiz para birimi seçimi", 400);
    }

    if (
      body.profileVisibility &&
      !allowedVisibility.includes(body.profileVisibility)
    ) {
      return apiError("Geçersiz profil görünürlük seçimi", 400);
    }

    if (
      body.defaultShippingMethod &&
      !allowedShippingMethods.includes(body.defaultShippingMethod)
    ) {
      return apiError("Geçersiz kargo yöntemi seçimi", 400);
    }

    if (
      body.sessionTimeout &&
      (body.sessionTimeout < 15 || body.sessionTimeout > 480)
    ) {
      return apiError("Geçersiz oturum zaman aşımı değeri", 400);
    }

    // Şimdilik mock response döndür
    // Daha sonra gerçek veri kaydı yapılacak
    return apiResponse({
      message: "Ayarlar başarıyla güncellendi",
      settings: body,
    });
  } catch (error) {
    console.error("Update settings error:", error);
    return apiError("Ayarlar güncellenemedi", 500);
  }
}
