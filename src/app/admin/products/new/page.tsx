"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { TagType } from "@/types/admin";
import ImageUpload from "@/components/admin/image-upload";
import ProductVariants from "@/components/admin/product-variants";
import CategorySelect from "@/components/admin/category-select";
import { VariantOption, CreateVariantCombinationData } from "@/types/product";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [tags, setTags] = useState<TagType[]>([]);
  const [variants, setVariants] = useState<VariantOption[]>([]);
  const [variantCombinations, setVariantCombinations] = useState<CreateVariantCombinationData[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    price: "",
    comparePrice: "",
    stock: "",
    sku: "",
    categoryId: "",
    isActive: true,
    isFeatured: false,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    // Auto-generate slug from title
    if (formData.title) {
      const slug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      setFormData((prev) => ({ ...prev, slug }));
    }
  }, [formData.title]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      toast.error("Kategoriler yüklenirken hata oluştu");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Görsel kontrolü
    if (images.length === 0) {
      toast.error("En az bir ürün görseli yüklemeniz gerekiyor");
      return;
    }

    // Kategori kontrolü
    if (!formData.categoryId) {
      toast.error("Lütfen bir kategori seçin");
      return;
    }

    // Etiket kontrolü (en az bir etiket seçilmeli)
    if (tags.length === 0) {
      toast.error("Lütfen en az bir etiket seçin");
      return;
    }

    // Fiyat kontrolü
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error("Geçerli bir fiyat girin");
      return;
    }

    // Stok kontrolü
    if (!formData.stock || parseInt(formData.stock) < 0) {
      toast.error("Geçerli bir stok adedi girin");
      return;
    }

    // Başlık kontrolü
    if (!formData.title.trim()) {
      toast.error("Ürün adı zorunludur");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          title: formData.title.trim(),
          description: formData.description.trim(),
          price: parseFloat(formData.price),
          comparePrice: formData.comparePrice
            ? parseFloat(formData.comparePrice)
            : null,
          stock: parseInt(formData.stock),
          images,
          tags,
          variants,
          variantCombinations,
        }),
      });

      const responseData = await res.json();

      if (res.ok) {
        toast.success("Ürün başarıyla eklendi");
        router.push("/admin/products");
      } else {
        // Spesifik hata mesajları
        switch (responseData.code) {
          case "VALIDATION_ERROR":
            toast.error(responseData.message || "Form verilerinde hata var");
            break;
          case "CATEGORY_NOT_FOUND":
            toast.error("Seçilen kategori bulunamadı");
            break;
          case "DUPLICATE_SKU":
            toast.error("Bu SKU kodu zaten kullanılıyor");
            break;
          case "DUPLICATE_SLUG":
            toast.error("Bu URL slug zaten kullanılıyor");
            break;
          case "INVALID_PRICE":
            toast.error("Geçersiz fiyat bilgisi");
            break;
          case "INVALID_STOCK":
            toast.error("Geçersiz stok bilgisi");
            break;
          default:
            toast.error(responseData.error || "Ürün eklenirken hata oluştu");
        }
      }
    } catch (error) {
      console.error("Create product error:", error);
      toast.error("Sunucu bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTag = (tag: TagType) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const getTagText = (tag: TagType) => {
    switch (tag) {
      case "NEW":
        return "Yeni";
      case "SALE":
        return "İndirim";
      case "FEATURED":
        return "Öne Çıkan";
      case "LIMITED":
        return "Sınırlı";
      case "BESTSELLER":
        return "Çok Satan";
      default:
        return tag;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yeni Ürün Ekle</h1>
          <p className="text-gray-600">Mağazanıza yeni ürün ekleyin</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sol Kolon - Ana Bilgiler */}
          <div className="lg:col-span-2 space-y-6">
            {/* Temel Bilgiler */}
            <Card>
              <CardHeader>
                <CardTitle>Temel Bilgiler</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Ürün Adı *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="Ürün adını girin"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="slug">URL Slug</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="urun-url-slug"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Açıklama</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Ürün açıklaması"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sku: e.target.value }))
                    }
                    placeholder="Ürün kodu (örn: IPH15PRO256)"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Fiyat ve Stok */}
            <Card>
              <CardHeader>
                <CardTitle>Fiyat ve Stok</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Fiyat (₺) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          price: e.target.value,
                        }))
                      }
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="comparePrice">
                      Karşılaştırma Fiyatı (₺)
                    </Label>
                    <Input
                      id="comparePrice"
                      type="number"
                      step="0.01"
                      value={formData.comparePrice}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          comparePrice: e.target.value,
                        }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="stock">Stok Adedi *</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        stock: e.target.value,
                      }))
                    }
                    placeholder="0"
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Görseller */}
            <Card>
              <CardHeader>
                <CardTitle>Ürün Görselleri *</CardTitle>
                <p className="text-sm text-gray-600">
                  İlk yüklenen görsel ana görsel olarak kullanılacaktır.
                </p>
              </CardHeader>
              <CardContent>
                <ImageUpload
                  images={images}
                  onImagesChange={setImages}
                  maxImages={8}
                />
              </CardContent>
            </Card>

            {/* Varyantlar */}
            <ProductVariants
              variants={variants}
              onVariantsChange={setVariants}
              combinations={variantCombinations}
              onCombinationsChange={setVariantCombinations}
            />
          </div>

          {/* Sağ Kolon - Kategori ve Ayarlar */}
          <div className="space-y-6">
            {/* Kategori */}
            <Card>
              <CardHeader>
                <CardTitle>Kategori *</CardTitle>
              </CardHeader>
              <CardContent>
                <CategorySelect
                  value={formData.categoryId}
                  onValueChange={(value: string) =>
                    setFormData((prev) => ({ ...prev, categoryId: value }))
                  }
                  categories={categories}
                  placeholder="Kategori seçin (zorunlu)"
                />
                {!formData.categoryId && (
                  <p className="text-xs text-red-500 mt-1">
                    Kategori seçimi zorunludur
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Etiketler */}
            <Card>
              <CardHeader>
                <CardTitle>Etiketler *</CardTitle>
                <p className="text-sm text-gray-600">
                  En az bir etiket seçmelisiniz
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(
                    [
                      "NEW",
                      "SALE",
                      "FEATURED",
                      "LIMITED",
                      "BESTSELLER",
                    ] as TagType[]
                  ).map((tag) => (
                    <div key={tag} className="flex items-center space-x-2">
                      <Checkbox
                        id={tag}
                        checked={tags.includes(tag)}
                        onCheckedChange={() => toggleTag(tag)}
                      />
                      <Label htmlFor={tag}>{getTagText(tag)}</Label>
                    </div>
                  ))}
                </div>
                {tags.length === 0 && (
                  <p className="text-xs text-red-500 mt-2">
                    En az bir etiket seçmelisiniz
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Yayın Ayarları */}
            <Card>
              <CardHeader>
                <CardTitle>Yayın Ayarları</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked: boolean | "indeterminate") =>
                      setFormData((prev) => ({ ...prev, isActive: !!checked }))
                    }
                  />
                  <Label htmlFor="isActive">Aktif</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isFeatured"
                    checked={formData.isFeatured}
                    onCheckedChange={(checked: boolean | "indeterminate") =>
                      setFormData((prev) => ({
                        ...prev,
                        isFeatured: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="isFeatured">Öne Çıkan</Label>
                </div>
              </CardContent>
            </Card>

            {/* Kaydet */}
            <Card>
              <CardContent className="pt-6">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    loading ||
                    !formData.title.trim() ||
                    !formData.categoryId ||
                    !formData.price ||
                    !formData.stock ||
                    images.length === 0 ||
                    tags.length === 0
                  }
                >
                  {loading ? "Kaydediliyor..." : "Ürünü Kaydet"}
                </Button>

                {/* Eksik alanlar uyarısı */}
                {(!formData.title.trim() ||
                  !formData.categoryId ||
                  !formData.price ||
                  !formData.stock ||
                  images.length === 0 ||
                  tags.length === 0) && (
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800 font-medium">
                      Eksik alanlar:
                    </p>
                    <ul className="text-xs text-amber-700 mt-1 space-y-1">
                      {!formData.title.trim() && <li>• Ürün adı</li>}
                      {!formData.categoryId && <li>• Kategori seçimi</li>}
                      {!formData.price && <li>• Fiyat</li>}
                      {!formData.stock && <li>• Stok adedi</li>}
                      {images.length === 0 && <li>• En az bir görsel</li>}
                      {tags.length === 0 && <li>• En az bir etiket</li>}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
