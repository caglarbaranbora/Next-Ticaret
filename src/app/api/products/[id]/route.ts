import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { apiResponse, apiError } from "@/lib/utils";

const prisma = new PrismaClient();

// Get single product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
      },
    });

    if (!product) {
      return apiError("Ürün bulunamadı", 404);
    }

    if (!product.isActive) {
      return apiError("Ürün aktif değil", 404);
    }

    return apiResponse({ product });
  } catch (error) {
    console.error("Get product error:", error);
    return apiError("Ürün alınamadı", 500);
  }
}
