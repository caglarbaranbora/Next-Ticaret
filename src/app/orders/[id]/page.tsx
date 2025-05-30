"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Package, MapPin, CreditCard, ArrowLeft, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  shippingFee: number;
  discountAmount: number;
  isPaid: boolean;
  paymentMethod: string;
  createdAt: string;
  notes?: string;
  address: {
    title: string;
    fullName: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    zipCode: string;
  };
  items: Array<{
    id: string;
    productId: string;
    title: string;
    image: string;
    quantity: number;
    price: number;
    sku: string;
  }>;
}

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/orders/${orderId}`);
      if (response.ok) {
        const data = await response.json();
        setOrder(data.order);
      }
    } catch (error) {
      console.error("Failed to fetch order:", error);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId, fetchOrder]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Beklemede";
      case "PROCESSING":
        return "İşleniyor";
      case "SHIPPED":
        return "Kargoda";
      case "DELIVERED":
        return "Teslim Edildi";
      case "CANCELLED":
        return "İptal Edildi";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "PROCESSING":
        return "bg-blue-100 text-blue-800";
      case "SHIPPED":
        return "bg-purple-100 text-purple-800";
      case "DELIVERED":
        return "bg-green-100 text-green-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case "credit-card":
        return "Kredi Kartı";
      case "bank-transfer":
        return "Havale/EFT";
      case "cash-on-delivery":
        return "Kapıda Ödeme";
      default:
        return method;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <Package className="mx-auto h-24 w-24 text-gray-400 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Sipariş Bulunamadı
            </h1>
            <p className="text-gray-600 mb-8">
              Aradığınız sipariş mevcut değil veya erişim yetkiniz bulunmuyor
            </p>
            <Button asChild>
              <Link href="/orders">Siparişlerim</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" asChild>
            <Link href="/orders">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Siparişlerim
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Sipariş #{order.orderNumber}
            </h1>
            <p className="text-gray-600">
              Sipariş Tarihi:{" "}
              {new Date(order.createdAt).toLocaleDateString("tr-TR")}
            </p>
          </div>
          <div className="ml-auto">
            <Badge className={getStatusColor(order.status)}>
              {getStatusText(order.status)}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  Sipariş Detayları
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4">
                      <div className="w-16 h-16 relative bg-gray-100 rounded-lg overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Package className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">
                          {item.title}
                        </h3>
                        {item.sku && (
                          <p className="text-sm text-gray-500">
                            SKU: {item.sku}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          {item.quantity} x {formatCurrency(item.price)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="mr-2 h-5 w-5" />
                  Teslimat Adresi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{order.address.title}</p>
                  <p className="text-gray-600">{order.address.fullName}</p>
                  <p className="text-gray-600">{order.address.phone}</p>
                  <p className="text-gray-600">{order.address.address}</p>
                  <p className="text-gray-600">
                    {order.address.district}/{order.address.city}{" "}
                    {order.address.zipCode}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Ödeme Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Ödeme Yöntemi:</span>
                    <span className="font-medium">
                      {getPaymentMethodText(order.paymentMethod)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Ödeme Durumu:</span>
                    <Badge
                      className={
                        order.isPaid
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }
                    >
                      {order.isPaid ? "Ödendi" : "Ödeme Bekliyor"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Truck className="mr-2 h-5 w-5" />
                  Sipariş Takibi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center text-green-600">
                    <div className="w-4 h-4 rounded-full bg-green-600 mr-3"></div>
                    <span>Sipariş Alındı</span>
                  </div>
                  <div
                    className={`flex items-center ${
                      ["PROCESSING", "SHIPPED", "DELIVERED"].includes(
                        order.status
                      )
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mr-3 ${
                        ["PROCESSING", "SHIPPED", "DELIVERED"].includes(
                          order.status
                        )
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Hazırlanıyor</span>
                  </div>
                  <div
                    className={`flex items-center ${
                      ["SHIPPED", "DELIVERED"].includes(order.status)
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mr-3 ${
                        ["SHIPPED", "DELIVERED"].includes(order.status)
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Kargoya Verildi</span>
                  </div>
                  <div
                    className={`flex items-center ${
                      order.status === "DELIVERED"
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mr-3 ${
                        order.status === "DELIVERED"
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Teslim Edildi</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Sipariş Notları</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Sipariş Özeti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Ara Toplam:</span>
                    <span>
                      {formatCurrency(
                        order.totalAmount -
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
                    <span>Kargo:</span>
                    <span
                      className={
                        order.shippingFee === 0 ? "text-green-600" : ""
                      }
                    >
                      {order.shippingFee === 0
                        ? "Ücretsiz"
                        : formatCurrency(order.shippingFee)}
                    </span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Toplam:</span>
                    <span>{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>

                <Button className="w-full" asChild>
                  <Link href="/products">Alışverişe Devam Et</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
