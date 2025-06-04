"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import ImageUpload from "@/components/admin/image-upload";
import ImageGallery from "@/components/admin/image-gallery";

export default function MediaPage() {
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const handleImageUpload = (newImages: string[]) => {
    setUploadedImages(newImages);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Medya Yönetimi</h1>
        <p className="text-gray-600">Görsellerinizi yükleyin ve yönetin</p>
      </div>

      <Tabs defaultValue="gallery" className="space-y-6">
        <TabsList>
          <TabsTrigger value="gallery" className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Görsel Galerisi
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Görsel Yükle
          </TabsTrigger>
        </TabsList>

        <TabsContent value="gallery" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tüm Görseller</CardTitle>
              <p className="text-sm text-gray-600">
                S3 bucket'ınızdaki tüm ürün görsellerini burada görebilir ve
                yönetebilirsiniz.
              </p>
            </CardHeader>
            <CardContent>
              <ImageGallery />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Yeni Görsel Yükle</CardTitle>
              <p className="text-sm text-gray-600">
                Yeni ürün görselleri yükleyebilir ve mevcut görselleri
                yönetebilirsiniz.
              </p>
            </CardHeader>
            <CardContent>
              <ImageUpload
                images={uploadedImages}
                onImagesChange={handleImageUpload}
                maxImages={20}
              />
            </CardContent>
          </Card>

          {uploadedImages.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Son Yüklenen Görseller</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {uploadedImages.map((image, index) => (
                    <div
                      key={index}
                      className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative"
                    >
                      <Image
                        src={image}
                        alt={`Yüklenen görsel ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
