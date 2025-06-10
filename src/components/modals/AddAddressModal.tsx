"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, MapPin } from "lucide-react";

interface AddAddressModalProps {
  open: boolean;
  onClose: () => void;
  onAddressAdded: () => void;
}

interface AddressForm {
  title: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  zipCode: string;
  isDefault: boolean;
}

export default function AddAddressModal({
  open,
  onClose,
  onAddressAdded,
}: AddAddressModalProps) {
  const [formData, setFormData] = useState<AddressForm>({
    title: "",
    fullName: "",
    phone: "",
    address: "",
    city: "",
    district: "",
    zipCode: "",
    isDefault: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      isDefault: checked,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (
      !formData.title ||
      !formData.fullName ||
      !formData.phone ||
      !formData.address ||
      !formData.city ||
      !formData.district ||
      !formData.zipCode
    ) {
      setError("Lütfen tüm alanları doldurun");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onAddressAdded();
        onClose();
        // Reset form
        setFormData({
          title: "",
          fullName: "",
          phone: "",
          address: "",
          city: "",
          district: "",
          zipCode: "",
          isDefault: false,
        });
      } else {
        const data = await response.json();
        setError(data.error || "Adres eklenirken bir hata oluştu");
      }
    } catch (error) {
      console.error("Add address error:", error);
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
      setError("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <MapPin className="mr-2 h-5 w-5" />
            Yeni Adres Ekle
          </DialogTitle>
          <DialogDescription>
            Teslimat için yeni bir adres ekleyin
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Adres Başlığı *</Label>
              <Input
                id="title"
                name="title"
                placeholder="Ev, İş, vb."
                value={formData.title}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>
            <div>
              <Label htmlFor="fullName">Ad Soyad *</Label>
              <Input
                id="fullName"
                name="fullName"
                placeholder="Tam adınız"
                value={formData.fullName}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="phone">Telefon *</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="0555 123 45 67"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="address">Açık Adres *</Label>
            <Textarea
              id="address"
              name="address"
              placeholder="Sokak, cadde, mahalle, bina no, daire no"
              value={formData.address}
              onChange={handleInputChange}
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">İl *</Label>
              <Input
                id="city"
                name="city"
                placeholder="İstanbul"
                value={formData.city}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>
            <div>
              <Label htmlFor="district">İlçe *</Label>
              <Input
                id="district"
                name="district"
                placeholder="Kadıköy"
                value={formData.district}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>
            <div>
              <Label htmlFor="zipCode">Posta Kodu *</Label>
              <Input
                id="zipCode"
                name="zipCode"
                placeholder="34000"
                value={formData.zipCode}
                onChange={handleInputChange}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isDefault"
              checked={formData.isDefault}
              onCheckedChange={handleSwitchChange}
              disabled={isLoading}
            />
            <Label htmlFor="isDefault">Varsayılan adres olarak ayarla</Label>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              İptal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Adres Ekle
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
