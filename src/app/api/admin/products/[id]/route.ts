import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { deleteImagesFromS3 } from "@/lib/s3-utils";

const prisma = new PrismaClient();

// Get single product (Admin)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        variants: {
          where: {
            isActive: true,
          },
          orderBy: {
            sortOrder: 'asc',
          },
        },
        variantCombinations: {
          where: {
            isActive: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Get product error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

// Update product (Admin)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    // Generate slug if not provided
    let slug = data.slug;
    if (!slug && data.title) {
      slug = data.title
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
    }

    // Check if slug exists (excluding current product)
    if (slug) {
      const existingProduct = await prisma.product.findFirst({
        where: {
          slug,
          id: { not: id },
        },
      });

      if (existingProduct) {
        return NextResponse.json(
          { error: "Bu URL slug zaten kullanılıyor" },
          { status: 400 }
        );
      }
    }

    // Update product with variants in a transaction
    const product = await prisma.$transaction(async (tx) => {
      // Update the main product
      const updatedProduct = await tx.product.update({
        where: { id },
        data: {
          title: data.title,
          slug,
          description: data.description,
          price: data.price,
          comparePrice: data.comparePrice,
          stock: data.stock,
          sku: data.sku,
          categoryId: data.categoryId,
          images: data.images || [],
          tags: data.tags || [],
          isActive: data.isActive,
          isFeatured: data.isFeatured,
        },
      });

      // Update variants if provided
      if (data.variants && Array.isArray(data.variants)) {
        // Delete existing variants
        await tx.productVariant.deleteMany({
          where: { productId: id },
        });

        // Create new variants
        for (const variant of data.variants) {
          if (variant.values && Array.isArray(variant.values)) {
            for (const value of variant.values) {
              await tx.productVariant.create({
                data: {
                  productId: id,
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

      // Update variant combinations if provided
      if (data.variantCombinations && Array.isArray(data.variantCombinations)) {
        // Delete existing combinations
        await tx.productVariantCombination.deleteMany({
          where: { productId: id },
        });

        // Create new combinations
        for (const combination of data.variantCombinations) {
          await tx.productVariantCombination.create({
            data: {
              productId: id,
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
        where: { id },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          variants: true,
          variantCombinations: true,
        },
      });
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

// Delete product (Admin)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin token
    const user = await verifyToken(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if product exists and get its data including images
    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        images: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check if product has orders
    const hasOrders = await prisma.orderItem.findFirst({
      where: { productId: id },
    });

    if (hasOrders) {
      return NextResponse.json(
        {
          error:
            "Bu ürünün siparişleri olduğu için silinemez. Ürünü pasif yapabilirsiniz.",
          code: "HAS_ORDERS",
        },
        { status: 400 }
      );
    }

    // Delete images from S3 before deleting the product
    let imageDeleteResult = { success: 0, failed: 0 };
    if (
      product.images &&
      Array.isArray(product.images) &&
      product.images.length > 0
    ) {
      console.log(
        `Deleting ${product.images.length} images for product: ${product.title}`
      );
      imageDeleteResult = await deleteImagesFromS3(product.images as string[]);

      if (imageDeleteResult.failed > 0) {
        console.warn(
          `Failed to delete ${imageDeleteResult.failed} images from S3 for product ${product.title}`
        );
      }

      if (imageDeleteResult.success > 0) {
        console.log(
          `Successfully deleted ${imageDeleteResult.success} images from S3 for product ${product.title}`
        );
      }
    }

    // Delete product and related data
    await prisma.$transaction(async (tx) => {
      // Delete cart items
      await tx.cartItem.deleteMany({
        where: { productId: id },
      });

      // Delete product variants (if any)
      await tx.productVariant.deleteMany({
        where: { productId: id },
      });

      // Delete product
      await tx.product.delete({
        where: { id },
      });
    });

    return NextResponse.json({
      message: "Product deleted successfully",
      imagesDeletion: {
        totalImages: product.images?.length || 0,
        deletedFromS3: imageDeleteResult.success,
        failedToDelete: imageDeleteResult.failed,
      },
    });
  } catch (error) {
    console.error("Delete product error:", error);

    // Handle specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes("foreign key constraint")) {
        return NextResponse.json(
          {
            error:
              "Bu ürün başka kayıtlar tarafından kullanıldığı için silinemez",
            code: "FOREIGN_KEY_CONSTRAINT",
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        error: "Ürün silinirken hata oluştu",
        code: "DELETE_ERROR",
        message:
          process.env.NODE_ENV === "development"
            ? (error as Error).message
            : undefined,
      },
      { status: 500 }
    );
  }
}
