import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const category = searchParams.get("category");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const inStock = searchParams.get("inStock") === "true";
    const tags = searchParams.get("tags")?.split(",").filter(Boolean) || [];
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    // Build where clause
    const where: any = {
      isActive: true,
    };

    // Text search
    if (query) {
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { sku: { contains: query, mode: "insensitive" } },
      ];
    }

    // Category filter - ayrıca alt kategorileri de dahil et
    if (category) {
      // Kategoriyi ve alt kategorilerini bul
      const categoryData = await prisma.category.findUnique({
        where: { slug: category },
        include: {
          children: {
            include: {
              children: true // 3 seviye derinlik
            }
          }
        }
      });

      if (categoryData) {
        // Kategori ID'lerini topla
        const categoryIds = [categoryData.id];
        
        // Alt kategorileri ekle
        categoryData.children.forEach(child => {
          categoryIds.push(child.id);
          // Alt kategorilerin çocuklarını da ekle
          if (child.children) {
            child.children.forEach(grandChild => {
              categoryIds.push(grandChild.id);
            });
          }
        });

        where.categoryId = {
          in: categoryIds
        };
      } else {
        // Kategori bulunamadıysa boş sonuç döndür
        where.categoryId = "non-existent";
      }
    }

    // Price range filter
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    // Stock filter
    if (inStock) {
      where.stock = { gt: 0 };
    }

    // Tags filter
    if (tags.length > 0) {
      where.tags = {
        hasSome: tags,
      };
    }

    // Build orderBy clause
    let orderBy: any = {};
    switch (sortBy) {
      case "price":
        orderBy.price = sortOrder;
        break;
      case "name":
        orderBy.title = sortOrder;
        break;
      case "newest":
        orderBy.createdAt = "desc";
        break;
      case "popular":
        orderBy.viewCount = "desc";
        break;
      case "bestseller":
        orderBy.salesCount = "desc";
        break;
      default:
        orderBy.createdAt = sortOrder;
    }

    // Get total count for pagination
    const totalCount = await prisma.product.count({ where });

    // Get products
    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      products,
      pagination: {
        current: page,
        total: totalPages,
        hasNext: hasNextPage,
        hasPrev: hasPrevPage,
        count: totalCount,
      },
      filters: {
        query,
        category,
        minPrice,
        maxPrice,
        inStock,
        tags,
        sortBy,
        sortOrder,
      },
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Failed to search products" },
      { status: 500 }
    );
  }
}
