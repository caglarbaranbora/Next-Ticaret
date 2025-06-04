import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest } from "next/server";

// Desteklenen dosya türleri
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

// Dosya uzantısı kontrolü
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

// Maksimum dosya boyutu (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    // Rate limiting için basit kontrol (IP bazlı)
    const userIP = request.headers.get("x-forwarded-for") || "unknown";
    console.log(`Upload request from IP: ${userIP}`);

    const formData = await request.formData();
    const file = formData.get("file") as File;

    // Dosya varlık kontrolü
    if (!file) {
      return Response.json(
        {
          error: "Dosya bulunamadı",
          code: "NO_FILE",
        },
        { status: 400 }
      );
    }

    // Dosya adı kontrolü
    if (!file.name || file.name.length > 255) {
      return Response.json(
        {
          error: "Geçersiz dosya adı",
          code: "INVALID_FILENAME",
        },
        { status: 400 }
      );
    }

    // MIME type kontrolü
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return Response.json(
        {
          error: `Desteklenmeyen dosya türü. İzin verilen türler: ${ALLOWED_MIME_TYPES.join(
            ", "
          )}`,
          code: "INVALID_MIME_TYPE",
          allowedTypes: ALLOWED_MIME_TYPES,
        },
        { status: 400 }
      );
    }

    // Dosya uzantısı çifte kontrol
    const fileExtension = file.name
      .toLowerCase()
      .substring(file.name.lastIndexOf("."));
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return Response.json(
        {
          error: `Desteklenmeyen dosya uzantısı. İzin verilen uzantılar: ${ALLOWED_EXTENSIONS.join(
            ", "
          )}`,
          code: "INVALID_EXTENSION",
        },
        { status: 400 }
      );
    }

    // Dosya boyutu kontrolü
    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        {
          error: `Dosya çok büyük. Maksimum boyut: ${Math.round(
            MAX_FILE_SIZE / 1024 / 1024
          )}MB`,
          code: "FILE_TOO_LARGE",
          maxSize: MAX_FILE_SIZE,
          currentSize: file.size,
        },
        { status: 400 }
      );
    }

    // Minimum dosya boyutu kontrolü (1KB)
    if (file.size < 1024) {
      return Response.json(
        {
          error: "Dosya çok küçük. Minimum boyut: 1KB",
          code: "FILE_TOO_SMALL",
        },
        { status: 400 }
      );
    }

    // AWS credentials kontrolü
    const requiredEnvVars = [
      "AWS_REGION",
      "AWS_ACCESS_KEY_ID",
      "AWS_SECRET_ACCESS_KEY",
      "AWS_BUCKET_NAME",
    ];
    const missingEnvVars = requiredEnvVars.filter(
      (envVar) => !process.env[envVar]
    );

    if (missingEnvVars.length > 0) {
      console.error("Missing environment variables:", missingEnvVars);
      return Response.json(
        {
          error: "Server yapılandırma hatası",
          code: "MISSING_CONFIG",
        },
        { status: 500 }
      );
    }

    // S3 Client oluştur
    const s3 = new S3Client({
      region: process.env.AWS_REGION!,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });

    // Dosyayı buffer'a çevir
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Güvenli filename oluştur
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const safeName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, "_")
      .replace(/_{2,}/g, "_")
      .toLowerCase();

    const fileName = `products/${timestamp}-${randomSuffix}-${safeName}`;

    // S3 upload command
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
      CacheControl: "max-age=31536000", // 1 yıl cache
      Metadata: {
        "original-name": file.name,
        "upload-timestamp": timestamp.toString(),
        "user-ip": userIP,
      },
    });

    // S3'e yükle
    const uploadResult = await s3.send(command);

    // Public URL oluştur
    const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    // Başarılı yanıt
    console.log(`File uploaded successfully: ${fileName}`);

    return Response.json(
      {
        success: true,
        url: imageUrl,
        fileName: fileName,
        originalName: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
        etag: uploadResult.ETag,
      },
      {
        headers: {
          "Cache-Control": "no-cache",
        },
      }
    );
  } catch (error) {
    console.error("S3 upload hatası:", error);

    // AWS S3 spesifik hataları
    if (error instanceof Error) {
      if (error.message.includes("NoSuchBucket")) {
        return Response.json(
          {
            error: "AWS S3 bucket bulunamadı",
            code: "BUCKET_NOT_FOUND",
          },
          { status: 500 }
        );
      }

      if (error.message.includes("AccessDenied")) {
        return Response.json(
          {
            error: "AWS S3 erişim reddedildi",
            code: "ACCESS_DENIED",
          },
          { status: 500 }
        );
      }

      if (error.message.includes("SignatureDoesNotMatch")) {
        return Response.json(
          {
            error: "AWS kimlik doğrulama hatası",
            code: "AUTH_ERROR",
          },
          { status: 500 }
        );
      }
    }

    return Response.json(
      {
        error: "Dosya yüklenirken beklenmeyen bir hata oluştu",
        code: "UPLOAD_ERROR",
        message:
          process.env.NODE_ENV === "development"
            ? (error as Error).message
            : undefined,
      },
      { status: 500 }
    );
  }
}

// OPTIONS method for CORS
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}
