import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (query.length < 2) {
      return NextResponse.json({
        suggestions: {
          products: [],
          categories: [],
        },
      });
    }

    // Get product suggestions
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { sku: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        images: true,
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
      take: 6,
      orderBy: [
        { salesCount: "desc" },
        { viewCount: "desc" },
        { createdAt: "desc" },
      ],
    });

    // Get category suggestions
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        name: { contains: query, mode: "insensitive" },
        parentId: null, // Sadece ana kategoriler
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      take: 4,
      orderBy: {
        sortOrder: "asc",
      },
    });

    return NextResponse.json({
      suggestions: {
        products: products.map((product) => ({
          id: product.id,
          title: product.title,
          slug: product.slug,
          price: product.price,
          images: product.images,
        })),
        categories: categories.map((category) => ({
          id: category.id,
          name: category.name,
          slug: category.slug,
        })),
      },
    });
  } catch (error) {
    console.error("Autocomplete API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to get suggestions",
        suggestions: {
          products: [],
          categories: [],
        },
      },
      { status: 500 }
    );
  }
}
