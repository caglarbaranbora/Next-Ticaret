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
      // Özel kategori durumları için kontrol
      if (category === "tisort" || category === "t-shirt") {
        // T-shirt araması için hem erkek hem kadın tişörtlerini bul
        const tshirtCategories = await prisma.category.findMany({
          where: {
            OR: [{ slug: "erkek-tisort" }, { slug: "kadin-tisort" }],
            isActive: true,
          },
        });

        if (tshirtCategories.length > 0) {
          where.categoryId = {
            in: tshirtCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "pantolon") {
        // Pantolon araması için hem erkek hem kadın pantolonlarını bul
        const pantolonCategories = await prisma.category.findMany({
          where: {
            OR: [
              { slug: "erkek-pantolon" },
              { slug: "kadin-pantolon" },
              { slug: "erkek-kot-pantolon" },
              { slug: "kadin-kot-pantolon" },
            ],
            isActive: true,
          },
        });

        if (pantolonCategories.length > 0) {
          where.categoryId = {
            in: pantolonCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "ayakkabi") {
        // Ayakkabı araması için hem erkek hem kadın ayakkabılarını bul
        const ayakkabiCategories = await prisma.category.findMany({
          where: {
            OR: [
              { slug: "erkek-ayakkabi" },
              { slug: "kadin-ayakkabi" },
              { slug: "erkek-spor-ayakkabi" },
              { slug: "kadin-spor-ayakkabi" },
              { slug: "erkek-gunluk-ayakkabi" },
              { slug: "kadin-gunluk-ayakkabi" },
              { slug: "erkek-klasik-ayakkabi" },
              { slug: "kadin-topuklu-ayakkabi" },
            ],
            isActive: true,
          },
        });

        if (ayakkabiCategories.length > 0) {
          where.categoryId = {
            in: ayakkabiCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "gomlek") {
        // Gömlek araması için hem erkek hem kadın gömleklerini bul
        const gomlekCategories = await prisma.category.findMany({
          where: {
            OR: [
              { slug: "erkek-gomlek" },
              { slug: "kadin-gomlek" },
              { slug: "kadin-bluz" },
            ],
            isActive: true,
          },
        });

        if (gomlekCategories.length > 0) {
          where.categoryId = {
            in: gomlekCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "elbise") {
        // Elbise araması için kadın elbise kategorilerini bul
        const elbiseCategories = await prisma.category.findMany({
          where: {
            OR: [
              { slug: "kadin-elbise" },
              { slug: "kadin-abiye-elbise" },
              { slug: "kadin-elbise-tulum" },
            ],
            isActive: true,
          },
        });

        if (elbiseCategories.length > 0) {
          where.categoryId = {
            in: elbiseCategories.map((cat) => cat.id),
          };
        }
      } else if (category === "aksesuar") {
        // Aksesuar araması için hem erkek hem kadın aksesuarlarını bul
        const aksesuarCategories = await prisma.category.findMany({
          where: {
            OR: [
              { slug: "erkek-aksesuar" },
              { slug: "kadin-aksesuar" },
              { slug: "erkek-kravat" },
              { slug: "erkek-papyon" },
              { slug: "erkek-kemer" },
              { slug: "erkek-sapka" },
              { slug: "erkek-eldiven" },
              { slug: "erkek-atki" },
              { slug: "kadin-sapka" },
              { slug: "kadin-atki" },
              { slug: "kadin-eldiven" },
              { slug: "kadin-kemer" },
              { slug: "kadin-canta" },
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
      } else {
        // Normal kategori araması
        const categoryData = await prisma.category.findUnique({
          where: { slug: category },
          include: {
            children: {
              include: {
                children: true, // 3 seviye derinlik
              },
            },
          },
        });

        if (categoryData) {
          // Kategori ID'lerini topla
          const categoryIds = [categoryData.id];

          // Alt kategorileri ekle
          categoryData.children.forEach((child) => {
            categoryIds.push(child.id);
            // Alt kategorilerin çocuklarını da ekle
            if (child.children) {
              child.children.forEach((grandChild) => {
                categoryIds.push(grandChild.id);
              });
            }
          });

          where.categoryId = {
            in: categoryIds,
          };
        } else {
          // Kategori bulunamadıysa boş sonuç döndür
          where.categoryId = "non-existent";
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
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Failed to search products" },
      { status: 500 }
    );
  }
}
