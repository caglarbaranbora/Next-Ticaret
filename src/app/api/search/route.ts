import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const category = searchParams.get("category");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const inStock = searchParams.get("inStock") === "true";
    const tags = searchParams.get("tags")?.split(",").filter(Boolean) || [];
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    if (!query || query.length < 2) {
      return NextResponse.json({ products: [] });
    }

    let where: any = {
      isActive: true,
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
      ],
    };

    // Kategori bazlı filtreleme - güncellenmiş kategori yapısı
    if (category) {
      if (category === "tisort") {
        // Tişört araması için kıyafet kategorilerini bul
        const tisortCategories = await prisma.category.findMany({
          where: {
            OR: [{ slug: "erkek-kiyafet" }, { slug: "kadin-ust-giyim" }],
            isActive: true,
          },
        });

        if (tisortCategories.length > 0) {
          where.categoryId = {
            in: tisortCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "pantolon") {
        // Pantolon araması için kıyafet kategorilerini bul
        const pantolonCategories = await prisma.category.findMany({
          where: {
            OR: [{ slug: "erkek-kiyafet" }, { slug: "kadin-alt-giyim" }],
            isActive: true,
          },
        });

        if (pantolonCategories.length > 0) {
          where.categoryId = {
            in: pantolonCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "ayakkabi") {
        // Ayakkabı araması için ayakkabı kategorilerini bul
        const ayakkabiCategories = await prisma.category.findMany({
          where: {
            OR: [{ slug: "erkek-ayakkabi" }, { slug: "kadin-ayakkabi" }],
            isActive: true,
          },
        });

        if (ayakkabiCategories.length > 0) {
          where.categoryId = {
            in: ayakkabiCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "gomlek") {
        // Gömlek araması için kıyafet kategorilerini bul
        const gomlekCategories = await prisma.category.findMany({
          where: {
            OR: [{ slug: "erkek-kiyafet" }, { slug: "kadin-ust-giyim" }],
            isActive: true,
          },
        });

        if (gomlekCategories.length > 0) {
          where.categoryId = {
            in: gomlekCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "elbise") {
        // Elbise araması için kadın kıyafet kategorisini bul
        const elbiseCategories = await prisma.category.findMany({
          where: {
            OR: [{ slug: "kadin-elbise-tulum" }, { slug: "kadin-ust-giyim" }],
            isActive: true,
          },
        });

        if (elbiseCategories.length > 0) {
          where.categoryId = {
            in: elbiseCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "aksesuar") {
        // Aksesuar araması için aksesuar kategorilerini bul
        const aksesuarCategories = await prisma.category.findMany({
          where: {
            OR: [
              { slug: "erkek-aksesuar" },
              { slug: "kadin-aksesuar" },
              { slug: "erkek-taki" },
              { slug: "kadin-taki" },
            ],
            isActive: true,
          },
        });

        if (aksesuarCategories.length > 0) {
          where.categoryId = {
            in: aksesuarCategories.map((cat) => cat.id),
          };
        }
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
    console.error("Search API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
