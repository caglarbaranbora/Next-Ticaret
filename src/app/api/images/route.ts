import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { NextRequest } from "next/server";

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const prefix = searchParams.get("prefix") || "products/";
    const maxKeys = parseInt(searchParams.get("maxKeys") || "50");

    // AWS S3 Environment variables kontrolü
    if (
      !process.env.AWS_REGION ||
      !process.env.AWS_ACCESS_KEY_ID ||
      !process.env.AWS_SECRET_ACCESS_KEY ||
      !process.env.AWS_BUCKET_NAME
    ) {
      console.error("AWS credentials eksik");
      return Response.json(
        { error: "Sunucu yapılandırma hatası" },
        { status: 500 }
      );
    }

    const command = new ListObjectsV2Command({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Prefix: prefix,
      MaxKeys: maxKeys,
    });

    const response = await s3.send(command);

    const images = (response.Contents || [])
      .filter((item) => {
        // Sadece görsel dosyalarını filtrele
        const key = item.Key || "";
        return /\.(jpg|jpeg|png|webp)$/i.test(key);
      })
      .map((item) => {
        const key = item.Key || "";
        return {
          key,
          url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
          lastModified: item.LastModified,
          size: item.Size,
        };
      })
      .sort((a, b) => {
        // Yeni dosyaları önce göster
        return (
          new Date(b.lastModified || 0).getTime() -
          new Date(a.lastModified || 0).getTime()
        );
      });

    return Response.json({
      images,
      total: images.length,
      truncated: response.IsTruncated || false,
    });
  } catch (error) {
    console.error("S3 görsel listeleme hatası:", error);
    return Response.json({ error: "Görseller listelenemedi" }, { status: 500 });
  }
}
