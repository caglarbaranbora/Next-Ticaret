import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Get all categories with product counts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeChildren = searchParams.get("includeChildren") === "true";
    const parentOnly = searchParams.get("parentOnly") === "true";

    const categories = await prisma.category.findMany({
      where: parentOnly ? { parentId: null } : {},
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        children: includeChildren
          ? {
              select: {
                id: true,
                name: true,
                slug: true,
                _count: {
                  select: {
                    products: {
                      where: {
                        isActive: true,
                      },
                    },
                  },
                },
              },
            }
          : false,
        _count: {
          select: {
            products: {
              where: {
                isActive: true,
              },
            },
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    const categoriesWithCount = categories.map((category: any) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      sortOrder: category.sortOrder,
      productCount: category._count.products,
      parent: category.parent,
      children: category.children?.map((child: any) => ({
        ...child,
        productCount: child._count.products,
      })),
    }));

    return NextResponse.json({
      categories: categoriesWithCount,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
