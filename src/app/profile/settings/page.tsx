"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Settings,
  Bell,
  Shield,
  Eye,
  Globe,
  CreditCard,
  Truck,
  Moon,
  Sun,
  Mail,
  Smartphone,
  Monitor,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";

interface SettingsData {
  // Genel Ayarlar
  theme: "light" | "dark" | "system";
  language: string;
  currency: string;
  timezone: string;

  // Bildirim Tercihleri
  emailNotifications: {
    orderUpdates: boolean;
    promotions: boolean;
    newsletter: boolean;
    securityAlerts: boolean;
  };
  smsNotifications: {
    orderUpdates: boolean;
    deliveryUpdates: boolean;
    securityAlerts: boolean;
  };
  pushNotifications: {
    orderUpdates: boolean;
    promotions: boolean;
    newProducts: boolean;
  };

  // Güvenlik Ayarları
  twoFactorEnabled: boolean;
  loginNotifications: boolean;
  sessionTimeout: number;

  // Gizlilik Ayarları
  profileVisibility: "public" | "private";
  dataCollection: boolean;
  analyticsTracking: boolean;
  marketingData: boolean;

  // Sipariş Tercihleri
  defaultShippingMethod: string;
  savePaymentMethods: boolean;
  orderReminders: boolean;
  autoReorder: boolean;
}

