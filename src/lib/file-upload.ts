import { NextRequest } from "next/server";

// Allowed file types
export const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export const ALLOWED_DOCUMENT_TYPES = {
  "application/pdf": ".pdf",
  "text/plain": ".txt",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    ".docx",
};

// Size limits (in bytes)
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // 10MB

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  file?: File;
}

export async function validateFile(
  request: NextRequest,
  options: {
    allowedTypes: Record<string, string>;
    maxSize: number;
    fieldName?: string;
  }
): Promise<FileValidationResult> {
  try {
    const formData = await request.formData();
    const file = formData.get(options.fieldName || "file") as File;

    if (!file) {
      return {
        isValid: false,
        error: "Dosya bulunamadı",
      };
    }

    // Check file size
    if (file.size > options.maxSize) {
      const maxSizeMB = Math.round(options.maxSize / (1024 * 1024));
      return {
        isValid: false,
        error: `Dosya boyutu ${maxSizeMB}MB'dan büyük olamaz`,
      };
    }

    // Check file type
    if (!options.allowedTypes[file.type]) {
      const allowedExtensions = Object.values(options.allowedTypes).join(", ");
      return {
        isValid: false,
        error: `Desteklenmeyen dosya türü. İzin verilen: ${allowedExtensions}`,
      };
    }

    // Additional security checks
    const buffer = await file.arrayBuffer();

    // Check if file is actually what it claims to be
    if (!(await isValidFileSignature(new Uint8Array(buffer), file.type))) {
      return {
        isValid: false,
        error: "Dosya içeriği ile uzantısı uyuşmuyor",
      };
    }

    return {
      isValid: true,
      file,
    };
  } catch (error) {
    console.error("File validation error:", error);
    return {
      isValid: false,
      error: "Dosya doğrulama hatası",
    };
  }
}

// Check file signature (magic numbers)
async function isValidFileSignature(
  buffer: Uint8Array,
  mimeType: string
): Promise<boolean> {
  if (buffer.length < 4) return false;

  const signature = Array.from(buffer.slice(0, 4))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const signatures: Record<string, string[]> = {
    "image/jpeg": ["ffd8ffe0", "ffd8ffe1", "ffd8ffe2", "ffd8ffe3", "ffd8ffe8"],
    "image/png": ["89504e47"],
    "image/gif": ["47494638"],
    "image/webp": ["52494646"],
    "application/pdf": ["25504446"],
  };

  const validSignatures = signatures[mimeType];
  if (!validSignatures) return true; // Skip check for unknown types

  return validSignatures.some((sig) => signature.startsWith(sig));
}

// Sanitize filename
export function sanitizeFilename(filename: string): string {
  // Remove path traversal attempts
  let sanitized = filename.replace(/[\.]{2,}/g, "");

  // Remove special characters except dots, hyphens, underscores
  sanitized = sanitized.replace(/[^a-zA-Z0-9.\-_]/g, "_");

  // Limit length
  if (sanitized.length > 100) {
    const ext = sanitized.split(".").pop();
    const name = sanitized.substring(0, 90);
    sanitized = `${name}.${ext}`;
  }

  // Add timestamp to prevent conflicts
  const timestamp = Date.now();
  const parts = sanitized.split(".");
  const extension = parts.pop();
  const name = parts.join(".");

  return `${name}_${timestamp}.${extension}`;
}

// Validate image dimensions (Browser-only - use in client components)
export async function validateImageDimensions(
  file: File,
  maxWidth: number = 2048,
  maxHeight: number = 2048
): Promise<{ isValid: boolean; error?: string }> {
  // Check if we're in browser environment
  if (typeof window === "undefined") {
    return { isValid: true }; // Skip validation on server
  }

  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      if (img.width > maxWidth || img.height > maxHeight) {
        resolve({
          isValid: false,
          error: `Görsel boyutu ${maxWidth}x${maxHeight} pikselini geçemez`,
        });
      } else {
        resolve({ isValid: true });
      }
    };

    img.onerror = () => {
      resolve({
        isValid: false,
        error: "Görsel dosyası okunamadı",
      });
    };

    img.src = URL.createObjectURL(file);
  });
}

// Server-side image dimension validation using buffer
export async function validateImageDimensionsServer(
  buffer: ArrayBuffer,
  maxWidth: number = 2048,
  maxHeight: number = 2048
): Promise<{
  isValid: boolean;
  error?: string;
  width?: number;
  height?: number;
}> {
  try {
    const uint8Array = new Uint8Array(buffer);

    // Simple PNG dimension extraction
    if (uint8Array[0] === 0x89 && uint8Array[1] === 0x50) {
      // PNG signature
      const width =
        (uint8Array[16] << 24) |
        (uint8Array[17] << 16) |
        (uint8Array[18] << 8) |
        uint8Array[19];
      const height =
        (uint8Array[20] << 24) |
        (uint8Array[21] << 16) |
        (uint8Array[22] << 8) |
        uint8Array[23];

      if (width > maxWidth || height > maxHeight) {
        return {
          isValid: false,
          error: `Görsel boyutu ${maxWidth}x${maxHeight} pikselini geçemez. Mevcut: ${width}x${height}`,
          width,
          height,
        };
      }

      return { isValid: true, width, height };
    }

    // Simple JPEG dimension extraction
    if (uint8Array[0] === 0xff && uint8Array[1] === 0xd8) {
      // JPEG signature
      // For JPEG, we need more complex parsing - for now, just pass
      return { isValid: true }; // Could implement JPEG parsing here
    }

    // For other formats, skip validation
    return { isValid: true };
  } catch (error) {
    console.error("Server-side image dimension validation error:", error);
    return { isValid: true }; // Skip validation on error
  }
}
