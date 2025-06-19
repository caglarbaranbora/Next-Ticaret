"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Globe,
  Mail,
  Truck,
  CreditCard,
  Bell,
  Shield,
  Database,
  Save,
  Sun,
  Moon,
  Palette,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";
import { cn } from "@/lib/utils";

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  contactEmail: string;
  supportEmail: string;
  phone: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
}

interface EmailSettings {
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPassword: string;
  smtpSecure: boolean;
  fromEmail: string;
  fromName: string;
  orderConfirmationEnabled: boolean;
  orderStatusUpdateEnabled: boolean;
  promotionalEmailsEnabled: boolean;
}

interface ShippingSettings {
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  processingDays: number;
  standardDeliveryDays: string;
  expressDeliveryDays: string;
}

interface PaymentSettings {
  paymentMethods: {
    creditCard: boolean;
    paypal: boolean;
    bankTransfer: boolean;
    cashOnDelivery: boolean;
  };
  taxRate: number;
  currency: string;
  paypalClientId: string;
  stripePublishableKey: string;
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const { theme, toggleTheme, isDark } = useAdminTheme();

  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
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
  });

  const [emailSettings, setEmailSettings] = useState<EmailSettings>({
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
  });

  const [shippingSettings, setShippingSettings] = useState<ShippingSettings>({
    freeShippingThreshold: 250,
    standardShippingFee: 15,
    expressShippingFee: 25,
    processingDays: 1,
    standardDeliveryDays: "2-4",
    expressDeliveryDays: "1-2",
  });

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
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
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.siteSettings) setSiteSettings(data.siteSettings);
        if (data.emailSettings) setEmailSettings(data.emailSettings);
        if (data.shippingSettings) setShippingSettings(data.shippingSettings);
        if (data.paymentSettings) setPaymentSettings(data.paymentSettings);
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (category: string, settings: any) => {
    try {
      setSaving(true);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category,
          settings,
        }),
      });

      if (res.ok) {
        toast.success("Ayarlar kaydedildi");
      } else {
        const error = await res.json();
        toast.error(error.error || "Ayarlar kaydedilirken hata oluştu");
      }
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Ayarlar kaydedilirken hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  const testEmailSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings/test-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailSettings),
      });

      if (res.ok) {
        toast.success("Test e-postası gönderildi");
      } else {
        toast.error("E-posta ayarları test edilirken hata oluştu");
      }
    } catch (error) {
      console.error("Failed to test email:", error);
      toast.error("E-posta testi başarısız");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className={cn("mt-4", isDark ? "text-gray-300" : "text-gray-600")}>
            Yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            Ayarlar
          </h1>
          <p
            className={`${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Site ayarlarını yönetin
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList
          className={`grid w-full grid-cols-5 ${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-gray-100 border-gray-200"
          }`}
        >
          <TabsTrigger
            value="general"
            className={`${
              theme === "dark"
                ? "data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-300 hover:text-white"
                : "data-[state=active]:bg-white data-[state=active]:text-gray-900 text-gray-600 hover:text-gray-900"
            }`}
          >
            <Globe className="mr-2 h-4 w-4" />
            Genel
          </TabsTrigger>
          <TabsTrigger
            value="email"
            className={`${
              theme === "dark"
                ? "data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-300 hover:text-white"
                : "data-[state=active]:bg-white data-[state=active]:text-gray-900 text-gray-600 hover:text-gray-900"
            }`}
          >
            <Mail className="mr-2 h-4 w-4" />
            E-posta
          </TabsTrigger>
          <TabsTrigger
            value="shipping"
            className={`${
              theme === "dark"
                ? "data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-300 hover:text-white"
                : "data-[state=active]:bg-white data-[state=active]:text-gray-900 text-gray-600 hover:text-gray-900"
            }`}
          >
            <Truck className="mr-2 h-4 w-4" />
            Kargo
          </TabsTrigger>
          <TabsTrigger
            value="payment"
            className={`${
              theme === "dark"
                ? "data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-300 hover:text-white"
                : "data-[state=active]:bg-white data-[state=active]:text-gray-900 text-gray-600 hover:text-gray-900"
            }`}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Ödeme
          </TabsTrigger>
          <TabsTrigger
            value="theme"
            className={`${
              theme === "dark"
                ? "data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-300 hover:text-white"
                : "data-[state=active]:bg-white data-[state=active]:text-gray-900 text-gray-600 hover:text-gray-900"
            }`}
          >
            <Palette className="mr-2 h-4 w-4" />
            Tema
          </TabsTrigger>
        </TabsList>

        {/* Genel Ayarlar */}
        <TabsContent value="general">
          <Card
            className={`${
              theme === "dark"
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <CardHeader>
              <CardTitle
                className={`${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Genel Site Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label
                    htmlFor="siteName"
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Site Adı
                  </Label>
                  <Input
                    id="siteName"
                    value={siteSettings.siteName}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        siteName: e.target.value,
                      })
                    }
                    className={`${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "bg-white border-gray-300 text-gray-900"
                    }`}
                  />
                </div>
                <div>
                  <Label
                    htmlFor="siteUrl"
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Site URL
                  </Label>
                  <Input
                    id="siteUrl"
                    value={siteSettings.siteUrl}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        siteUrl: e.target.value,
                      })
                    }
                    className={`${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "bg-white border-gray-300 text-gray-900"
                    }`}
                  />
                </div>
              </div>

              <div>
                <Label
                  htmlFor="siteDescription"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Site Açıklaması
                </Label>
                <Textarea
                  id="siteDescription"
                  value={siteSettings.siteDescription}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      siteDescription: e.target.value,
                    })
                  }
                  rows={3}
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label
                    htmlFor="contactEmail"
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    İletişim E-postası
                  </Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={siteSettings.contactEmail}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        contactEmail: e.target.value,
                      })
                    }
                    className={`${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "bg-white border-gray-300 text-gray-900"
                    }`}
                  />
                </div>
                <div>
                  <Label
                    htmlFor="phone"
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Telefon
                  </Label>
                  <Input
                    id="phone"
                    value={siteSettings.phone}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        phone: e.target.value,
                      })
                    }
                    className={`${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "bg-white border-gray-300 text-gray-900"
                    }`}
                  />
                </div>
              </div>

              <div>
                <Label
                  htmlFor="address"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Adres
                </Label>
                <Textarea
                  id="address"
                  value={siteSettings.address}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      address: e.target.value,
                    })
                  }
                  rows={2}
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border border-dashed">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="maintenance"
                    checked={siteSettings.maintenanceMode}
                    onCheckedChange={(checked) =>
                      setSiteSettings({
                        ...siteSettings,
                        maintenanceMode: checked,
                      })
                    }
                  />
                  <Label
                    htmlFor="maintenance"
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Bakım Modu
                  </Label>
                </div>
                <Badge
                  variant={
                    siteSettings.maintenanceMode ? "destructive" : "secondary"
                  }
                >
                  {siteSettings.maintenanceMode ? "Aktif" : "Pasif"}
                </Badge>
              </div>

              <Button
                onClick={() => saveSettings("site", siteSettings)}
                disabled={saving}
                className="w-full"
              >
                {saving ? "Kaydediliyor..." : "Genel Ayarları Kaydet"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-6">
          <Card
            className={cn(
              "border bg-white",
              isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
            )}
          >
            <CardHeader>
              <CardTitle
                className={cn(
                  "flex items-center gap-2",
                  isDark ? "text-white" : "text-gray-900"
                )}
              >
                <Mail className="h-5 w-5" />
                SMTP Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-black">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtpHost">SMTP Host</Label>
                  <Input
                    id="smtpHost"
                    value={emailSettings.smtpHost}
                    onChange={(e) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        smtpHost: e.target.value,
                      }))
                    }
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPort">SMTP Port</Label>
                  <Input
                    id="smtpPort"
                    value={emailSettings.smtpPort}
                    onChange={(e) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        smtpPort: e.target.value,
                      }))
                    }
                    placeholder="587"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtpUser">SMTP Kullanıcı Adı</Label>
                  <Input
                    id="smtpUser"
                    value={emailSettings.smtpUser}
                    onChange={(e) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        smtpUser: e.target.value,
                      }))
                    }
                    placeholder="user@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPassword">SMTP Şifre</Label>
                  <Input
                    id="smtpPassword"
                    type="password"
                    value={emailSettings.smtpPassword}
                    onChange={(e) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        smtpPassword: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>SSL/TLS Güvenlik</Label>
                  <p className="text-sm text-gray-600">
                    Güvenli bağlantı kullan
                  </p>
                </div>
                <Switch
                  checked={emailSettings.smtpSecure}
                  onCheckedChange={(checked) =>
                    setEmailSettings((prev) => ({
                      ...prev,
                      smtpSecure: checked,
                    }))
                  }
                />
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fromEmail">Gönderen E-posta</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={emailSettings.fromEmail}
                    onChange={(e) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        fromEmail: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="fromName">Gönderen Adı</Label>
                  <Input
                    id="fromName"
                    value={emailSettings.fromName}
                    onChange={(e) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        fromName: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">E-posta Bildirimleri</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Sipariş Onay E-postası</Label>
                      <p className="text-sm text-gray-600">
                        Yeni sipariş alındığında müşteriye e-posta gönder
                      </p>
                    </div>
                    <Switch
                      checked={emailSettings.orderConfirmationEnabled}
                      onCheckedChange={(checked) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          orderConfirmationEnabled: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Sipariş Durum Güncellemesi</Label>
                      <p className="text-sm text-gray-600">
                        Sipariş durumu değiştiğinde müşteriye e-posta gönder
                      </p>
                    </div>
                    <Switch
                      checked={emailSettings.orderStatusUpdateEnabled}
                      onCheckedChange={(checked) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          orderStatusUpdateEnabled: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Promosyon E-postaları</Label>
                      <p className="text-sm text-gray-600">
                        Kampanya ve indirim e-postaları gönder
                      </p>
                    </div>
                    <Switch
                      checked={emailSettings.promotionalEmailsEnabled}
                      onCheckedChange={(checked) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          promotionalEmailsEnabled: checked,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={testEmailSettings}>
                  E-posta Testi
                </Button>
                <Button
                  onClick={() => saveSettings("email", emailSettings)}
                  disabled={saving}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipping Settings */}
        <TabsContent value="shipping" className="space-y-6">
          <Card
            className={cn(
              "border bg-white",
              isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
            )}
          >
            <CardHeader>
              <CardTitle
                className={cn(
                  "flex items-center gap-2",
                  isDark ? "text-white" : "text-gray-900"
                )}
              >
                <Truck className="h-5 w-5" />
                Kargo Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-black">
              <div>
                <Label htmlFor="freeShippingThreshold">
                  Ücretsiz Kargo Minimum Tutarı (₺)
                </Label>
                <Input
                  id="freeShippingThreshold"
                  type="number"
                  step="0.01"
                  value={shippingSettings.freeShippingThreshold}
                  onChange={(e) =>
                    setShippingSettings((prev) => ({
                      ...prev,
                      freeShippingThreshold: parseFloat(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="standardShippingFee">
                    Standart Kargo Ücreti (₺)
                  </Label>
                  <Input
                    id="standardShippingFee"
                    type="number"
                    step="0.01"
                    value={shippingSettings.standardShippingFee}
                    onChange={(e) =>
                      setShippingSettings((prev) => ({
                        ...prev,
                        standardShippingFee: parseFloat(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="expressShippingFee">
                    Hızlı Kargo Ücreti (₺)
                  </Label>
                  <Input
                    id="expressShippingFee"
                    type="number"
                    step="0.01"
                    value={shippingSettings.expressShippingFee}
                    onChange={(e) =>
                      setShippingSettings((prev) => ({
                        ...prev,
                        expressShippingFee: parseFloat(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="processingDays">
                  Sipariş İşleme Süresi (gün)
                </Label>
                <Input
                  id="processingDays"
                  type="number"
                  value={shippingSettings.processingDays}
                  onChange={(e) =>
                    setShippingSettings((prev) => ({
                      ...prev,
                      processingDays: parseInt(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="standardDeliveryDays">
                    Standart Teslimat Süresi
                  </Label>
                  <Input
                    id="standardDeliveryDays"
                    value={shippingSettings.standardDeliveryDays}
                    onChange={(e) =>
                      setShippingSettings((prev) => ({
                        ...prev,
                        standardDeliveryDays: e.target.value,
                      }))
                    }
                    placeholder="2-4 gün"
                  />
                </div>
                <div>
                  <Label htmlFor="expressDeliveryDays">
                    Hızlı Teslimat Süresi
                  </Label>
                  <Input
                    id="expressDeliveryDays"
                    value={shippingSettings.expressDeliveryDays}
                    onChange={(e) =>
                      setShippingSettings((prev) => ({
                        ...prev,
                        expressDeliveryDays: e.target.value,
                      }))
                    }
                    placeholder="1-2 gün"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => saveSettings("shipping", shippingSettings)}
                  disabled={saving}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payment" className="space-y-6">
          <Card
            className={cn(
              "border bg-white",
              isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
            )}
          >
            <CardHeader>
              <CardTitle
                className={cn(
                  "flex items-center gap-2",
                  isDark ? "text-white" : "text-gray-900"
                )}
              >
                <CreditCard className="h-5 w-5" />
                Ödeme Yöntemleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-black">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Kredi Kartı</Label>
                    <p className="text-sm text-gray-600">
                      Visa, Mastercard, American Express
                    </p>
                  </div>
                  <Switch
                    checked={paymentSettings.paymentMethods.creditCard}
                    onCheckedChange={(checked) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        paymentMethods: {
                          ...prev.paymentMethods,
                          creditCard: checked,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>PayPal</Label>
                    <p className="text-sm text-gray-600">
                      PayPal hesabı ile ödeme
                    </p>
                  </div>
                  <Switch
                    checked={paymentSettings.paymentMethods.paypal}
                    onCheckedChange={(checked) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        paymentMethods: {
                          ...prev.paymentMethods,
                          paypal: checked,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Banka Havalesi</Label>
                    <p className="text-sm text-gray-600">
                      Banka hesabına havale/EFT
                    </p>
                  </div>
                  <Switch
                    checked={paymentSettings.paymentMethods.bankTransfer}
                    onCheckedChange={(checked) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        paymentMethods: {
                          ...prev.paymentMethods,
                          bankTransfer: checked,
                        },
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Kapıda Ödeme</Label>
                    <p className="text-sm text-gray-600">
                      Teslimat sırasında nakit ödeme
                    </p>
                  </div>
                  <Switch
                    checked={paymentSettings.paymentMethods.cashOnDelivery}
                    onCheckedChange={(checked) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        paymentMethods: {
                          ...prev.paymentMethods,
                          cashOnDelivery: checked,
                        },
                      }))
                    }
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="taxRate">KDV Oranı (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    step="0.01"
                    value={paymentSettings.taxRate}
                    onChange={(e) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        taxRate: parseFloat(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="currency">Para Birimi</Label>
                  <Select
                    value={paymentSettings.currency}
                    onValueChange={(value) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        currency: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRY">Türk Lirası (₺)</SelectItem>
                      <SelectItem value="USD">US Dollar ($)</SelectItem>
                      <SelectItem value="EUR">Euro (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">API Anahtarları</h4>
                <div>
                  <Label htmlFor="stripePublishableKey">
                    Stripe Publishable Key
                  </Label>
                  <Input
                    id="stripePublishableKey"
                    type="password"
                    value={paymentSettings.stripePublishableKey}
                    onChange={(e) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        stripePublishableKey: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="paypalClientId">PayPal Client ID</Label>
                  <Input
                    id="paypalClientId"
                    type="password"
                    value={paymentSettings.paypalClientId}
                    onChange={(e) =>
                      setPaymentSettings((prev) => ({
                        ...prev,
                        paypalClientId: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => saveSettings("payment", paymentSettings)}
                  disabled={saving}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Theme Settings */}
        <TabsContent value="theme" className="space-y-6">
          <Card
            className={cn(
              "border bg-white",
              isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
            )}
          >
            <CardHeader>
              <CardTitle
                className={cn(
                  "flex items-center gap-2",
                  isDark ? "text-white" : "text-gray-900"
                )}
              >
                <Palette className="h-5 w-5" />
                Admin Panel Teması
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label
                    className={cn(
                      "text-base font-medium",
                      isDark ? "text-white" : "text-gray-900"
                    )}
                  >
                    Tema Modu
                  </Label>
                  <p
                    className={cn(
                      "text-sm",
                      isDark ? "text-gray-400" : "text-gray-600"
                    )}
                  >
                    Admin paneli için koyu veya aydınlık tema seçin
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Sun
                      className={cn(
                        "h-4 w-4",
                        !isDark
                          ? "text-yellow-500"
                          : isDark
                          ? "text-gray-500"
                          : "text-gray-400"
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm",
                        !isDark ? "font-medium" : "",
                        isDark ? "text-gray-400" : "text-gray-700"
                      )}
                    >
                      Aydınlık
                    </span>
                  </div>
                  <Switch
                    checked={isDark}
                    onCheckedChange={toggleTheme}
                    className="data-[state=checked]:bg-blue-600"
                  />
                  <div className="flex items-center gap-2">
                    <Moon
                      className={cn(
                        "h-4 w-4",
                        isDark ? "text-blue-400" : "text-gray-400"
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm",
                        isDark ? "font-medium text-gray-200" : "text-gray-700"
                      )}
                    >
                      Koyu
                    </span>
                  </div>
                </div>
              </div>

              <Separator
                className={cn(isDark ? "bg-gray-700" : "bg-gray-200")}
              />

              <div
                className={cn(
                  "p-4 rounded-lg",
                  isDark
                    ? "bg-blue-900/20 border-blue-700"
                    : "bg-blue-50 border-blue-200"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full mt-0.5",
                      isDark ? "bg-blue-400" : "bg-blue-500"
                    )}
                  ></div>
                  <div>
                    <h5
                      className={cn(
                        "font-medium",
                        isDark ? "text-blue-300" : "text-blue-900"
                      )}
                    >
                      Tema Bilgisi
                    </h5>
                    <p
                      className={cn(
                        "text-sm mt-1",
                        isDark ? "text-blue-200" : "text-blue-800"
                      )}
                    >
                      Tema tercihiniz sadece admin panelinde geçerlidir. Site
                      ziyaretçileri bu değişiklikten etkilenmez.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
