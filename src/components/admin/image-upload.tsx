"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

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
  const { theme } = useAdminTheme();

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
        className={`border-2 border-dashed transition-colors ${
          theme === "dark"
            ? "border-gray-600 hover:border-gray-500 bg-gray-800"
            : "border-gray-300 hover:border-gray-400 bg-white"
        }`}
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
            <div
              className={`mx-auto w-12 h-12 rounded-lg flex items-center justify-center ${
                theme === "dark" ? "bg-gray-700" : "bg-gray-100"
              }`}
            >
              <Upload
                className={`h-6 w-6 ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="image-upload"
                className={`cursor-pointer ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                <span className="font-medium">
                  Görselleri yüklemek için tıklayın
                </span>
                <span
                  className={`block text-sm mt-1 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  veya sürükleyip bırakın
                </span>
              </label>
            </div>

            <div
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              PNG, JPG, GIF formatları desteklenir (maks. {maxImages} görsel)
            </div>

            {uploading && (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="w-full" />
                <p
                  className={`text-sm ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  Yükleniyor... %{Math.round(uploadProgress)}
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Uploaded Images */}
      {images.length > 0 && (
        <div className="mt-4">
          <h4
            className={`text-sm font-medium mb-3 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            Yüklenen Görseller ({images.length})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <div
                  className={`aspect-square rounded-lg overflow-hidden border-2 ${
                    theme === "dark"
                      ? "border-gray-700 bg-gray-800"
                      : "border-gray-200 bg-gray-50"
                  }`}
                >
                  <img
                    src={image}
                    alt={`Yüklenen görsel ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
