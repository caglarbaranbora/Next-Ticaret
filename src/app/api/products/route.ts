import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Get all active products (Public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const categories = searchParams.get("categories") || "";
    const subCategories = searchParams.get("subCategories") || "";
    const gender = searchParams.get("gender") || "";
    const featured = searchParams.get("featured") === "true";
    const random = searchParams.get("random") === "true";
    const sort = searchParams.get("sort") || "featured";
    const minPrice = parseFloat(searchParams.get("minPrice") || "0");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "999999");
    const ratings = searchParams.get("ratings") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    // New filter parameters
    const filterCategory = searchParams.get("filterCategory") || "";
    const colors = searchParams.get("colors") || "";
    const sizes = searchParams.get("sizes") || "";
    const line = searchParams.get("line") || "";
    const tags = searchParams.get("tags") || "";

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      isActive: true,
      price: {
        gte: minPrice,
        lte: maxPrice,
      },
    };

    // Search filter
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" as const } },
        { description: { contains: search, mode: "insensitive" as const } },
      ];
    }

    // Category filters
    if (category) {
      where.category = {
        slug: category,
      };
    } else if (categories) {
      const categoryList = categories.split(",");
      where.category = {
        slug: {
          in: categoryList,
        },
      };
    }

    // Sub-category filters
    if (subCategories) {
      const subCategoryList = subCategories.split(",");
      where.category = {
        ...where.category,
        OR: [
          { slug: { in: subCategoryList } },
          { parent: { slug: { in: subCategoryList } } },
        ],
      };
    }

    // Gender filter
    if (gender) {
      if (gender === "women") {
        where.OR = [
          ...(where.OR || []),
          {
            category: {
              name: { contains: "Kadın", mode: "insensitive" as const },
            },
          },
          {
            category: {
              slug: { contains: "kadin", mode: "insensitive" as const },
            },
          },
          {
            category: {
              name: { contains: "Women", mode: "insensitive" as const },
            },
          },
          {
            category: {
              slug: { contains: "women", mode: "insensitive" as const },
            },
          },
        ];
      } else if (gender === "men") {
        where.OR = [
          ...(where.OR || []),
          {
            category: {
              name: { contains: "Erkek", mode: "insensitive" as const },
            },
          },
          {
            category: {
              slug: { contains: "erkek", mode: "insensitive" as const },
            },
          },
          {
            category: {
              name: { contains: "Men", mode: "insensitive" as const },
            },
          },
          {
            category: {
              slug: { contains: "men", mode: "insensitive" as const },
            },
          },
        ];
      }
    }

    // Featured filter
    if (featured) {
      where.isFeatured = true;
    }

    // Additional category filter
    if (filterCategory) {
      where.category = {
        ...where.category,
        slug: filterCategory,
      };
    }

    // Colors filter (from variants)
    if (colors) {
      const colorList = colors.split(",").map((c) => c.trim());
      where.variants = {
        some: {
          name: "renk",
          value: { in: colorList },
          isActive: true,
        },
      };
    }

    // Sizes filter (from variants)
    if (sizes) {
      const sizeList = sizes.split(",").map((s) => s.trim());
      where.variants = {
        some: {
          name: "beden",
          value: { in: sizeList },
          isActive: true,
        },
      };
    }

    // Line filter (from tags)
    if (line) {
      where.tags = {
        has: line,
      };
    }

    // Tags filter (for sale, featured, etc.)
    if (tags) {
      const tagList = tags.split(",").map((t) => t.trim());
      where.tags = {
        hasSome: tagList,
      };
    }

    // Build order by clause
    let orderBy: any = {};
    switch (sort) {
      case "price_asc":
        orderBy = { price: "asc" };
        break;
      case "price_desc":
        orderBy = { price: "desc" };
        break;
      case "name_asc":
        orderBy = { title: "asc" };
        break;
      case "name_desc":
        orderBy = { title: "desc" };
        break;
      case "newest":
        orderBy = { createdAt: "desc" };
        break;
      case "bestseller":
        orderBy = { salesCount: "desc" };
        break;
      case "featured":
      default:
        orderBy = [
          { isFeatured: "desc" },
          { salesCount: "desc" },
          { createdAt: "desc" },
        ];
        break;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              parent: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
          reviews: {
            where: {
              isApproved: true,
            },
            select: {
              rating: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    // Calculate rating information and filter by rating if needed
    let productsWithRatings = products.map((product: any) => {
      const reviews = product.reviews || [];
      const reviewCount = reviews.length;
      const averageRating =
        reviewCount > 0
          ? reviews.reduce(
              (sum: number, review: any) => sum + review.rating,
              0
            ) / reviewCount
          : 0;

      return {
        ...product,
        reviewCount,
        averageRating: Math.round(averageRating * 10) / 10,
        reviews: undefined,
      };
    });

    // Rating filter
    if (ratings) {
      const ratingList = ratings.split(",").map(Number);
      productsWithRatings = productsWithRatings.filter((product: any) => {
        return ratingList.some(
          (rating) => Math.round(product.averageRating) >= rating
        );
      });
    }

    // Random shuffle if requested
    if (random) {
      productsWithRatings = productsWithRatings.sort(() => Math.random() - 0.5);
    }

    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return NextResponse.json({
      products: productsWithRatings,
      total: productsWithRatings.length,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
