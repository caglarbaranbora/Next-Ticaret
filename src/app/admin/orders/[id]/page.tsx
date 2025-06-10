"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  CreditCard,
  Truck,
  Calendar,
  Mail,
  Phone,
  Hash,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  title: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    title: string;
    slug: string;
    images: string[];
    sku: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  shippingFee: number;
  taxAmount: number;
  discountAmount: number;
  isPaid: boolean;
  paymentMethod: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  address: {
    id: string;
    fullName: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    zipCode?: string;
  };
  items: OrderItem[];
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-orange-100 text-orange-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const statusTexts = {
  PENDING: "Beklemede",
  PROCESSING: "İşleniyor",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
};

export default function AdminOrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      } else {
        toast.error("Sipariş bulunamadı");
        router.push("/admin/orders");
      }
    } catch (error) {
      console.error("Failed to fetch order:", error);
      toast.error("Sipariş yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (newStatus: string) => {
    if (!order) return;

    try {
      setUpdating(true);
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        const data = await res.json();
        setOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
        toast.success("Sipariş durumu güncellendi");

        // Otomatik e-posta gönderimi
        try {
          await sendEmailToCustomer("status_update");
        } catch (emailError) {
          console.error("Failed to send status update email:", emailError);
          // E-posta hatası durumu bildirimi ancak ana işlem başarılı
          toast.error("Durum güncellendi ancak e-posta gönderilemedi");
        }
      } else {
        const error = await res.json();
        toast.error(error.error || "Durum güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Failed to update order status:", error);
      toast.error("Durum güncellenirken hata oluştu");
    } finally {
      setUpdating(false);
    }
  };

  const addTrackingNumber = async () => {
    if (!trackingNumber.trim() || !order) return;

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/tracking`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ trackingNumber: trackingNumber.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        setOrder((prev) =>
          prev ? { ...prev, trackingNumber: trackingNumber.trim() } : null
        );
        setTrackingNumber("");
        toast.success("Takip numarası eklendi");
      } else {
        const error = await res.json();
        toast.error(error.error || "Takip numarası eklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Failed to add tracking number:", error);
      toast.error("Takip numarası eklenirken hata oluştu");
    }
  };

  const sendEmailToCustomer = async (
    type: "status_update" | "invoice" | "tracking"
  ) => {
    if (!order) return;

    try {
      const res = await fetch(`/api/admin/orders/${orderId}/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type,
          orderId: order.id,
        }),
      });

      if (res.ok) {
        const emailType =
          type === "invoice"
            ? "fatura"
            : type === "tracking"
            ? "takip bilgisi"
            : "durum güncelleme";
        toast.success(
          `${
            emailType.charAt(0).toUpperCase() + emailType.slice(1)
          } e-postası gönderildi`
        );
      } else {
        toast.error("E-posta gönderilirken hata oluştu");
      }
    } catch (error) {
      console.error("Failed to send email:", error);
      toast.error("E-posta gönderilirken hata oluştu");
    }
  };

  const sendInvoiceEmail = async () => {
    await sendEmailToCustomer("invoice");
  };

  const sendTrackingEmail = async () => {
    if (!order?.trackingNumber) {
      toast.error("Takip numarası bulunmuyor");
      return;
    }
    await sendEmailToCustomer("tracking");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Sipariş Bulunamadı
          </h2>
          <p className="text-gray-600 mt-2">
            İstediğiniz sipariş mevcut değil.
          </p>
          <Button asChild className="mt-4">
            <Link href="/admin/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Siparişlere Dön
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Geri
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Sipariş #{order.orderNumber}
            </h1>
            <p className="text-gray-600">
              {formatDate(order.createdAt)} tarihinde oluşturuldu
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            className={statusColors[order.status as keyof typeof statusColors]}
          >
            {statusTexts[order.status as keyof typeof statusTexts]}
          </Badge>
          <Select
            value={order.status}
            onValueChange={updateOrderStatus}
            disabled={updating}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">Beklemede</SelectItem>
              <SelectItem value="PROCESSING">İşleniyor</SelectItem>
              <SelectItem value="SHIPPED">Kargoda</SelectItem>
              <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
              <SelectItem value="CANCELLED">İptal Edildi</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ana İçerik */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sipariş Ürünleri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Sipariş Ürünleri ({order.items.length} ürün)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 border rounded-lg"
                  >
                    <div className="w-16 h-16 relative rounded-lg overflow-hidden bg-gray-100">
                      {item.product.images?.[0] ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Package className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {item.product.title}
                      </h4>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                        <span>SKU: {item.product.sku || "Yok"}</span>
                        <span>Adet: {item.quantity}</span>
                        <span>Birim Fiyat: {formatCurrency(item.price)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                      <Link
                        href={`/admin/products/${item.product.id}/edit`}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Ürünü Düzenle
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Teslimat Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Teslimat Adresi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-medium">{order.address.fullName}</p>
                <p className="text-gray-600">{order.address.address}</p>
                <p className="text-gray-600">
                  {order.address.district}, {order.address.city}
                </p>
                {order.address.zipCode && (
                  <p className="text-gray-600">
                    Posta Kodu: {order.address.zipCode}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600">{order.address.phone}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Yan Panel */}
        <div className="space-y-6">
          {/* Müşteri Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Müşteri Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="font-medium">{order.user.name}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <Mail className="h-4 w-4" />
                    <span>{order.user.email}</span>
                  </div>
                </div>
                <Separator />
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={`/admin/users/${order.user.id}`}>
                    Müşteriyi Görüntüle
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Sipariş Özeti */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Sipariş Özeti
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Ara Toplam:</span>
                  <span>
                    {formatCurrency(
                      order.totalAmount -
                        order.taxAmount -
                        order.shippingFee +
                        order.discountAmount
                    )}
                  </span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>İndirim:</span>
                    <span>-{formatCurrency(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Vergi:</span>
                  <span>{formatCurrency(order.taxAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kargo:</span>
                  <span>
                    {order.shippingFee > 0
                      ? formatCurrency(order.shippingFee)
                      : "Ücretsiz"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Toplam:</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
                {/* Ödeme Durumu */}
                <div className="flex justify-between text-sm pt-2">
                  <span>Ödeme Durumu:</span>
                  <Badge variant={order.isPaid ? "default" : "destructive"}>
                    {order.isPaid ? "Ödendi" : "Ödenmedi"}
                  </Badge>
                </div>
                {order.paymentMethod && (
                  <div className="flex justify-between text-sm">
                    <span>Ödeme Yöntemi:</span>
                    <span className="capitalize">{order.paymentMethod}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Sipariş Tarihleri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Önemli Tarihler
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">Sipariş Tarihi</p>
                  <p className="text-gray-600">{formatDate(order.createdAt)}</p>
                </div>
                <div>
                  <p className="font-medium">Son Güncelleme</p>
                  <p className="text-gray-600">{formatDate(order.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sipariş İşlemleri */}
          <Card>
            <CardHeader>
              <CardTitle>Sipariş İşlemleri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Fatura Gönder */}
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={sendInvoiceEmail}
              >
                <Mail className="h-4 w-4 mr-2" />
                Fatura Gönder
              </Button>

              {/* Takip Numarası Ekleme */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Takip Numarası</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Takip numarası girin"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addTrackingNumber()}
                  />
                  <Button
                    onClick={addTrackingNumber}
                    disabled={!trackingNumber.trim()}
                    size="sm"
                  >
                    <Hash className="h-4 w-4" />
                  </Button>
                </div>
                {order.trackingNumber && (
                  <div className="text-sm text-green-600">
                    Mevcut: {order.trackingNumber}
                  </div>
                )}
              </div>

              {/* Takip Bilgisi Gönder */}
              {order.trackingNumber && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={sendTrackingEmail}
                >
                  <Truck className="h-4 w-4 mr-2" />
                  Takip Bilgisi Gönder
                </Button>
              )}

              {/* Kargo Takip Linki */}
              {order.trackingNumber && (
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <a
                    href={`https://kargotakip.gov.tr/takip?kod=${order.trackingNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Truck className="h-4 w-4 mr-2" />
                    Kargo Sitesinde Takip Et
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
