import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest } from "next/server";

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      return Response.json(
        { error: "key parametresi gerekli" },
        { status: 400 }
      );
    }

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

    // Güvenlik kontrolü - sadece products klasöründeki dosyaları silebilir
    if (!key.startsWith("products/")) {
      return Response.json({ error: "Bu dosya silinemez" }, { status: 403 });
    }

    const command = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: key,
    });

    await s3.send(command);

    return Response.json({
      success: true,
      message: "Görsel başarıyla silindi",
    });
  } catch (error) {
    console.error("S3 görsel silme hatası:", error);
    return Response.json({ error: "Görsel silinemedi" }, { status: 500 });
  }
}
