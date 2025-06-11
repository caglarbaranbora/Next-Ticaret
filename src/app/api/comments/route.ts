import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Ürün yorumlarını getir
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json(
        { error: "Ürün ID'si gerekli" },
        { status: 400 }
      );
    }

    console.log(`GET /api/comments called with productId: ${productId}`);

    // Yorumları veritabanından getir
    const reviews = (await prisma.productReview.findMany({
      where: {
        productId,
        isApproved: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })) as any[];

    console.log(`Found ${reviews.length} reviews for product ${productId}`);

    // Response formatına çevir - fotoğrafları title'dan parse et
    const comments = reviews.map((review: any) => {
      let images: string[] = [];
      try {
        if (review.title) {
          images = JSON.parse(review.title);
        }
      } catch (e) {
        console.log("Failed to parse images from title:", e);
      }

      return {
        id: review.id,
        user: {
          id: review.userId || "anonymous",
          name: review.name,
          email: review.email,
          avatar: null,
        },
        rating: review.rating,
        comment: review.comment,
        title: review.title,
        images: Array.isArray(images) ? images : [], // Parse edilen fotoğraflar
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.createdAt.toISOString(),
        helpfulCount: 0,
        notHelpfulCount: 0,
        isVerifiedPurchase: false,
      };
    });

    console.log("Returning comments:", comments);

    return NextResponse.json({
      success: true,
      comments,
    });
  } catch (error) {
    console.error("Failed to fetch comments:", error);

    // Eğer Prisma bağlantısı yoksa boş array döndür
    if (error instanceof Error && error.message.includes("database")) {
      console.log("Database error, returning empty array");
      return NextResponse.json({
        success: true,
        comments: [],
      });
    }

    return NextResponse.json(
      { error: "Yorumlar yüklenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}

// POST - Yeni yorum ekle
export async function POST(request: NextRequest) {
  try {
    // Önce kullanıcı auth kontrolü
    const user = await verifyToken(request);
    if (!user) {
      return NextResponse.json(
        { error: "Yorum yapmak için giriş yapmalısınız" },
        { status: 401 }
      );
    }

    const { productId, comment, rating, images = [] } = await request.json();

    // Validation
    if (!productId) {
      return NextResponse.json(
        { error: "Ürün ID'si gerekli" },
        { status: 400 }
      );
    }

    if (!comment || !comment.trim()) {
      return NextResponse.json({ error: "Yorum boş olamaz" }, { status: 400 });
    }

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Geçerli bir puan verin (1-5)" },
        { status: 400 }
      );
    }

    // Kullanıcının bu ürün için zaten yorum yapıp yapmadığını kontrol et
    const existingReview = await prisma.productReview.findFirst({
      where: {
        productId,
        userId: user.id,
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "Bu ürün için zaten yorum yapmışsınız" },
        { status: 400 }
      );
    }

    // Kullanıcının bu ürünü satın alıp almadığını kontrol et
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId: user.id,
          status: "DELIVERED",
        },
      },
    });

    // Yorumu veritabanına kaydet
    const newReview = (await prisma.productReview.create({
      data: {
        productId,
        userId: user.id,
        name: user.name,
        email: user.email,
        rating: parseInt(rating),
        comment: comment.trim(),
        title: images.length > 0 ? JSON.stringify(images) : null, // Fotoğrafları title'da sakla
        isApproved: true,
      },
    })) as any;

    console.log("Review created successfully:", newReview.id);

    const responseComment = {
      id: newReview.id,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: null,
      },
      rating: newReview.rating,
      comment: newReview.comment,
      title: newReview.title,
      images: images || [], // Yüklenen fotoğraflar
      createdAt: newReview.createdAt.toISOString(),
      updatedAt: newReview.createdAt.toISOString(),
      helpfulCount: 0,
      notHelpfulCount: 0,
      isVerifiedPurchase: !!hasPurchased,
    };

    return NextResponse.json({
      success: true,
      comment: responseComment,
    });
  } catch (error) {
    console.error("Failed to create comment:", error);

    // Prisma hatalarını handle et
    if (error instanceof Error) {
      if (error.message.includes("Foreign key constraint")) {
        return NextResponse.json({ error: "Ürün bulunamadı" }, { status: 404 });
      }

      if (error.message.includes("database")) {
        return NextResponse.json(
          {
            error:
              "Veritabanı bağlantısı kurulamadı. Lütfen daha sonra tekrar deneyin.",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: "Yorum eklenirken bir hata oluştu" },
      { status: 500 }
    );
  }
}
