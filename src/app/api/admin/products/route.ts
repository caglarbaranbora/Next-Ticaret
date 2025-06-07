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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    // Build where condition
    const where: any = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { sku: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    // Build orderBy condition
    const orderBy: any = {};
    if (sortBy === "title" || sortBy === "price" || sortBy === "createdAt") {
      orderBy[sortBy] = sortOrder;
    } else {
      orderBy.createdAt = "desc";
    }

    // Get products with pagination
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: {
            select: { name: true },
          },
          variants: true,
          _count: {
            select: {
              orderItems: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return NextResponse.json({
      products: products.map((product) => ({
        ...product,
        salesCount: 0, // Will be calculated from order items
        viewCount: 0, // Will be added later
      })),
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
    console.error("Products API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    // Comprehensive validation
    const errors: string[] = [];

    // Required fields validation
    if (!data.title || !data.title.trim()) {
      errors.push("Ürün adı zorunludur");
    }

    if (!data.categoryId) {
      errors.push("Kategori seçimi zorunludur");
    }

    if (!data.price || isNaN(data.price) || data.price <= 0) {
      errors.push("Geçerli bir fiyat giriniz");
    }

    if (
      data.stock === undefined ||
      data.stock === null ||
      isNaN(data.stock) ||
      data.stock < 0
    ) {
      errors.push("Geçerli bir stok adedi giriniz");
    }

    if (
      !data.images ||
      !Array.isArray(data.images) ||
      data.images.length === 0
    ) {
      errors.push("En az bir ürün görseli zorunludur");
    }

    if (!data.tags || !Array.isArray(data.tags) || data.tags.length === 0) {
      errors.push("En az bir etiket seçmelisiniz");
    }

    // Compare price validation (optional but if provided must be valid)
    if (data.comparePrice !== null && data.comparePrice !== undefined) {
      if (isNaN(data.comparePrice) || data.comparePrice < 0) {
        errors.push("Karşılaştırma fiyatı geçersiz");
      }
      if (data.comparePrice <= data.price) {
        errors.push("Karşılaştırma fiyatı, satış fiyatından yüksek olmalı");
      }
    }

    // SKU validation (optional but if provided must be unique)
    if (data.sku && data.sku.trim()) {
      const existingSku = await prisma.product.findUnique({
        where: { sku: data.sku.trim() },
      });
      if (existingSku) {
        return NextResponse.json(
          {
            error: "Bu SKU kodu zaten kullanılıyor",
            code: "DUPLICATE_SKU",
          },
          { status: 400 }
        );
      }
    }

    // Slug validation and uniqueness
    if (!data.slug || !data.slug.trim()) {
      errors.push("URL slug zorunludur");
    } else {
      const existingSlug = await prisma.product.findUnique({
        where: { slug: data.slug.trim() },
      });
      if (existingSlug) {
        return NextResponse.json(
          {
            error: "Bu URL slug zaten kullanılıyor",
            code: "DUPLICATE_SLUG",
          },
          { status: 400 }
        );
      }
    }

    // Return validation errors if any
    if (errors.length > 0) {
      return NextResponse.json(
        {
          error: "Form verilerinde hatalar var",
          code: "VALIDATION_ERROR",
          message: errors.join(", "),
          details: errors,
        },
        { status: 400 }
      );
    }

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        {
          error: "Seçilen kategori bulunamadı",
          code: "CATEGORY_NOT_FOUND",
        },
        { status: 400 }
      );
    }

    // Validate tags
    const validTags = ["NEW", "SALE", "FEATURED", "LIMITED", "BESTSELLER"];
    const invalidTags = data.tags.filter(
      (tag: string) => !validTags.includes(tag)
    );
    if (invalidTags.length > 0) {
      return NextResponse.json(
        {
          error: `Geçersiz etiketler: ${invalidTags.join(", ")}`,
          code: "INVALID_TAGS",
        },
        { status: 400 }
      );
    }

    // Create product with variants in a transaction
    const product = await prisma.$transaction(async (tx) => {
      // Create the main product
      const newProduct = await tx.product.create({
        data: {
          title: data.title.trim(),
          slug: data.slug.trim(),
          description: data.description?.trim() || "",
          price: parseFloat(data.price),
          comparePrice: data.comparePrice ? parseFloat(data.comparePrice) : null,
          stock: parseInt(data.stock),
          sku: data.sku?.trim() || null,
          images: data.images,
          tags: data.tags,
          isActive: data.isActive ?? true,
          isFeatured: data.isFeatured ?? false,
          categoryId: data.categoryId,
        },
      });

      // Create variants if provided
      if (data.variants && Array.isArray(data.variants) && data.variants.length > 0) {
        for (const variant of data.variants) {
          if (variant.values && Array.isArray(variant.values)) {
            for (const value of variant.values) {
              await tx.productVariant.create({
                data: {
                  productId: newProduct.id,
                  name: variant.name,
                  value: value,
                  isActive: true,
                  sortOrder: 0,
                  stock: 0,
                },
              });
            }
          }
        }
      }

      // Create variant combinations if provided
      if (data.variantCombinations && Array.isArray(data.variantCombinations) && data.variantCombinations.length > 0) {
        for (const combination of data.variantCombinations) {
          await tx.productVariantCombination.create({
            data: {
              productId: newProduct.id,
              variantValues: combination.variantValues,
              stock: combination.stock || 0,
              price: combination.price ? parseFloat(combination.price.toString()) : null,
              comparePrice: combination.comparePrice ? parseFloat(combination.comparePrice.toString()) : null,
              cost: combination.cost ? parseFloat(combination.cost.toString()) : null,
              sku: combination.sku || null,
              image: combination.image || null,
              isActive: combination.isActive ?? true,
            },
          });
        }
      }

      // Return the product with all relations
      return await tx.product.findUnique({
        where: { id: newProduct.id },
        include: {
          category: true,
          variants: true,
          variantCombinations: true,
        },
      });
    });

    return NextResponse.json(
      {
        success: true,
        product,
        message: "Ürün başarıyla oluşturuldu",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create product error:", error);

    // Prisma specific errors
    if (error instanceof Error) {
      if (error.message.includes("Unique constraint")) {
        if (error.message.includes("sku")) {
          return NextResponse.json(
            {
              error: "Bu SKU kodu zaten kullanılıyor",
              code: "DUPLICATE_SKU",
            },
            { status: 400 }
          );
        }
        if (error.message.includes("slug")) {
          return NextResponse.json(
            {
              error: "Bu URL slug zaten kullanılıyor",
              code: "DUPLICATE_SLUG",
            },
            { status: 400 }
          );
        }
      }
    }

    return NextResponse.json(
      {
        error: "Ürün oluşturulurken beklenmeyen bir hata oluştu",
        code: "SERVER_ERROR",
        message:
          process.env.NODE_ENV === "development"
            ? (error as Error).message
            : undefined,
      },
      { status: 500 }
    );
  }
}
