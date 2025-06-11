"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Star, Camera, X, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

interface Comment {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
  isVerifiedPurchase: boolean;
}

interface ProductCommentsProps {
  productId: string;
  onRatingUpdate?: (average: number, count: number) => void;
}

export default function ProductComments({
  productId,
  onRatingUpdate,
}: ProductCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);

  // Modal state'leri
  const [modalImage, setModalImage] = useState<string | null>(null);
  const [modalImages, setModalImages] = useState<string[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Auth store ve router
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    fetchComments();
  }, [productId]);

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagePreviewUrls]);

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!modalImage) return;

      if (e.key === "Escape") {
        closeModal();
      } else if (e.key === "ArrowLeft") {
        navigateImage("prev");
      } else if (e.key === "ArrowRight") {
        navigateImage("next");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalImage, modalImages, currentImageIndex]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      console.log(`Fetching comments for product: ${productId}`);
      const response = await fetch(`/api/comments?productId=${productId}`);
      console.log(`Response status: ${response.status}`);
      if (response.ok) {
        const data = await response.json();
        console.log("Fetched comments:", data.comments);
        setComments(data.comments || []);
      } else {
        console.error("Failed to fetch comments, status:", response.status);
      }
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const submitComment = async () => {
    // Kullanıcı giriş kontrolü
    if (!user) {
      toast.error("Yorum yapmak için giriş yapmalısınız!");
      router.push("/login");
      return;
    }

    if (!newComment.trim() || newRating === 0) {
      toast.error("Lütfen yorum ve puan vermeyi unutmayın!");
      return;
    }

    try {
      setSubmitting(true);

      // Önce fotoğrafları yükle (eğer varsa)
      let uploadedImageUrls: string[] = [];

      if (selectedImages.length > 0) {
        toast.info("Fotoğraflar yükleniyor...");

        for (const image of selectedImages) {
          const formData = new FormData();
          formData.append("file", image);

          try {
            const uploadResponse = await fetch("/api/images/upload", {
              method: "POST",
              body: formData,
            });

            if (uploadResponse.ok) {
              const uploadData = await uploadResponse.json();
              uploadedImageUrls.push(uploadData.url);
            } else {
              const errorData = await uploadResponse.json();
              toast.error(`Fotoğraf yükleme hatası: ${errorData.error}`);
            }
          } catch (uploadError) {
            console.error("Image upload error:", uploadError);
            toast.error("Fotoğraf yükleme sırasında hata oluştu");
          }
        }
      }

      // Yorumu gönder
      const response = await fetch(`/api/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          comment: newComment.trim(),
          rating: newRating,
          images: uploadedImageUrls, // S3'de saklanan URL'ler
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success("Yorumunuz başarıyla eklendi!");

        // Yeni yorumu listeye ekle
        if (data.comment) {
          setComments((prev) => [data.comment, ...prev]);
        }

        // Formu temizle
        setNewComment("");
        setNewRating(0);
        setSelectedImages([]);
        setImagePreviewUrls([]);
      } else {
        const error = await response.json();
        toast.error(error.message || "Yorum eklenirken bir hata oluştu!");
      }
    } catch (error) {
      console.error("Failed to submit comment:", error);
      toast.error("Bir hata oluştu!");
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const maxImages = 5;

    if (selectedImages.length + files.length > maxImages) {
      toast.error(`En fazla ${maxImages} fotoğraf ekleyebilirsiniz`);
      return;
    }

    // Fotoğraf boyut kontrolü (5MB)
    const maxSize = 5 * 1024 * 1024;
    const invalidFiles = files.filter((file) => file.size > maxSize);

    if (invalidFiles.length > 0) {
      toast.error("Fotoğraflar 5MB'dan küçük olmalıdır");
      return;
    }

    // Preview URL'lerini oluştur
    const newPreviewUrls = files.map((file) => URL.createObjectURL(file));

    setSelectedImages((prev) => [...prev, ...files]);
    setImagePreviewUrls((prev) => [...prev, ...newPreviewUrls]);
  };

  const removeImage = (index: number) => {
    // Önceki preview URL'ini temizle
    URL.revokeObjectURL(imagePreviewUrls[index]);

    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const renderStars = (
    rating: number,
    interactive = false,
    onStarClick?: (rating: number) => void
  ) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= (interactive ? hoveredRating || newRating : rating)
                ? "text-yellow-400 fill-current"
                : "text-gray-300"
            } ${interactive ? "cursor-pointer transition-colors" : ""}`}
            onClick={() => interactive && onStarClick && onStarClick(star)}
            onMouseEnter={() => interactive && setHoveredRating(star)}
            onMouseLeave={() => interactive && setHoveredRating(0)}
          />
        ))}
        {!interactive && (
          <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
            ({rating}/5)
          </span>
        )}
      </div>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const openImageModal = (images: string[], startIndex: number) => {
    setModalImages(images);
    setCurrentImageIndex(startIndex);
    setModalImage(images[startIndex]);
  };

  const closeModal = () => {
    setModalImage(null);
    setModalImages([]);
    setCurrentImageIndex(0);
  };

  const navigateImage = (direction: "next" | "prev") => {
    if (modalImages.length === 0) return;

    let newIndex;
    if (direction === "next") {
      newIndex = (currentImageIndex + 1) % modalImages.length;
    } else {
      newIndex =
        currentImageIndex === 0
          ? modalImages.length - 1
          : currentImageIndex - 1;
    }

    setCurrentImageIndex(newIndex);
    setModalImage(modalImages[newIndex]);
  };

  const averageRating =
    comments.length > 0
      ? comments.reduce((sum, comment) => sum + comment.rating, 0) /
        comments.length
      : 0;

  // Parent'a ortalama rating bilgisini gönder
  useEffect(() => {
    if (onRatingUpdate) {
      onRatingUpdate(averageRating, comments.length);
    }
  }, [averageRating, comments.length, onRatingUpdate]);

  return (
    <div className="mt-12 space-y-6">
      {/* Değerlendirme Özeti */}
      <Card className="bg-white dark:bg-gray-800">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
            Müşteri Değerlendirmeleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900 dark:text-white">
                {averageRating.toFixed(1)}
              </div>
              <div className="flex justify-center mb-1">
                {renderStars(Math.round(averageRating))}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {comments.length} değerlendirme
              </div>
            </div>
            <div className="flex-1 space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = comments.filter(
                  (c) => c.rating === rating
                ).length;
                const percentage =
                  comments.length > 0 ? (count / comments.length) * 100 : 0;
                return (
                  <div key={rating} className="flex items-center gap-2 text-sm">
                    <span className="w-8">{rating}</span>
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-gray-600 dark:text-gray-400">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Yorum Ekleme Formu */}
      {user ? (
        <Card className="bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">
              Değerlendirme Yaz
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Puanınız
              </label>
              {renderStars(newRating, true, setNewRating)}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Yorumunuz
              </label>
              <Textarea
                placeholder="Ürün hakkındaki düşüncelerinizi paylaşın..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Fotoğraf Ekleme */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fotoğraflar (Opsiyonel)
              </label>

              {/* Fotoğraf Seçme Butonu */}
              <div className="flex items-center gap-4 mb-3">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    disabled={selectedImages.length >= 5}
                  />
                  <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <Camera className="h-4 w-4" />
                    <span className="text-sm">Fotoğraf Ekle</span>
                  </div>
                </label>
                <span className="text-xs text-gray-500">
                  En fazla 5 fotoğraf, her biri max 5MB
                </span>
              </div>

              {/* Fotoğraf Önizlemeleri */}
              {imagePreviewUrls.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {imagePreviewUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`Önizleme ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button
              onClick={submitComment}
              disabled={submitting || !newComment.trim() || newRating === 0}
              className="w-full"
            >
              {submitting ? "Gönderiliyor..." : "Değerlendirme Gönder"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">
              Değerlendirme Yaz
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Ürün değerlendirmesi yapmak için giriş yapmalısınız.
            </p>
            <Button
              onClick={() => router.push("/login")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Giriş Yap
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Yorumlar Listesi */}
      <Card className="bg-white dark:bg-gray-800">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">
            Müşteri Yorumları ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-1"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                    </div>
                  </div>
                  <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              Henüz hiç değerlendirme yok. İlk değerlendirmeyi siz yapın!
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map((comment, index) => (
                <div key={comment.id}>
                  <div className="flex items-start gap-4">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={comment.user.avatar} />
                      <AvatarFallback>
                        {getInitials(comment.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {comment.user.name}
                        </span>
                        {comment.isVerifiedPurchase && (
                          <Badge variant="secondary" className="text-xs">
                            Doğrulanmış Alım
                          </Badge>
                        )}
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {formatDistanceToNow(new Date(comment.createdAt), {
                            addSuffix: true,
                            locale: tr,
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {renderStars(comment.rating)}
                      </div>

                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        {comment.comment}
                      </p>

                      {/* Yorum Fotoğrafları - Amazon Tarzı */}
                      {comment.images && comment.images.length > 0 && (
                        <div className="mt-3">
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Müşteri Fotoğrafları ({comment.images.length})
                          </div>
                          <div className="flex gap-2 overflow-x-auto pb-2">
                            {comment.images.map((image, imgIndex) => (
                              <div
                                key={imgIndex}
                                className="relative group cursor-pointer flex-shrink-0"
                                onClick={() =>
                                  openImageModal(comment.images!, imgIndex)
                                }
                              >
                                <img
                                  src={image}
                                  alt={`Müşteri fotoğrafı ${imgIndex + 1}`}
                                  className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all hover:scale-105 hover:brightness-110"
                                />
                                {/* Daha hafif hover overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-1">
                                  <div className="text-white text-xs font-medium drop-shadow-lg">
                                    Büyüt
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {index < comments.length - 1 && (
                    <Separator className="mt-6" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Image Modal */}
      {modalImage && (
        <div
          className="fixed inset-0 bg-transparent backdrop-blur-lg bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={closeModal}
        >
          <div
            className="relative max-w-4xl max-h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Navigation Buttons */}
            {modalImages.length > 1 && (
              <>
                <button
                  onClick={() => navigateImage("prev")}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={() => navigateImage("next")}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            {/* Image */}
            <img
              src={modalImage}
              alt="Büyük görüntü"
              className="max-w-full max-h-full object-contain rounded-lg"
            />

            {/* Image Counter */}
            {modalImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1} / {modalImages.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
