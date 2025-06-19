"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Trash2,
  Eye,
  Copy,
  Download,
  RefreshCw,
  Grid3X3,
  List,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

interface ImageItem {
  key: string;
  url: string;
  lastModified: Date;
  size: number;
}

interface ImageGalleryProps {
  onSelectImage?: (imageUrl: string) => void;
  selectionMode?: boolean;
  selectedImages?: string[];
  onSelectionChange?: (images: string[]) => void;
}

export default function ImageGallery({
  onSelectImage,
  selectionMode = false,
  selectedImages = [],
  onSelectionChange,
}: ImageGalleryProps) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const { theme } = useAdminTheme();

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/images");
      if (response.ok) {
        const data = await response.json();
        setImages(data.images || []);
      } else {
        toast.error("Görseller yüklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Fetch images error:", error);
      toast.error("Görseller yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const filteredImages = images.filter((image) =>
    image.key.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDeleteImage = async (image: ImageItem) => {
    if (
      !confirm(
        `"${image.key}" adlı görseli silmek istediğinizden emin misiniz?`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `/api/images/delete?key=${encodeURIComponent(image.key)}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        toast.success("Görsel başarıyla silindi");
        fetchImages(); // Listeyi yenile
      } else {
        const error = await response.json();
        toast.error(error.error || "Görsel silinemedi");
      }
    } catch (error) {
      console.error("Delete image error:", error);
      toast.error("Görsel silinemedi");
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL kopyalandı");
  };

  const handleDownload = (image: ImageItem) => {
    const link = document.createElement("a");
    link.href = image.url;
    link.download = image.key.split("/").pop() || "image";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageSelect = (imageUrl: string) => {
    if (selectionMode && onSelectionChange) {
      const isSelected = selectedImages.includes(imageUrl);
      if (isSelected) {
        onSelectionChange(selectedImages.filter((url) => url !== imageUrl));
      } else {
        onSelectionChange([...selectedImages, imageUrl]);
      }
    } else if (onSelectImage) {
      onSelectImage(imageUrl);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search
              className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${
                theme === "dark" ? "text-gray-400" : "text-gray-400"
              }`}
            />
            <Input
              placeholder="Görsel ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`pl-10 ${
                theme === "dark"
                  ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                  : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
              }`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchImages}
            disabled={loading}
            className={`${
              theme === "dark"
                ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                : "border-gray-300 text-gray-700 hover:bg-gray-100"
            }`}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Yenile
          </Button>

          <div
            className={`flex border rounded-md ${
              theme === "dark" ? "border-gray-600" : "border-gray-300"
            }`}
          >
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className={`rounded-r-none border-r-0 ${
                viewMode === "grid"
                  ? ""
                  : theme === "dark"
                  ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                  : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className={`rounded-l-none ${
                viewMode === "list"
                  ? ""
                  : theme === "dark"
                  ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                  : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div
          className={`text-center py-8 ${
            theme === "dark" ? "text-gray-400" : "text-gray-500"
          }`}
        >
          Görseller yükleniyor...
        </div>
      )}

      {/* No Images */}
      {!loading && filteredImages.length === 0 && (
        <div
          className={`text-center py-8 ${
            theme === "dark" ? "text-gray-400" : "text-gray-500"
          }`}
        >
          {searchTerm
            ? "Arama kriterinize uygun görsel bulunamadı."
            : "Henüz görsel yüklenmemiş."}
        </div>
      )}

      {/* Images Grid */}
      {!loading && filteredImages.length > 0 && viewMode === "grid" && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredImages.map((image) => (
            <Card
              key={image.key}
              className={`group cursor-pointer transition-all hover:shadow-lg ${
                selectedImages.includes(image.url) ? "ring-2 ring-blue-500" : ""
              } ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-700 hover:bg-gray-750"
                  : "bg-white border-gray-200 hover:bg-gray-50"
              }`}
              onClick={() => handleImageSelect(image.url)}
            >
              <div className="aspect-square overflow-hidden rounded-t-lg">
                <img
                  src={image.url}
                  alt={image.key}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-2">
                <p
                  className={`text-xs truncate font-medium ${
                    theme === "dark" ? "text-gray-200" : "text-gray-900"
                  }`}
                >
                  {image.key.split("/").pop()}
                </p>
                <p
                  className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  {formatFileSize(image.size)}
                </p>
              </div>
              <div className="flex items-center gap-1 p-2 pt-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImage(image);
                  }}
                  className={`h-7 w-7 p-0 ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Eye className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyUrl(image.url);
                  }}
                  className={`h-7 w-7 p-0 ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(image);
                  }}
                  className={`h-7 w-7 p-0 ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Download className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteImage(image);
                  }}
                  className={`h-7 w-7 p-0 ${
                    theme === "dark"
                      ? "border-gray-600 text-red-400 hover:bg-red-900"
                      : "border-gray-300 text-red-600 hover:bg-red-50"
                  }`}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Images List */}
      {!loading && filteredImages.length > 0 && viewMode === "list" && (
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Görseller ({filteredImages.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filteredImages.map((image) => (
                <div
                  key={image.key}
                  className={`flex items-center gap-4 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedImages.includes(image.url)
                      ? "ring-2 ring-blue-500"
                      : ""
                  } ${
                    theme === "dark"
                      ? "border-gray-600 hover:bg-gray-700"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                  onClick={() => handleImageSelect(image.url)}
                >
                  <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0">
                    <img
                      src={image.url}
                      alt={image.key}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-medium truncate ${
                        theme === "dark" ? "text-gray-200" : "text-gray-900"
                      }`}
                    >
                      {image.key.split("/").pop()}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      <span
                        className={`${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {formatFileSize(image.size)}
                      </span>
                      <span
                        className={`${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {formatDate(image.lastModified)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(image);
                      }}
                      className={`h-8 w-8 p-0 ${
                        theme === "dark"
                          ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyUrl(image.url);
                      }}
                      className={`h-8 w-8 p-0 ${
                        theme === "dark"
                          ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(image);
                      }}
                      className={`h-8 w-8 p-0 ${
                        theme === "dark"
                          ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteImage(image);
                      }}
                      className={`h-8 w-8 p-0 ${
                        theme === "dark"
                          ? "border-gray-600 text-red-400 hover:bg-red-900"
                          : "border-gray-300 text-red-600 hover:bg-red-50"
                      }`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Image Preview Dialog */}
      {selectedImage && (
        <Dialog
          open={!!selectedImage}
          onOpenChange={() => setSelectedImage(null)}
        >
          <DialogContent
            className={`max-w-4xl ${
              theme === "dark"
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-300"
            }`}
          >
            <DialogHeader>
              <DialogTitle
                className={`${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                {selectedImage.key.split("/").pop()}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex justify-center">
                <img
                  src={selectedImage.url}
                  alt={selectedImage.key}
                  className="max-w-full max-h-96 object-contain rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p
                    className={`font-medium ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Dosya Adı:
                  </p>
                  <p
                    className={`${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {selectedImage.key.split("/").pop()}
                  </p>
                </div>
                <div>
                  <p
                    className={`font-medium ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Boyut:
                  </p>
                  <p
                    className={`${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {formatFileSize(selectedImage.size)}
                  </p>
                </div>
                <div>
                  <p
                    className={`font-medium ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Yüklenme Tarihi:
                  </p>
                  <p
                    className={`${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {formatDate(selectedImage.lastModified)}
                  </p>
                </div>
                <div>
                  <p
                    className={`font-medium ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    URL:
                  </p>
                  <p
                    className={`truncate ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {selectedImage.url}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleCopyUrl(selectedImage.url)}
                  className={`${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  URL Kopyala
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDownload(selectedImage)}
                  className={`${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Download className="h-4 w-4 mr-2" />
                  İndir
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    handleDeleteImage(selectedImage);
                    setSelectedImage(null);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Sil
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
