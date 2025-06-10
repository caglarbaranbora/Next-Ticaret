"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  className?: string;
}

export default function ImageUpload({
  images,
  onImagesChange,
  maxImages = 10,
  className = "",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImage = useCallback(async (file: File): Promise<string> => {
    try {
      // FormData oluştur
      const formData = new FormData();
      formData.append("file", file);

      // Upload API'sine gönder
      const uploadResponse = await fetch("/api/images/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        console.error("Upload error:", errorData);

        // Spesifik hata mesajları
        switch (errorData.code) {
          case "FILE_TOO_LARGE":
            throw new Error(
              `Dosya çok büyük. Maksimum ${Math.round(
                errorData.maxSize / 1024 / 1024
              )}MB yükleyebilirsiniz.`
            );
          case "INVALID_MIME_TYPE":
            throw new Error(
              `Desteklenmeyen dosya türü. Sadece ${errorData.allowedTypes?.join(
                ", "
              )} formatları kabul edilir.`
            );
          case "INVALID_EXTENSION":
            throw new Error("Geçersiz dosya uzantısı.");
          case "NO_FILE":
            throw new Error("Dosya seçilmedi.");
          case "ACCESS_DENIED":
            throw new Error(
              "Sunucu yetki hatası. Lütfen yöneticinizle iletişime geçin."
            );
          default:
            throw new Error(errorData.error || "Dosya yüklenemedi");
        }
      }

      const result = await uploadResponse.json();

      if (!result.success || !result.url) {
        throw new Error("Upload sonucu geçersiz");
      }

      return result.url;
    } catch (error) {
      console.error("Upload error:", error);

      if (
        error instanceof TypeError &&
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Ağ bağlantısı hatası. İnternet bağlantınızı kontrol edin."
        );
      }

      // Hata mesajını olduğu gibi fırlat
      throw error;
    }
  }, []);

  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      if (files.length === 0) return;

      if (images.length + files.length > maxImages) {
        toast.error(`En fazla ${maxImages} görsel yükleyebilirsiniz`);
        return;
      }

      setUploading(true);
      setUploadProgress(0);

      try {
        const uploadPromises = files.map(async (file, index) => {
          try {
            const imageUrl = await uploadImage(file);
            setUploadProgress(((index + 1) / files.length) * 100);
            return imageUrl;
          } catch (error) {
            toast.error(`${file.name} yüklenirken hata oluştu`);
            return null;
          }
        });

        const uploadedUrls = await Promise.all(uploadPromises);
        const validUrls = uploadedUrls.filter(
          (url): url is string => url !== null
        );

        if (validUrls.length > 0) {
          onImagesChange([...images, ...validUrls]);
          toast.success(`${validUrls.length} görsel başarıyla yüklendi`);
        }
      } catch (error) {
        toast.error("Görsel yükleme sırasında hata oluştu");
      } finally {
        setUploading(false);
        setUploadProgress(0);
        // Input'u sıfırla
        event.target.value = "";
      }
    },
    [images, maxImages, onImagesChange, uploadImage]
  );

  const removeImage = useCallback(
    (index: number) => {
      const newImages = images.filter((_, i) => i !== index);
      onImagesChange(newImages);
    },
    [images, onImagesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter((file) => file.type.startsWith("image/"));

      if (imageFiles.length > 0) {
        // Dosyaları input'a ata ve handleFileSelect'i çağır
        const input = document.createElement("input");
        input.type = "file";
        input.multiple = true;
        input.accept = "image/*";

        // FileList oluştur
        const dataTransfer = new DataTransfer();
        imageFiles.forEach((file) => dataTransfer.items.add(file));
        input.files = dataTransfer.files;

        const event = new Event("change", { bubbles: true });
        Object.defineProperty(event, "target", {
          writable: false,
          value: input,
        });
        handleFileSelect(event as any);
      }
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  return (
    <div className={className}>
      {/* Upload Area */}
      <Card
        className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="p-6 text-center">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="image-upload"
            disabled={uploading || images.length >= maxImages}
          />

          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <Upload className="w-6 h-6 text-gray-600" />
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900">
                Görsel yüklemek için aşağıdaki düğmeye tıklayın veya dosyaları
                sürükleyip bırakın
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PNG, JPG, JPEG formatları desteklenir (Maks. {maxImages} görsel)
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="image-upload">
                <Button
                  type="button"
                  variant="default"
                  size="lg"
                  disabled={uploading || images.length >= maxImages}
                  className="w-full cursor-pointer"
                  asChild
                >
                  <span>
                    <ImageIcon className="w-5 h-5 mr-2" />
                    {uploading ? "Yükleniyor..." : "Bilgisayardan Görsel Seç"}
                  </span>
                </Button>
              </label>

              <p className="text-xs text-center text-gray-400">
                veya dosyaları yukarıya sürükleyip bırakın
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Upload Progress */}
      {uploading && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Yükleniyor...</span>
            <span>{Math.round(uploadProgress)}%</span>
          </div>
          <Progress value={uploadProgress} className="h-2" />
        </div>
      )}

      {/* Image Grid */}
      {images.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">
            Yüklenen Görseller ({images.length}/{maxImages})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={image}
                    alt={`Ürün görseli ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors shadow-lg opacity-0 group-hover:opacity-100"
                >
                  <X className="w-3 h-3" />
                </button>
                {index === 0 && (
                  <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                    Ana Görsel
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