export default function SettingsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const [settings, setSettings] = useState<SettingsData>({
    // Genel Ayarlar
    theme: "system",
    language: "en",
    currency: "USD",
    timezone: "America/New_York",

    // Bildirim Tercihleri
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

    // Güvenlik Ayarları
    twoFactorEnabled: false,
    loginNotifications: true,
    sessionTimeout: 30,

    // Gizlilik Ayarları
    profileVisibility: "private",
    dataCollection: true,
    analyticsTracking: true,
    marketingData: false,

    // Sipariş Tercihleri
    defaultShippingMethod: "standard",
    savePaymentMethods: true,
    orderReminders: true,
    autoReorder: false,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/user/settings");
      if (response.ok) {
        const data = await response.json();
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch (error) {
      console.error("Settings load error:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaveLoading(true);
      const response = await fetch("/api/user/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        toast.success("Settings saved successfully");
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to save settings");
      }
    } catch (error) {
      console.error("Settings save error:", error);
      toast.error("An error occurred");
    } finally {
      setSaveLoading(false);
    }
  };

  const updateSetting = (key: keyof SettingsData, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateNestedSetting = (
    section: keyof SettingsData,
    key: string,
    value: any
  ) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [key]: value,
      },
    }));
  };

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    updateSetting("theme", newTheme);

    // Apply theme immediately
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (newTheme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(newTheme);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <Link
          href="/profile"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Profile dön
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Settings className="mr-3 h-8 w-8" />
            Ayarlar
          </h1>
          <p className="text-muted-foreground mt-2">
            Hesap tercihlerinizi ve ayarlarınızı yönetin
          </p>
        </div>
        <Button onClick={saveSettings} disabled={saveLoading}>
          {saveLoading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
        </Button>
      </div>

      {/* Genel Ayarlar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Monitor className="mr-2 h-5 w-5" />
            Genel Ayarlar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Tema Seçimi */}
          <div className="space-y-2">
            <Label>Tema</Label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => {
                  handleThemeChange("light");
                }}
                className={`p-3 rounded-lg border-2 transition-all ${
                  settings.theme === "light"
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Sun className="h-5 w-5 mx-auto mb-2" />
                <span className="text-sm">Açık</span>
              </button>
              <button
                onClick={() => {
                  handleThemeChange("dark");
                }}
                className={`p-3 rounded-lg border-2 transition-all ${
                  settings.theme === "dark"
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Moon className="h-5 w-5 mx-auto mb-2" />
                <span className="text-sm">Koyu</span>
              </button>
              <button
                onClick={() => {
                  handleThemeChange("system");
                }}
                className={`p-3 rounded-lg border-2 transition-all ${
                  settings.theme === "system"
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Monitor className="h-5 w-5 mx-auto mb-2" />
                <span className="text-sm">Sistem</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="language">Dil</Label>
              <Select
                value={settings.language}
                onValueChange={(value) => updateSetting("language", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tr">Türkçe</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="currency">Para Birimi</Label>
              <Select
                value={settings.currency}
                onValueChange={(value) => updateSetting("currency", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TRY">₺ Türk Lirası</SelectItem>
                  <SelectItem value="USD">$ Amerikan Doları</SelectItem>
                  <SelectItem value="EUR">€ Euro</SelectItem>
                  <SelectItem value="GBP">£ İngiliz Sterlini</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bildirim Tercihleri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="mr-2 h-5 w-5" />
            Bildirim Tercihleri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* E-posta Bildirimleri */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Mail className="h-4 w-4" />
              <h4 className="font-medium">E-posta Bildirimleri</h4>
            </div>
            <div className="space-y-3 pl-6">
              <div className="flex items-center justify-between">
                <Label>Sipariş güncellemeleri</Label>
                <Switch
                  checked={settings.emailNotifications.orderUpdates}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "emailNotifications",
                      "orderUpdates",
                      checked
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Promosyonlar ve indirimler</Label>
                <Switch
                  checked={settings.emailNotifications.promotions}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "emailNotifications",
                      "promotions",
                      checked
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Haber bülteni</Label>
                <Switch
                  checked={settings.emailNotifications.newsletter}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "emailNotifications",
                      "newsletter",
                      checked
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Güvenlik uyarıları</Label>
                <Switch
                  checked={settings.emailNotifications.securityAlerts}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "emailNotifications",
                      "securityAlerts",
                      checked
                    )
                  }
                />
              </div>
            </div>
          </div>

          {/* SMS Bildirimleri */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Smartphone className="h-4 w-4" />
              <h4 className="font-medium">SMS Bildirimleri</h4>
            </div>
            <div className="space-y-3 pl-6">
              <div className="flex items-center justify-between">
                <Label>Sipariş güncellemeleri</Label>
                <Switch
                  checked={settings.smsNotifications.orderUpdates}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "smsNotifications",
                      "orderUpdates",
                      checked
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Teslimat güncellemeleri</Label>
                <Switch
                  checked={settings.smsNotifications.deliveryUpdates}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "smsNotifications",
                      "deliveryUpdates",
                      checked
                    )
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Güvenlik uyarıları</Label>
                <Switch
                  checked={settings.smsNotifications.securityAlerts}
                  onCheckedChange={(checked) =>
                    updateNestedSetting(
                      "smsNotifications",
                      "securityAlerts",
                      checked
                    )
                  }
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Güvenlik Ayarları */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Güvenlik Ayarları
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>İki faktörlü doğrulama</Label>
              <p className="text-sm text-muted-foreground">
                Hesabınızı daha güvenli hale getirin
              </p>
            </div>
            <Switch
              checked={settings.twoFactorEnabled}
              onCheckedChange={(checked) =>
                updateSetting("twoFactorEnabled", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Giriş bildirimleri</Label>
              <p className="text-sm text-muted-foreground">
                Yeni cihazdan giriş yapıldığında bildirim al
              </p>
            </div>
            <Switch
              checked={settings.loginNotifications}
              onCheckedChange={(checked) =>
                updateSetting("loginNotifications", checked)
              }
            />
          </div>

          <div>
            <Label htmlFor="sessionTimeout">Oturum zaman aşımı (dakika)</Label>
            <Select
              value={settings.sessionTimeout.toString()}
              onValueChange={(value) =>
                updateSetting("sessionTimeout", parseInt(value))
              }
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 dakika</SelectItem>
                <SelectItem value="30">30 dakika</SelectItem>
                <SelectItem value="60">1 saat</SelectItem>
                <SelectItem value="120">2 saat</SelectItem>
                <SelectItem value="480">8 saat</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Gizlilik Ayarları */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Eye className="mr-2 h-5 w-5" />
            Gizlilik Ayarları
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="profileVisibility">Profil görünürlüğü</Label>
            <Select
              value={settings.profileVisibility}
              onValueChange={(value) =>
                updateSetting("profileVisibility", value)
              }
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Herkese açık</SelectItem>
                <SelectItem value="private">Gizli</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Veri toplama</Label>
              <p className="text-sm text-muted-foreground">
                Deneyimi iyileştirmek için veri topla
              </p>
            </div>
            <Switch
              checked={settings.dataCollection}
              onCheckedChange={(checked) =>
                updateSetting("dataCollection", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Analitik takibi</Label>
              <p className="text-sm text-muted-foreground">
                Site kullanımını analiz et
              </p>
            </div>
            <Switch
              checked={settings.analyticsTracking}
              onCheckedChange={(checked) =>
                updateSetting("analyticsTracking", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Pazarlama verileri</Label>
              <p className="text-sm text-muted-foreground">
                Kişiselleştirilmiş reklamlar için veri paylaş
              </p>
            </div>
            <Switch
              checked={settings.marketingData}
              onCheckedChange={(checked) =>
                updateSetting("marketingData", checked)
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Sipariş Tercihleri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Truck className="mr-2 h-5 w-5" />
            Sipariş Tercihleri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="defaultShipping">Varsayılan kargo yöntemi</Label>
            <Select
              value={settings.defaultShippingMethod}
              onValueChange={(value) =>
                updateSetting("defaultShippingMethod", value)
              }
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">
                  Standart Kargo (3-5 gün)
                </SelectItem>
                <SelectItem value="express">Hızlı Kargo (1-2 gün)</SelectItem>
                <SelectItem value="same-day">Aynı Gün Teslimat</SelectItem>
                <SelectItem value="pickup">Mağazadan Teslim Al</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Ödeme yöntemlerini kaydet</Label>
              <p className="text-sm text-muted-foreground">
                Hızlı alışveriş için kart bilgilerini kaydet
              </p>
            </div>
            <Switch
              checked={settings.savePaymentMethods}
              onCheckedChange={(checked) =>
                updateSetting("savePaymentMethods", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Sipariş hatırlatıcıları</Label>
              <p className="text-sm text-muted-foreground">
                Sepetindeki ürünleri hatırlat
              </p>
            </div>
            <Switch
              checked={settings.orderReminders}
              onCheckedChange={(checked) =>
                updateSetting("orderReminders", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Otomatik yeniden sipariş</Label>
              <p className="text-sm text-muted-foreground">
                Düzenli alınan ürünleri otomatik sipariş et
              </p>
            </div>
            <Switch
              checked={settings.autoReorder}
              onCheckedChange={(checked) =>
                updateSetting("autoReorder", checked)
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Kaydet Butonu */}
      <div className="flex justify-end">
        <Button onClick={saveSettings} disabled={saveLoading} size="lg">
          <Check className="mr-2 h-4 w-4" />
          {saveLoading ? "Kaydediliyor..." : "Tüm Ayarları Kaydet"}
        </Button>
      </div>
    </div>
  );
}
