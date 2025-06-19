"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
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
  Check,
  ChevronRight,
  Building2,
  Truck,
  Banknote,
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
  const [currentStep, setCurrentStep] = useState(1);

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
          const newestAddress = data.addresses[data.addresses.length - 1];
          setSelectedAddress(newestAddress.id);
        } else if (!selectedAddress) {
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
    return `₺${amount.toLocaleString("tr-TR")}`;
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
        const result = await response.json();
        clearCart();
        router.push(`/orders/${result.order.id}/success`);
      } else {
        const error = await response.json();
        alert(error.message || "Sipariş oluşturulurken bir hata oluştu");
      }
    } catch (error) {
      console.error("Order creation failed:", error);
      alert("Sipariş oluşturulurken bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  const stepTitles = {
    1: "SHIPPING ADDRESS",
    2: "PAYMENT METHOD",
    3: "REVIEW ORDER",
  };

  const selectedAddressData = addresses.find(
    (addr) => addr.id === selectedAddress
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-light tracking-wider uppercase text-black mb-2">
            SECURE CHECKOUT
          </h1>
          <p className="text-gray-600 text-sm">
            Complete your order in just a few simple steps
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center space-x-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`
                  flex items-center justify-center w-10 h-10 rounded-full border-2 
                  transition-all duration-200
                  ${
                    currentStep >= step
                      ? "border-black bg-black text-white"
                      : "border-gray-300 bg-white text-gray-400"
                  }
                `}
                >
                  {currentStep > step ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-medium">{step}</span>
                  )}
                </div>
                {step < 3 && (
                  <div
                    className={`
                    w-16 h-0.5 ml-4
                    ${currentStep > step ? "bg-black" : "bg-gray-300"}
                  `}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8 text-black">
            {/* Step 1: Shipping Address */}
            <div className="bg-white border border-gray-200 rounded-none">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium tracking-wider uppercase">
                    1. SHIPPING ADDRESS
                  </h2>
                  {currentStep > 1 && selectedAddressData && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentStep(1)}
                      className="text-xs uppercase tracking-wider"
                    >
                      CHANGE
                    </Button>
                  )}
                </div>
              </div>

              {currentStep === 1 ? (
                <div className="p-6">
                  <div className="space-y-4">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className={`
                          border border-gray-200 p-4 cursor-pointer transition-all
                          ${
                            selectedAddress === address.id
                              ? "border-black bg-gray-50"
                              : "hover:border-gray-400"
                          }
                        `}
                        onClick={() => setSelectedAddress(address.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <div
                              className={`
                              w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center
                              ${
                                selectedAddress === address.id
                                  ? "border-black bg-black"
                                  : "border-gray-300"
                              }
                            `}
                            >
                              {selectedAddress === address.id && (
                                <Check className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-medium text-black uppercase tracking-wide text-sm">
                                {address.title}
                              </h3>
                              <p className="text-sm text-gray-900 mt-1">
                                {address.fullName}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                {address.address}, {address.district},{" "}
                                {address.city} {address.zipCode}
                              </p>
                              <p className="text-sm text-gray-600">
                                {address.phone}
                              </p>
                              {address.isDefault && (
                                <span className="inline-block mt-2 px-2 py-1 bg-black text-white text-xs uppercase tracking-wider">
                                  DEFAULT
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Add New Address */}
                    <button
                      onClick={() => setShowAddAddressModal(true)}
                      className="w-full border-2 border-dashed border-gray-300 p-4 hover:border-gray-400 transition-colors group"
                    >
                      <div className="flex items-center justify-center space-x-2 text-gray-600 group-hover:text-gray-800">
                        <Plus className="w-5 h-5" />
                        <span className="text-sm font-medium uppercase tracking-wider">
                          ADD NEW ADDRESS
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={() => setCurrentStep(2)}
                      disabled={!selectedAddress}
                      className="px-8 py-3 bg-black text-white hover:bg-gray-800 text-sm uppercase tracking-wider"
                    >
                      CONTINUE TO PAYMENT
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                selectedAddressData && (
                  <div className="p-6">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <h3 className="font-medium text-black uppercase tracking-wide text-sm">
                          {selectedAddressData.title}
                        </h3>
                        <p className="text-sm text-gray-900 mt-1">
                          {selectedAddressData.fullName}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {selectedAddressData.address},{" "}
                          {selectedAddressData.district},{" "}
                          {selectedAddressData.city}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Step 2: Payment Method */}
            <div className="bg-white border border-gray-200 rounded-none">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium tracking-wider uppercase">
                    2. PAYMENT METHOD
                  </h2>
                  {currentStep > 2 && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => setCurrentStep(2)}
                      className="text-xs uppercase tracking-wider"
                    >
                      CHANGE
                    </Button>
                  )}
                </div>
              </div>

              {currentStep === 2 ? (
                <div className="p-6">
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={setPaymentMethod}
                  >
                    <div className="space-y-4">
                      {/* Credit Card */}
                      <div
                        className={`
                        border border-gray-200 p-4 transition-all
                        ${
                          paymentMethod === "credit-card"
                            ? "border-black"
                            : "hover:border-gray-400"
                        }
                      `}
                      >
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem
                            value="credit-card"
                            id="credit-card"
                          />
                          <CreditCard className="w-5 h-5 text-gray-600" />
                          <Label
                            htmlFor="credit-card"
                            className="text-sm font-medium uppercase tracking-wider"
                          >
                            CREDIT / DEBIT CARD
                          </Label>
                        </div>
                      </div>
                    </div>
                  </RadioGroup>

                  {/* Credit Card Form */}
                  {paymentMethod === "credit-card" && (
                    <div className="mt-6 p-4 border border-gray-200">
                      <h3 className="text-sm font-medium uppercase tracking-wider mb-4">
                        CARD DETAILS
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <Label
                            htmlFor="cardHolder"
                            className="text-xs uppercase tracking-wider"
                          >
                            CARDHOLDER NAME
                          </Label>
                          <Input
                            id="cardHolder"
                            placeholder="John Doe"
                            value={cardForm.cardHolder}
                            onChange={(e) =>
                              handleCardInputChange(
                                "cardHolder",
                                e.target.value
                              )
                            }
                            className="mt-1 border-gray-300 focus:border-black"
                          />
                        </div>
                        <div>
                          <Label
                            htmlFor="cardNumber"
                            className="text-xs uppercase tracking-wider"
                          >
                            CARD NUMBER
                          </Label>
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
                            className="mt-1 border-gray-300 focus:border-black"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label
                              htmlFor="expiryDate"
                              className="text-xs uppercase tracking-wider"
                            >
                              EXPIRY DATE
                            </Label>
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
                              className="mt-1 border-gray-300 focus:border-black"
                            />
                          </div>
                          <div>
                            <Label
                              htmlFor="cvv"
                              className="text-xs uppercase tracking-wider"
                            >
                              CVV
                            </Label>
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
                              className="mt-1 border-gray-300 focus:border-black"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Payment Method Info */}
                  {paymentMethod === "bank-transfer" && (
                    <div className="mt-6 p-4 border border-blue-200 bg-blue-50">
                      <h4 className="font-medium text-blue-900 mb-2 text-sm uppercase tracking-wider">
                        BANK DETAILS
                      </h4>
                      <div className="text-sm text-blue-800 space-y-1">
                        <p className="font-medium">Garanti Bankası</p>
                        <p>IBAN: TR12 3456 7890 1234 5678 9012 34</p>
                        <p>Account Holder: NextTicaret Ltd. Şti.</p>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "cash-on-delivery" && (
                    <div className="mt-6 p-4 border border-green-200 bg-green-50">
                      <p className="text-sm text-green-800">
                        Pay with cash when your order is delivered. An
                        additional ₺5 service fee applies.
                      </p>
                    </div>
                  )}

                  <div className="mt-6 flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(1)}
                      className="px-6 py-3 text-sm uppercase tracking-wider"
                    >
                      BACK
                    </Button>
                    <Button
                      onClick={() => setCurrentStep(3)}
                      className="px-8 py-3 bg-black text-white hover:bg-gray-800 text-sm uppercase tracking-wider"
                    >
                      REVIEW ORDER
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : currentStep > 2 ? (
                <div className="p-6">
                  <div className="flex items-center space-x-3">
                    {paymentMethod === "credit-card" && (
                      <CreditCard className="w-5 h-5 text-gray-400" />
                    )}
                    {paymentMethod === "bank-transfer" && (
                      <Building2 className="w-5 h-5 text-gray-400" />
                    )}
                    {paymentMethod === "cash-on-delivery" && (
                      <Banknote className="w-5 h-5 text-gray-400" />
                    )}
                    <span className="text-sm font-medium uppercase tracking-wider">
                      {paymentMethod === "credit-card" && "CREDIT / DEBIT CARD"}
                      {paymentMethod === "bank-transfer" && "BANK TRANSFER"}
                      {paymentMethod === "cash-on-delivery" &&
                        "CASH ON DELIVERY"}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Step 3: Order Notes */}
            {currentStep === 3 && (
              <div className="bg-white border border-gray-200 rounded-none">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-lg font-medium tracking-wider uppercase">
                    3. ORDER NOTES (OPTIONAL)
                  </h2>
                </div>
                <div className="p-6">
                  <Textarea
                    placeholder="Special instructions for your order..."
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    rows={3}
                    className="border-gray-300 focus:border-black"
                  />

                  <div className="mt-6 flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentStep(2)}
                      className="px-6 py-3 text-sm uppercase tracking-wider"
                    >
                      BACK
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1 text-black">
            <div className="bg-white border border-gray-200 rounded-none sticky top-4">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-medium tracking-wider uppercase">
                  ORDER SUMMARY
                </h2>
              </div>

              <div className="p-6">
                {/* Order Items */}
                <div className="space-y-4 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3">
                      <div className="w-16 h-16 relative bg-gray-100 rounded-sm overflow-hidden">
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
                        <p className="text-sm font-medium text-black uppercase tracking-wide">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Qty: {item.quantity} × {formatCurrency(item.price)}
                        </p>
                        {item.variantInfo &&
                          Object.entries(item.variantInfo).map(
                            ([key, value]) => (
                              <p key={key} className="text-xs text-gray-500">
                                {key}: {value}
                              </p>
                            )
                          )}
                      </div>
                      <p className="text-sm font-medium text-black">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <Separator className="my-6" />

                {/* Price Breakdown */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Subtotal ({totalItems} items)
                    </span>
                    <span className="font-medium">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium text-green-600">FREE</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}

                  {paymentMethod === "cash-on-delivery" && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Cash on Delivery Fee
                      </span>
                      <span className="font-medium">{formatCurrency(5)}</span>
                    </div>
                  )}

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span className="uppercase tracking-wider">TOTAL</span>
                    <span>
                      {formatCurrency(
                        total + (paymentMethod === "cash-on-delivery" ? 5 : 0)
                      )}
                    </span>
                  </div>
                </div>

                {/* Place Order Button */}
                {currentStep === 3 && (
                  <Button
                    className="w-full mt-6 bg-black text-white hover:bg-gray-800 py-4 text-sm uppercase tracking-wider"
                    onClick={handlePlaceOrder}
                    disabled={isLoading || !selectedAddress}
                  >
                    {isLoading ? (
                      "PROCESSING ORDER..."
                    ) : (
                      <>
                        <Lock className="mr-2 h-4 w-4" />
                        COMPLETE ORDER
                      </>
                    )}
                  </Button>
                )}

                <div className="flex items-center justify-center mt-4 text-xs text-gray-500">
                  <Lock className="mr-1 h-3 w-3" />
                  SECURE PAYMENT PROTECTED
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Address Modal */}
        <AddAddressModal
          open={showAddAddressModal}
          onClose={() => setShowAddAddressModal(false)}
          onAddressAdded={() => {
            fetchAddresses(true);
          }}
        />
      </div>
    </div>
  );
}
