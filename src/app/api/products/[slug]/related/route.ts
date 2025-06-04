import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Önce ürünü bul
    const product = await prisma.product.findUnique({
      where: { slug },
      select: {
        id: true,
        categoryId: true,
        tags: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Benzer ürünleri bulma stratejisi:
    // 1. Aynı kategorideki ürünler (öncelik 1)
    // 2. Aynı tag'lere sahip ürünler (öncelik 2)
    // 3. Öne çıkan ürünler (öncelik 3)

    // Önce aynı kategorideki ürünleri bul
    const sameCategoryProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id }, // Mevcut ürünü hariç tut
        isActive: true,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        comparePrice: true,
        images: true,
        tags: true,
        isFeatured: true,
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        salesCount: true,
        viewCount: true,
      },
      take: 8,
      orderBy: [
        { isFeatured: "desc" },
        { salesCount: "desc" },
        { viewCount: "desc" },
      ],
    });

    // Eğer aynı kategoride yeterli ürün yoksa, tag'lere göre benzer ürünler bul
    let relatedProducts = sameCategoryProducts;

    if (relatedProducts.length < 4 && product.tags.length > 0) {
      // Mevcut ürünün tag'lerinden en az birini paylaşan diğer ürünler
      const similarTagProducts = await prisma.product.findMany({
        where: {
          AND: [
            { id: { not: product.id } },
            { isActive: true },
            { categoryId: { not: product.categoryId } }, // Farklı kategorilerden
            {
              tags: {
                hasSome: product.tags,
              },
            },
          ],
        },
        select: {
          id: true,
          title: true,
          slug: true,
          price: true,
          comparePrice: true,
          images: true,
          tags: true,
          isFeatured: true,
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
          salesCount: true,
          viewCount: true,
        },
        take: 8 - relatedProducts.length,
        orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }],
      });

      relatedProducts = [...relatedProducts, ...similarTagProducts];
    }

    // Hâlâ yeterli ürün yoksa, öne çıkan ürünlerden ekle
    if (relatedProducts.length < 4) {
      const existingIds = relatedProducts.map((p) => p.id);

      const featuredProducts = await prisma.product.findMany({
        where: {
          id: {
            notIn: [product.id, ...existingIds], // Mevcut ürün ve zaten eklenen ürünleri hariç tut
          },
          isActive: true,
          isFeatured: true,
        },
        select: {
          id: true,
          title: true,
          slug: true,
          price: true,
          comparePrice: true,
          images: true,
          tags: true,
          isFeatured: true,
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
          salesCount: true,
          viewCount: true,
        },
        take: 8 - relatedProducts.length,
        orderBy: [{ salesCount: "desc" }, { viewCount: "desc" }],
      });

      relatedProducts = [...relatedProducts, ...featuredProducts];
    }

    // Sonuçları maksimum 6 ürünle sınırla
    const finalProducts = relatedProducts.slice(0, 6);

    return NextResponse.json({
      products: finalProducts,
      total: finalProducts.length,
    });
  } catch (error) {
    console.error("Related products API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch related products" },
      { status: 500 }
    );
  }
}
