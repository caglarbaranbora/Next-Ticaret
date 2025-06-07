"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
}

export default function NewCategoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
    parentId: "",
    isActive: true,
    sortOrder: 0,
    metaTitle: "",
    metaDescription: "",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    // Auto-generate slug from name
    if (formData.name) {
      const slug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      setFormData((prev) => ({ ...prev, slug }));
    }
  }, [formData.name]);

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

    if (!formData.name.trim()) {
      toast.error("Kategori adı zorunludur");
      return;
    }

    if (!formData.slug.trim()) {
      toast.error("URL slug zorunludur");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          parentId: formData.parentId || null,
        }),
      });

      if (res.ok) {
        toast.success("Kategori başarıyla oluşturuldu");
        router.push("/admin/categories");
      } else {
        const error = await res.json();
        toast.error(error.message || "Kategori oluşturulurken hata oluştu");
      }
    } catch (error) {
      console.error("Create category error:", error);
      toast.error("Kategori oluşturulurken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  // Parent kategorileri filtrele (sadece ana kategoriler ve alt kategoriler)
  const parentCategories = categories.filter(cat => !cat.parentId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/categories">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yeni Kategori</h1>
          <p className="text-gray-600">Yeni bir kategori oluşturun</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol taraf - Ana bilgiler */}
        <div className="lg:col-span-2 space-y-6">
          {/* Temel Bilgiler */}
          <Card>
            <CardHeader>
              <CardTitle>Temel Bilgiler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Kategori Adı *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Örn: Erkek Üst Giyim"
                  required
                />
              </div>

              <div>
                <Label htmlFor="slug">URL Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="erkek-ust-giyim"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  URL'de görünecek isim (otomatik oluşturulur)
                </p>
              </div>

              <div>
                <Label htmlFor="description">Açıklama</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Kategori açıklaması..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="image">Kategori Görseli (URL)</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, image: e.target.value }))
                  }
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </CardContent>
          </Card>

          {/* SEO Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle>SEO Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="metaTitle">Meta Başlık</Label>
                <Input
                  id="metaTitle"
                  value={formData.metaTitle}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, metaTitle: e.target.value }))
                  }
                  placeholder="SEO için sayfa başlığı"
                />
              </div>

              <div>
                <Label htmlFor="metaDescription">Meta Açıklama</Label>
                <Textarea
                  id="metaDescription"
                  value={formData.metaDescription}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, metaDescription: e.target.value }))
                  }
                  placeholder="SEO için sayfa açıklaması"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sağ taraf - Ayarlar */}
        <div className="space-y-6">
          {/* Kategori Ayarları */}
          <Card>
            <CardHeader>
              <CardTitle>Kategori Ayarları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="parentId">Üst Kategori</Label>
                <Select
                  value={formData.parentId}
                  onValueChange={(value: string) =>
                    setFormData((prev) => ({ ...prev, parentId: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Üst kategori seçin (opsiyonel)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Ana Kategori</SelectItem>
                    {parentCategories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Boş bırakırsanız ana kategori olur
                </p>
              </div>

              <div>
                <Label htmlFor="sortOrder">Sıralama</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))
                  }
                  placeholder="0"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Küçük sayılar önce görünür
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData((prev) => ({ ...prev, isActive: !!checked }))
                  }
                />
                <Label htmlFor="isActive">Aktif</Label>
              </div>
            </CardContent>
          </Card>

          {/* Kaydet */}
          <Card>
            <CardContent className="pt-6">
              <Button
                type="submit"
                className="w-full"
                disabled={loading || !formData.name.trim() || !formData.slug.trim()}
              >
                {loading ? "Kaydediliyor..." : "Kategoriyi Kaydet"}
              </Button>

              {(!formData.name.trim() || !formData.slug.trim()) && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800 font-medium">
                    Eksik alanlar:
                  </p>
                  <ul className="text-xs text-amber-700 mt-1 space-y-1">
                    {!formData.name.trim() && <li>• Kategori adı</li>}
                    {!formData.slug.trim() && <li>• URL slug</li>}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
} 