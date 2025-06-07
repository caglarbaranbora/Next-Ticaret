"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { Checkbox } from "@/components/ui/checkbox";

import { ArrowLeft, Plus, X } from "lucide-react";
import Link from "next/link";
import { TagType } from "@/types/admin";

import CategorySelect from "@/components/admin/category-select";
import { VariantOption, CreateVariantCombinationData, ProductVariant, ProductVariantCombination } from "@/types/product";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  stock: number;
  sku?: string;
  categoryId: string;
  images: string[];
  tags: TagType[];
  isActive: boolean;
  isFeatured: boolean;
  variants?: ProductVariant[];
  variantCombinations?: ProductVariantCombination[];
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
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
    fetchProduct();
  }, [productId]);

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
    }
  };

  const fetchProduct = async () => {
    try {
      setLoadingProduct(true);
      const res = await fetch(`/api/admin/products/${productId}`);
      if (res.ok) {
        const data = await res.json();
        const product = data.product;

        setFormData({
          title: product.title,
          slug: product.slug,
          description: product.description || "",
          price: product.price.toString(),
          comparePrice: product.comparePrice
            ? product.comparePrice.toString()
            : "",
          stock: product.stock.toString(),
          sku: product.sku || "",
          categoryId: product.categoryId,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
        });

        setImages(product.images || []);
        setTags(product.tags || []);

        // Varyantları ve kombinasyonları boş bırakıyoruz - bunlar ayrı arayüzde düzenlenecek
        // İleride daha gelişmiş düzenleme ekleyebiliriz
      } else {
        alert("Ürün bulunamadı");
        router.push("/admin/products");
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
      alert("Ürün yüklenirken hata oluştu");
    } finally {
      setLoadingProduct(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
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

      if (res.ok) {
        router.push("/admin/products");
      } else {
        const error = await res.json();
        alert(error.error || "Ürün güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Update product error:", error);
      alert("Ürün güncellenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const addImage = () => {
    if (newImageUrl.trim()) {
      setImages((prev) => [...prev, newImageUrl.trim()]);
      setNewImageUrl("");
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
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

  if (loadingProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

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
          <h1 className="text-3xl font-bold text-gray-900">Ürün Düzenle</h1>
          <p className="text-gray-600">Ürün bilgilerini güncelleyin</p>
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
                <CardTitle>Ürün Görselleri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Görsel URL'si girin"
                  />
                  <Button type="button" onClick={addImage} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
                          alt={`Ürün görseli ${index + 1}`}
                          className="w-full h-32 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Varyantlar - Şimdilik devre dışı */}
            {/* 
            <ProductVariants
              variants={variants}
              onVariantsChange={setVariants}
              combinations={variantCombinations}
              onCombinationsChange={setVariantCombinations}
            />
            */}
            <Card>
              <CardHeader>
                <CardTitle>Varyant Düzenleme</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Varyant düzenleme özelliği yakında eklenecek. Şimdilik yeni ürün oluştururken varyantları ekleyebilirsiniz.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sağ Kolon - Kategori ve Ayarlar */}
          <div className="space-y-6">
            {/* Kategori */}
            <Card>
              <CardHeader>
                <CardTitle>Kategori</CardTitle>
              </CardHeader>
              <CardContent>
                <CategorySelect
                  value={formData.categoryId}
                  onValueChange={(value: string) =>
                    setFormData((prev) => ({ ...prev, categoryId: value }))
                  }
                  categories={categories}
                  placeholder="Kategori seçin"
                />
              </CardContent>
            </Card>

            {/* Etiketler */}
            <Card>
              <CardHeader>
                <CardTitle>Etiketler</CardTitle>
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

            {/* Güncelle */}
            <Card>
              <CardContent className="pt-6">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Güncelleniyor..." : "Ürünü Güncelle"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
