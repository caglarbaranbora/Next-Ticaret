"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  CreditCard,
  MapPin,
  ShoppingCart,
  Lock,
  AlertCircle,
  Plus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import AddAddressModal from "@/components/modals/AddAddressModal";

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

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    items,
    getTotalItems,
    getSubtotal,
    getDiscountAmount,
    getTotal,
    appliedCoupon,
    clearCart,
  } = useCartStore();

  const totalItems = getTotalItems();
  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const total = getTotal();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState("credit-card");
  const [isLoading, setIsLoading] = useState(false);
  const [orderNotes, setOrderNotes] = useState("");
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);

  // Credit card form
  const [cardForm, setCardForm] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardHolder: "",
  });

  useEffect(() => {
    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }

    if (items.length === 0) {
      router.push("/cart");
      return;
    }

    fetchAddresses();
  }, [user, items, router]);

  const fetchAddresses = async (selectNewest = false) => {
    try {
      const response = await fetch("/api/addresses");
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses);

        if (selectNewest && data.addresses.length > 0) {
          // Yeni eklenen adresi seç (en son eklenen)
          const newestAddress = data.addresses[data.addresses.length - 1];
          setSelectedAddress(newestAddress.id);
        } else if (!selectedAddress) {
          // Select default address if no address is selected
          const defaultAddress = data.addresses.find(
            (addr: Address) => addr.isDefault
          );
          if (defaultAddress) {
            setSelectedAddress(defaultAddress.id);
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const handleCardInputChange = (field: string, value: string) => {
    setCardForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(" ");
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      alert("Lütfen bir teslimat adresi seçin");
      return;
    }

    if (paymentMethod === "credit-card") {
      if (
        !cardForm.cardNumber ||
        !cardForm.expiryDate ||
        !cardForm.cvv ||
        !cardForm.cardHolder
      ) {
        alert("Lütfen kredi kartı bilgilerini eksiksiz doldurun");
        return;
      }
    }

    try {
      setIsLoading(true);

      const orderData = {
        addressId: selectedAddress,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          title: item.title,
          image: item.image,
          sku: item.sku,
        })),
        subtotal,
        discountAmount,
        total,
        couponCode: appliedCoupon?.code,
        notes: orderNotes,
        paymentData:
          paymentMethod === "credit-card"
            ? {
                cardNumber: cardForm.cardNumber.replace(/\s/g, ""),
                expiryDate: cardForm.expiryDate,
                cvv: cardForm.cvv,
                cardHolder: cardForm.cardHolder,
              }
            : null,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const data = await response.json();
        clearCart();
        router.push(`/orders/${data.order.id}/success`);
      } else {
        const error = await response.json();
        alert(error.error || "Sipariş oluşturulamadı");
      }
    } catch (error) {
      console.error("Place order error:", error);
      alert("Sipariş oluşturulurken bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <ShoppingCart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Sepetiniz Boş
            </h1>
            <p className="text-gray-600 mb-8">
              Ödeme yapabilmek için sepetinizde ürün bulunmalıdır
            </p>
            <Button asChild>
              <Link href="/products">Ürünleri İncele</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ödeme</h1>
          <p className="text-gray-600">Siparişinizi tamamlayın</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="mr-2 h-5 w-5" />
                  Teslimat Adresi
                </CardTitle>
              </CardHeader>
              <CardContent>
                {addresses.length > 0 ? (
                  <RadioGroup
                    value={selectedAddress}
                    onValueChange={setSelectedAddress}
                  >
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className="flex items-start space-x-3"
                      >
                        <RadioGroupItem
                          value={address.id}
                          id={address.id}
                          className="mt-1"
                        />
                        <Label
                          htmlFor={address.id}
                          className="flex-1 cursor-pointer"
                        >
                          <div className="border rounded-lg p-4 hover:bg-gray-50">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">
                                {address.title}
                              </span>
                              {address.isDefault && (
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                  Varsayılan
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              {address.fullName} - {address.phone}
                            </p>
                            <p className="text-sm text-gray-600">
                              {address.address}, {address.district}/
                              {address.city} {address.zipCode}
                            </p>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <div className="text-center py-8">
                    <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-4">
                      Kayıtlı adresiniz bulunmuyor
                    </p>
                    <Button onClick={() => setShowAddAddressModal(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Adres Ekle
                    </Button>
                  </div>
                )}

                {/* Adres ekle butonu - varolan adresler varsa da göster */}
                {addresses.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={() => setShowAddAddressModal(true)}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Yeni Adres Ekle
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Ödeme Yöntemi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="credit-card" id="credit-card" />
                    <Label htmlFor="credit-card">Kredi Kartı</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="bank-transfer" id="bank-transfer" />
                    <Label htmlFor="bank-transfer">Havale/EFT</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem
                      value="cash-on-delivery"
                      id="cash-on-delivery"
                    />
                    <Label htmlFor="cash-on-delivery">Kapıda Ödeme</Label>
                  </div>
                </RadioGroup>

                {paymentMethod === "credit-card" && (
                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cardNumber">Kart Numarası</Label>
                        <Input
                          id="cardNumber"
                          placeholder="1234 5678 9012 3456"
                          value={cardForm.cardNumber}
                          onChange={(e) =>
                            handleCardInputChange(
                              "cardNumber",
                              formatCardNumber(e.target.value)
                            )
                          }
                          maxLength={19}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cardHolder">Kart Sahibi</Label>
                        <Input
                          id="cardHolder"
                          placeholder="Ad Soyad"
                          value={cardForm.cardHolder}
                          onChange={(e) =>
                            handleCardInputChange(
                              "cardHolder",
                              e.target.value.toUpperCase()
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiryDate">Son Kullanma</Label>
                        <Input
                          id="expiryDate"
                          placeholder="MM/YY"
                          value={cardForm.expiryDate}
                          onChange={(e) =>
                            handleCardInputChange(
                              "expiryDate",
                              formatExpiryDate(e.target.value)
                            )
                          }
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          placeholder="123"
                          value={cardForm.cvv}
                          onChange={(e) =>
                            handleCardInputChange(
                              "cvv",
                              e.target.value.replace(/\D/g, "")
                            )
                          }
                          maxLength={4}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "bank-transfer" && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">
                      Banka Bilgileri
                    </h4>
                    <p className="text-sm text-blue-800">
                      Garanti Bankası
                      <br />
                      IBAN: TR12 3456 7890 1234 5678 9012 34
                      <br />
                      Hesap Sahibi: NextTicaret Ltd. Şti.
                    </p>
                  </div>
                )}

                {paymentMethod === "cash-on-delivery" && (
                  <div className="mt-6 p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-800">
                      Siparişiniz kapınıza geldiğinde nakit olarak ödeme
                      yapabilirsiniz. Kapıda ödeme için 5₺ ek ücret
                      alınmaktadır.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Sipariş Notları (Opsiyonel)</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Siparişiniz hakkında özel notlarınız..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  rows={3}
                />
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Sipariş Özeti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Order Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3">
                      <div className="w-12 h-12 relative bg-gray-100 rounded overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <ShoppingCart className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-gray-500">
                          {item.quantity} x {formatCurrency(item.price)}
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Ara Toplam ({totalItems} ürün)</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>İndirim</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Kargo</span>
                    <span className="text-green-600">Ücretsiz</span>
                  </div>

                  {paymentMethod === "cash-on-delivery" && (
                    <div className="flex justify-between">
                      <span>Kapıda Ödeme Ücreti</span>
                      <span>{formatCurrency(5)}</span>
                    </div>
                  )}

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Toplam</span>
                    <span>
                      {formatCurrency(
                        total + (paymentMethod === "cash-on-delivery" ? 5 : 0)
                      )}
                    </span>
                  </div>
                </div>

                {/* Place Order Button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={isLoading || !selectedAddress}
                >
                  {isLoading ? (
                    "Sipariş Oluşturuluyor..."
                  ) : (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      Siparişi Tamamla
                    </>
                  )}
                </Button>

                <div className="flex items-center justify-center text-xs text-gray-500">
                  <Lock className="mr-1 h-3 w-3" />
                  Güvenli ödeme
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Add Address Modal */}
        <AddAddressModal
          open={showAddAddressModal}
          onClose={() => setShowAddAddressModal(false)}
          onAddressAdded={() => {
            fetchAddresses(true); // Yeni eklenen adresi seç
          }}
        />
      </div>
    </div>
  );
}
