import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get statistics
    const [
      totalOrders,
      totalRevenue,
      totalProducts,
      totalUsers,
      recentOrders,
      lowStockProducts,
      topSellingProducts,
    ] = await Promise.all([
      // Total orders count
      prisma.order.count(),

      // Total revenue from paid orders
      prisma.order
        .aggregate({
          where: { isPaid: true },
          _sum: { totalAmount: true },
        })
        .then((result: any) => result._sum.totalAmount || 0),

      // Total products count
      prisma.product.count({ where: { isActive: true } }),

      // Total users count
      prisma.user.count(),

      // Recent orders (last 10)
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          address: {
            select: {
              fullName: true,
              address: true,
              city: true,
              district: true,
            },
          },
          items: {
            select: {
              id: true,
              title: true,
              quantity: true,
              price: true,
            },
          },
        },
      }),

      // Low stock products (stock <= 5)
      prisma.product.findMany({
        where: {
          isActive: true,
          stock: { lte: 5 },
        },
        take: 10,
        orderBy: { stock: "asc" },
        include: {
          category: { select: { name: true } },
          variants: true,
          _count: {
            select: {
              orderItems: true,
            },
          },
        },
      }),

      // Top selling products (by creation date as fallback)
      prisma.product.findMany({
        where: { isActive: true },
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { name: true } },
          variants: true,
          _count: {
            select: {
              orderItems: true,
            },
          },
        },
      }),
    ]);

    const stats = {
      totalOrders,
      totalRevenue,
      totalProducts,
      totalUsers,
      recentOrders: recentOrders.map((order: any) => ({
        ...order,
        items: order.items.map((item: any) => ({
          ...item,
          image: null,
        })),
      })),
      lowStockProducts: lowStockProducts.map((product: any) => ({
        ...product,
        salesCount: product.salesCount || 0,
        viewCount: product.viewCount || 0,
      })),
      topSellingProducts: topSellingProducts.map((product: any) => ({
        ...product,
        salesCount: product.salesCount || 0,
        viewCount: product.viewCount || 0,
      })),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
