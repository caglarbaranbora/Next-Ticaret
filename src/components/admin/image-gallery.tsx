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
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Görsel ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchImages}
            disabled={loading}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Yenile
          </Button>

          <div className="flex border rounded-md">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-r-none border-r-0"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-600">
        <span>{filteredImages.length} görsel</span>
        {selectionMode && selectedImages.length > 0 && (
          <Badge variant="secondary">{selectedImages.length} seçili</Badge>
        )}
      </div>

      {/* Image Grid/List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">
            {searchTerm
              ? "Arama kriterinize uygun görsel bulunamadı"
              : "Henüz görsel yüklenmemiş"}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredImages.map((image) => (
            <Card
              key={image.key}
              className={`group cursor-pointer transition-all hover:shadow-lg ${
                selectionMode && selectedImages.includes(image.url)
                  ? "ring-2 ring-blue-500"
                  : ""
              }`}
              onClick={() => handleImageSelect(image.url)}
            >
              <CardContent className="p-2">
                <div className="aspect-square bg-gray-100 rounded-md overflow-hidden mb-2">
                  <img
                    src={image.url}
                    alt={image.key}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-medium truncate" title={image.key}>
                    {image.key.split("/").pop()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(image.size)}
                  </p>
                </div>

                <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImage(image);
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl">
                      <DialogHeader>
                        <DialogTitle>{selectedImage?.key}</DialogTitle>
                      </DialogHeader>
                      {selectedImage && (
                        <div className="space-y-4">
                          <img
                            src={selectedImage.url}
                            alt={selectedImage.key}
                            className="w-full max-h-96 object-contain"
                          />
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Boyut:</span>
                              <span className="ml-2">
                                {formatFileSize(selectedImage.size)}
                              </span>
                            </div>
                            <div>
                              <span className="font-medium">Tarih:</span>
                              <span className="ml-2">
                                {formatDate(selectedImage.lastModified)}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCopyUrl(selectedImage.url)}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              URL Kopyala
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDownload(selectedImage)}
                            >
                              <Download className="h-4 w-4 mr-2" />
                              İndir
                            </Button>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>

                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 w-7 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyUrl(image.url);
                    }}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteImage(image);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredImages.map((image) => (
            <Card
              key={image.key}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectionMode && selectedImages.includes(image.url)
                  ? "ring-2 ring-blue-500"
                  : ""
              }`}
              onClick={() => handleImageSelect(image.url)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                    <img
                      src={image.url}
                      alt={image.key}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{image.key}</p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(image.size)} •{" "}
                      {formatDate(image.lastModified)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyUrl(image.url);
                      }}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Kopyala
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(image);
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      İndir
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteImage(image);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
