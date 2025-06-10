"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  CreditCard,
  Shield,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface UserAddress {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  zipCode?: string;
  isDefault: boolean;
}

interface UserOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  itemCount: number;
}

interface UserDetails {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  addresses: UserAddress[];
  orders: UserOrder[];
  totalSpent: number;
  orderCount: number;
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-purple-100 text-purple-800",
  SHIPPED: "bg-orange-100 text-orange-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const statusTexts = {
  PENDING: "Beklemede",
  CONFIRMED: "Onaylandı",
  PREPARING: "Hazırlanıyor",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
};

export default function UserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params?.id as string;

  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchUser();
    }
  }, [userId]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/users/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        toast.error("Kullanıcı bulunamadı");
        router.push("/admin/users");
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      toast.error("Kullanıcı yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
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

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Kullanıcı Bulunamadı
          </h2>
          <p className="text-gray-600 mt-2">
            İstediğiniz kullanıcı mevcut değil.
          </p>
          <Button asChild className="mt-4">
            <Link href="/admin/users">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kullanıcılara Dön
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
            <Link href="/admin/users">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Geri
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
            <p className="text-gray-600">
              {formatDate(user.createdAt)} tarihinde katıldı
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant={user.role === "ADMIN" ? "default" : "secondary"}
            className={user.role === "ADMIN" ? "bg-blue-100 text-blue-800" : ""}
          >
            {user.role === "ADMIN" ? "Yönetici" : "Kullanıcı"}
          </Badge>
          <Badge
            variant={user.isVerified ? "default" : "destructive"}
            className={user.isVerified ? "bg-green-100 text-green-800" : ""}
          >
            {user.isVerified ? "Doğrulanmış" : "Doğrulanmamış"}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ana İçerik */}
        <div className="lg:col-span-2 space-y-6">
          {/* Son Siparişler */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Son Siparişler ({user.orders.length} sipariş)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user.orders.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="text-gray-500 mt-2">Henüz sipariş yok</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {user.orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-medium text-blue-600 hover:text-blue-800"
                          >
                            #{order.orderNumber}
                          </Link>
                          <Badge
                            className={
                              statusColors[
                                order.status as keyof typeof statusColors
                              ]
                            }
                          >
                            {
                              statusTexts[
                                order.status as keyof typeof statusTexts
                              ]
                            }
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                          <span>{order.itemCount} ürün</span>
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                  ))}

                  {user.orders.length > 5 && (
                    <div className="text-center pt-4">
                      <Link
                        href={`/admin/orders?userId=${user.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Tüm siparişleri görüntüle ({user.orders.length})
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Adresler */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Kayıtlı Adresler ({user.addresses.length} adres)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user.addresses.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="text-gray-500 mt-2">Kayıtlı adres yok</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {user.addresses.map((address) => (
                    <div key={address.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium text-gray-900">
                              {address.fullName}
                            </h4>
                            {address.isDefault && (
                              <Badge variant="outline" className="text-xs">
                                Varsayılan
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mb-1">
                            {address.address}
                          </p>
                          <p className="text-gray-600 text-sm">
                            {address.district}, {address.city}
                            {address.zipCode && ` - ${address.zipCode}`}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600 text-sm">
                              {address.phone}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Yan Panel */}
        <div className="space-y-6">
          {/* Kullanıcı Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Kullanıcı Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    Ad Soyad
                  </Label>
                  <p className="font-medium">{user.name}</p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    E-posta
                  </Label>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    Yetki
                  </Label>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-gray-400" />
                    <span>
                      {user.role === "ADMIN" ? "Yönetici" : "Kullanıcı"}
                    </span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    Doğrulama Durumu
                  </Label>
                  <Badge
                    variant={user.isVerified ? "default" : "destructive"}
                    className={
                      user.isVerified ? "bg-green-100 text-green-800" : ""
                    }
                  >
                    {user.isVerified ? "Doğrulanmış" : "Doğrulanmamış"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* İstatistikler */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Sipariş İstatistikleri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Toplam Sipariş:</span>
                  <span className="font-semibold">{user.orderCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Toplam Harcama:</span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(user.totalSpent)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ortalama Sipariş:</span>
                  <span className="font-semibold">
                    {user.orderCount > 0
                      ? formatCurrency(user.totalSpent / user.orderCount)
                      : formatCurrency(0)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Önemli Tarihler */}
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
                  <p className="font-medium">Kayıt Tarihi</p>
                  <p className="text-gray-600">{formatDate(user.createdAt)}</p>
                </div>
                <div>
                  <p className="font-medium">Son Güncelleme</p>
                  <p className="text-gray-600">{formatDate(user.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
