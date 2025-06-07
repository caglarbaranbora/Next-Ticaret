import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Ana kategorileri ve alt kategorilerini getir
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        parentId: null // Ana kategoriler
      },
      include: {
        children: {
          where: {
            isActive: true
          },
          include: {
            children: {
              where: {
                isActive: true
              },
              orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
            }
          },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
        }
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Categories hierarchy error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
} 