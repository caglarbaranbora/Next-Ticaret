"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Calendar,
  ShoppingBag,
  MapPin,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import ChangePasswordCard from "@/components/profile/ChangePasswordCard";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });
  const router = useRouter();

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setLoading(true);
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        updateUser(data.user);
        toast.success("Profil güncellendi");
        setIsEditing(false);
      } else {
        const error = await response.json();
        toast.error(error.error || "Profil güncellenemedi");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error("Bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });
    }
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" />
            Profil Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Ad Soyad</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="flex space-x-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "Kaydediliyor..." : "Kaydet"}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  İptal
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-600">Ad Soyad</Label>
                  <p className="font-medium">{user.name}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">E-posta</Label>
                  <div className="flex items-center space-x-2">
                    <p className="font-medium">{user.email}</p>
                    <Badge
                      variant={user.emailVerified ? "default" : "destructive"}
                    >
                      {user.emailVerified ? "Doğrulandı" : "Doğrulanmadı"}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button onClick={() => setIsEditing(true)}>Düzenle</Button>
                {!user.emailVerified && (
                  <Button variant="outline">E-posta Doğrula</Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mail className="mr-2 h-5 w-5" />
            Hesap Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-600">Hesap Türü</Label>
              <p className="font-medium">
                {user.role === "ADMIN" ? "Yönetici" : "Müşteri"}
              </p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Üyelik Tarihi</Label>
              <p className="font-medium">
                {new Date(user.createdAt).toLocaleDateString("tr-TR")}
              </p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Son Giriş</Label>
              <p className="font-medium">
                {user.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleDateString("tr-TR")
                  : "Bilinmiyor"}
              </p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Hesap Durumu</Label>
              <Badge variant={user.isActive ? "default" : "destructive"}>
                {user.isActive ? "Aktif" : "Pasif"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push("/orders")}
        >
          <CardContent className="p-6 text-center">
            <ShoppingBag className="mx-auto h-8 w-8 text-blue-600 mb-2" />
            <h3 className="font-medium text-gray-900">Siparişlerim</h3>
            <p className="text-sm text-gray-600">Tüm siparişlerimi görüntüle</p>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push("/profile/addresses")}
        >
          <CardContent className="p-6 text-center">
            <MapPin className="mx-auto h-8 w-8 text-green-600 mb-2" />
            <h3 className="font-medium text-gray-900">Adreslerim</h3>
            <p className="text-sm text-gray-600">Teslimat adreslerimi yönet</p>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push("/profile/settings")}
        >
          <CardContent className="p-6 text-center">
            <Settings className="mx-auto h-8 w-8 text-purple-600 mb-2" />
            <h3 className="font-medium text-gray-900">Ayarlar</h3>
            <p className="text-sm text-gray-600">Hesap ayarlarını düzenle</p>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => router.push("/profile/activity")}
        >
          <CardContent className="p-6 text-center">
            <Calendar className="mx-auto h-8 w-8 text-orange-600 mb-2" />
            <h3 className="font-medium text-gray-900">Aktiviteler</h3>
            <p className="text-sm text-gray-600">Hesap aktivitelerimi gör</p>
          </CardContent>
        </Card>
      </div>

      {/* Şifre Değiştirme */}
      <ChangePasswordCard />
    </div>
  );
}
