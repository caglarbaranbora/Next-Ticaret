"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  Calendar,
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
    images: string[];
    slug: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  total: number;
  createdAt: string;
  updatedAt: string;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
}

const statusConfig = {
  PENDING: {
    label: "PENDING",
    color: "bg-yellow-50 text-yellow-800 border-yellow-200",
    icon: Clock,
  },
  PROCESSING: {
    label: "PROCESSING",
    color: "bg-blue-50 text-blue-800 border-blue-200",
    icon: Package,
  },
  SHIPPED: {
    label: "SHIPPED",
    color: "bg-purple-50 text-purple-800 border-purple-200",
    icon: Truck,
  },
  DELIVERED: {
    label: "DELIVERED",
    color: "bg-green-50 text-green-800 border-green-200",
    icon: CheckCircle,
  },
  CANCELLED: {
    label: "CANCELLED",
    color: "bg-red-50 text-red-800 border-red-200",
    icon: XCircle,
  },
};

export default function ProfileOrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/user/orders");
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders);
      } else {
        toast.error("Failed to fetch orders");
      }
    } catch (error) {
      console.error("Fetch orders error:", error);
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === "all") return true;
    return order.status.toLowerCase() === filter.toLowerCase();
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
            MY ORDERS
          </h1>
          <p className="text-gray-600 text-sm tracking-wide">
            Track and manage your order history
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: "ALL ORDERS" },
              { key: "pending", label: "PENDING" },
              { key: "processing", label: "PROCESSING" },
              { key: "shipped", label: "SHIPPED" },
              { key: "delivered", label: "DELIVERED" },
              { key: "cancelled", label: "CANCELLED" },
            ].map((filterOption) => (
              <Button
                key={filterOption.key}
                variant={filter === filterOption.key ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(filterOption.key)}
                className={`tracking-[0.05em] uppercase text-xs ${
                  filter === filterOption.key
                    ? "bg-black text-white hover:bg-gray-800"
                    : "border-gray-200 text-black hover:bg-gray-50"
                }`}
              >
                <Filter className="mr-2 h-3 w-3" />
                {filterOption.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-black mb-2 tracking-[0.05em] uppercase">
              NO ORDERS FOUND
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === "all"
                ? "You haven't placed any orders yet."
                : `No ${filter} orders found.`}
            </p>
            <Link href="/products">
              <Button className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase">
                START SHOPPING
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const statusInfo = statusConfig[order.status];
              const StatusIcon = statusInfo.icon;

              return (
                <Card
                  key={order.id}
                  className="border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardHeader className="border-b border-gray-100">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                      <div>
                        <CardTitle className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                          ORDER #{order.orderNumber}
                        </CardTitle>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Calendar className="mr-1 h-4 w-4" />
                            {formatDate(order.createdAt)}
                          </div>
                          <div className="flex items-center">
                            <CreditCard className="mr-1 h-4 w-4" />
                            {formatPrice(order.total)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge
                          className={`${statusInfo.color} text-xs tracking-[0.05em] uppercase`}
                        >
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {statusInfo.label}
                        </Badge>
                        <Link href={`/orders/${order.id}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            VIEW DETAILS
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {/* Shipping Address */}
                      <div>
                        <h4 className="text-sm font-medium text-black mb-2 tracking-[0.05em] uppercase">
                          SHIPPING ADDRESS
                        </h4>
                        <p className="text-sm text-gray-600">
                          {order.shippingAddress.fullName}
                          <br />
                          {order.shippingAddress.address}
                          <br />
                          {order.shippingAddress.city},{" "}
                          {order.shippingAddress.postalCode}
                          <br />
                          {order.shippingAddress.country}
                        </p>
                      </div>

                      {/* Order Items */}
                      <div>
                        <h4 className="text-sm font-medium text-black mb-3 tracking-[0.05em] uppercase">
                          ITEMS ({order.items.length})
                        </h4>
                        <div className="space-y-3">
                          {order.items.slice(0, 3).map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center space-x-4"
                            >
                              <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
                                {item.product.images[0] && (
                                  <img
                                    src={item.product.images[0]}
                                    alt={item.product.name}
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-black truncate">
                                  {item.product.name}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Quantity: {item.quantity} ×{" "}
                                  {formatPrice(item.price)}
                                </p>
                              </div>
                              <div className="text-sm font-medium text-black">
                                {formatPrice(item.quantity * item.price)}
                              </div>
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <p className="text-sm text-gray-600 text-center py-2">
                              +{order.items.length - 3} more items
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
