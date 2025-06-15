"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Edit, Trash2, MapPin, User, Phone } from "lucide-react";
import { toast } from "sonner";

interface Address {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  zipCode: string;
  isDefault: boolean;
}

interface AddressFormData {
  title: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  zipCode: string;
  isDefault: boolean;
}

export default function AddressesPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const [formData, setFormData] = useState<AddressFormData>({
    title: "",
    fullName: "",
    phone: "",
    address: "",
    city: "",
    district: "",
    zipCode: "",
    isDefault: false,
  });

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    fetchAddresses();
  }, [user, router]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/user/addresses");
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
      }
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.fullName ||
      !formData.phone ||
      !formData.address ||
      !formData.city ||
      !formData.district ||
      !formData.zipCode
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setFormLoading(true);
      const url = editingAddress
        ? `/api/user/addresses/${editingAddress.id}`
        : "/api/user/addresses";
      const method = editingAddress ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editingAddress ? "Address updated" : "Address added");
        setIsDialogOpen(false);
        resetForm();
        fetchAddresses();
      } else {
        const error = await response.json();
        toast.error(error.error || "An error occurred");
      }
    } catch (error) {
      console.error("Address save error:", error);
      toast.error("An error occurred");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (addressId: string) => {
    try {
      const response = await fetch(`/api/user/addresses/${addressId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Address deleted");
        fetchAddresses();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete address");
      }
    } catch (error) {
      console.error("Delete address error:", error);
      toast.error("An error occurred");
    }
  };

  const resetForm = () => {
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
    setEditingAddress(null);
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (address: Address) => {
    setFormData({
      title: address.title || "",
      fullName: address.fullName || "",
      phone: address.phone || "",
      address: address.address || "",
      city: address.city || "",
      district: address.district || "",
      zipCode: address.zipCode || "",
      isDefault: address.isDefault || false,
    });
    setEditingAddress(address);
    setIsDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
            ADDRESS BOOK
          </h1>
          <p className="text-gray-600 text-sm tracking-wide">
            Manage your delivery addresses
          </p>
        </div>

        {/* Add Address Button */}
        <div className="mb-8 text-center">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={openAddDialog}
                className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
              >
                <Plus className="mr-2 h-4 w-4" />
                ADD NEW ADDRESS
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-white">
              <DialogHeader>
                <DialogTitle className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                  {editingAddress ? "EDIT ADDRESS" : "ADD NEW ADDRESS"}
                </DialogTitle>
                <DialogDescription className="text-gray-600 text-sm">
                  {editingAddress
                    ? "Update your address information"
                    : "Add a new delivery address"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="title"
                      className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                    >
                      Title
                    </Label>
                    <Input
                      id="title"
                      placeholder="Home, Office, etc."
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="fullName"
                      className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                    >
                      Full Name
                    </Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          fullName: e.target.value,
                        }))
                      }
                      className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="phone"
                    className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                  >
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                    required
                  />
                </div>

                <div>
                  <Label
                    htmlFor="address"
                    className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                  >
                    Address
                  </Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label
                      htmlFor="city"
                      className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                    >
                      City
                    </Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                      className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="district"
                      className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                    >
                      District
                    </Label>
                    <Input
                      id="district"
                      value={formData.district}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                      required
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="zipCode"
                      className="text-sm font-medium text-black tracking-[0.02em] uppercase"
                    >
                      Zip Code
                    </Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          zipCode: e.target.value,
                        }))
                      }
                      className="mt-1 border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isDefault"
                    checked={formData.isDefault}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        isDefault: checked as boolean,
                      }))
                    }
                  />
                  <Label
                    htmlFor="isDefault"
                    className="text-sm text-black tracking-[0.02em] uppercase"
                  >
                    Set as default address
                  </Label>
                </div>

                <div className="flex space-x-4 pt-4">
                  <Button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
                  >
                    {formLoading
                      ? "SAVING..."
                      : editingAddress
                      ? "UPDATE"
                      : "ADD ADDRESS"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                  >
                    CANCEL
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Addresses List */}
        {addresses.length === 0 ? (
          <div className="text-center py-16">
            <MapPin className="mx-auto h-16 w-16 text-gray-300 mb-8" />
            <h2 className="text-2xl font-light text-black mb-4 tracking-[0.05em] uppercase">
              NO ADDRESSES YET
            </h2>
            <p className="text-gray-600 mb-8 text-sm tracking-wide">
              Add your first delivery address to get started
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((address) => (
              <Card
                key={address.id}
                className="border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <CardHeader className="border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                      {address.title}
                    </CardTitle>
                    {address.isDefault && (
                      <Badge className="bg-black text-white text-xs tracking-[0.05em] uppercase">
                        DEFAULT
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-black font-medium">
                        {address.fullName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-black">{address.phone}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                      <div className="text-black">
                        <p>{address.address}</p>
                        <p className="text-sm text-gray-600">
                          {address.district}, {address.city} {address.zipCode}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(address)}
                      className="flex-1 border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                    >
                      <Edit className="mr-2 h-3 w-3" />
                      EDIT
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-gray-200 text-red-600 hover:bg-red-50 tracking-[0.05em] uppercase"
                        >
                          <Trash2 className="mr-2 h-3 w-3" />
                          DELETE
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-white">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-black tracking-[0.05em] uppercase">
                            DELETE ADDRESS
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-gray-600">
                            Are you sure you want to delete this address? This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase">
                            CANCEL
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(address.id)}
                            className="bg-red-600 text-white hover:bg-red-700 tracking-[0.05em] uppercase"
                          >
                            DELETE
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
