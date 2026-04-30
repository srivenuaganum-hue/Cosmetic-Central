import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, CreditCard, Lock, Truck, AlertCircle } from "lucide-react";
import { SiVisa, SiMastercard, SiAmericanexpress, SiDiscover } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatPrice, calcDiscountedPrice } from "@/lib/format";
import { detectCardType, formatCardNumber, formatExpiry, isValidLuhn, isValidExpiry, isValidCvc } from "@/lib/card";
import type { CartItemWithProduct, Address, Order } from "@shared/schema";

export default function Checkout() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  const params = useMemo(() => new URLSearchParams(location.includes("?") ? location.split("?")[1] : ""), [location]);
  const couponCode = params.get("coupon");
  const discountAmount = parseFloat(params.get("discount") || "0");

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExp, setCardExp] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("123");
  const [cardErrors, setCardErrors] = useState<{ number?: string; exp?: string; cvc?: string }>({});

  const [address, setAddress] = useState({
    fullName: user?.fullName ?? "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });

  const { data: items = [] } = useQuery<CartItemWithProduct[]>({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const { data: savedAddresses = [] } = useQuery<Address[]>({
    queryKey: ["/api/addresses"],
    enabled: !!user,
  });

  useEffect(() => {
    if (savedAddresses.length > 0 && !address.addressLine1) {
      const def = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
      setAddress({
        fullName: def.fullName,
        phone: def.phone,
        addressLine1: def.addressLine1,
        addressLine2: def.addressLine2 ?? "",
        city: def.city,
        state: def.state,
        postalCode: def.postalCode,
        country: def.country,
      });
    }
  }, [savedAddresses]);

  const subtotal = items.reduce((sum, item) => {
    const base = parseFloat(item.product.basePrice);
    const adj = item.variant ? parseFloat(item.variant.priceAdjustment) : 0;
    const unit = item.product.discountPercentage > 0
      ? calcDiscountedPrice(base + adj, item.product.discountPercentage)
      : base + adj;
    return sum + unit * item.quantity;
  }, 0);
  const shipping = subtotal > 50 ? 0 : 8;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax - discountAmount;

  const cardType = detectCardType(cardNumber);
  const validateCard = () => {
    const errs: typeof cardErrors = {};
    if (paymentMethod === "card") {
      if (!isValidLuhn(cardNumber)) errs.number = "Card number doesn't look right";
      if (!isValidExpiry(cardExp)) errs.exp = "Invalid or expired";
      if (!isValidCvc(cardCvc, cardType)) errs.cvc = cardType === "amex" ? "4 digits required" : "3 digits required";
    }
    setCardErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const placeOrder = useMutation({
    mutationFn: async () => {
      if (!validateCard()) throw new Error("Please fix the card details and try again");
      const orderItems = items.map((item) => {
        const base = parseFloat(item.product.basePrice);
        const adj = item.variant ? parseFloat(item.variant.priceAdjustment) : 0;
        const unit = item.product.discountPercentage > 0
          ? calcDiscountedPrice(base + adj, item.product.discountPercentage)
          : base + adj;
        return {
          productId: item.product.id,
          variantId: item.variant?.id ?? null,
          vendorId: item.product.vendorId,
          productName: item.product.name,
          variantName: item.variant?.name ?? null,
          productImage: item.product.primaryImage,
          quantity: item.quantity,
          unitPrice: unit.toFixed(2),
          totalPrice: (unit * item.quantity).toFixed(2),
        };
      });

      const r = await apiRequest("POST", "/api/orders", {
        order: {
          subtotal: subtotal.toFixed(2),
          tax: tax.toFixed(2),
          shippingCost: shipping.toFixed(2),
          discount: discountAmount.toFixed(2),
          total: total.toFixed(2),
          paymentMethod: paymentMethod === "card" ? "Credit Card" : paymentMethod,
          shippingAddress: address,
        },
        items: orderItems,
      });
      return r.json() as Promise<Order>;
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setLocation(`/orders/${order.id}?confirmed=true`);
    },
    onError: (e: Error) => toast({ title: "Order failed", description: e.message, variant: "destructive" }),
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <h1 className="font-serif text-2xl font-bold mb-4">Sign in to checkout</h1>
        <Link href="/auth"><Button>Sign in</Button></Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <h1 className="font-serif text-2xl font-bold mb-4">Your bag is empty</h1>
        <Link href="/products"><Button>Continue shopping</Button></Link>
      </div>
    );
  }

  const addressValid = address.fullName && address.phone && address.addressLine1 && address.city && address.state && address.postalCode;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <SEO title="Checkout" description="Complete your order securely on Cosmetic Center." />
      <h1 className="font-serif text-3xl md:text-4xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-[1fr,400px] gap-8">
        <div className="space-y-6">
          {/* Step 1: Shipping */}
          <Card data-testid="card-shipping">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 1 ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                    {step > 1 ? <Check className="w-4 h-4" /> : "1"}
                  </div>
                  <h3 className="font-semibold">Shipping address</h3>
                </div>
                {step > 1 && (
                  <Button variant="ghost" size="sm" onClick={() => setStep(1)}>Edit</Button>
                )}
              </div>
              {step === 1 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label>Full name</Label>
                    <Input value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} data-testid="input-full-name" />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} data-testid="input-phone" />
                  </div>
                  <div>
                    <Label>Country</Label>
                    <Input value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} data-testid="input-country" />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Address line 1</Label>
                    <Input value={address.addressLine1} onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })} data-testid="input-address1" />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Address line 2 (optional)</Label>
                    <Input value={address.addressLine2} onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })} data-testid="input-address2" />
                  </div>
                  <div>
                    <Label>City</Label>
                    <Input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} data-testid="input-city" />
                  </div>
                  <div>
                    <Label>State</Label>
                    <Input value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} data-testid="input-state" />
                  </div>
                  <div>
                    <Label>Postal code</Label>
                    <Input value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} data-testid="input-postal" />
                  </div>
                  <div className="md:col-span-2 mt-2">
                    <Button onClick={() => setStep(2)} disabled={!addressValid} className="w-full md:w-auto" data-testid="button-continue-shipping">
                      Continue to payment
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  <p>{address.fullName} · {address.phone}</p>
                  <p>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ""}</p>
                  <p>{address.city}, {address.state} {address.postalCode}, {address.country}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Payment */}
          <Card data-testid="card-payment">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 2 ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {step > 2 ? <Check className="w-4 h-4" /> : "2"}
                </div>
                <h3 className="font-semibold">Payment method</h3>
              </div>
              {step >= 2 && (
                <>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-2 mb-4">
                    <Label className="flex items-center gap-3 border border-border rounded-lg p-3 cursor-pointer hover-elevate">
                      <RadioGroupItem value="card" data-testid="radio-card" />
                      <CreditCard className="w-4 h-4" /> Credit / Debit Card
                    </Label>
                    <Label className="flex items-center gap-3 border border-border rounded-lg p-3 cursor-pointer hover-elevate">
                      <RadioGroupItem value="paypal" data-testid="radio-paypal" />
                      PayPal
                    </Label>
                    <Label className="flex items-center gap-3 border border-border rounded-lg p-3 cursor-pointer hover-elevate">
                      <RadioGroupItem value="afterpay" data-testid="radio-afterpay" />
                      Pay in 4 with Afterpay
                    </Label>
                  </RadioGroup>

                  {paymentMethod === "card" && (
                    <div className="space-y-3 bg-muted/40 rounded-lg p-4">
                      <div>
                        <Label>Name on card</Label>
                        <Input
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="As shown on card"
                          autoComplete="cc-name"
                          data-testid="input-card-name"
                        />
                      </div>
                      <div>
                        <Label>Card number</Label>
                        <div className="relative">
                          <Input
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            inputMode="numeric"
                            autoComplete="cc-number"
                            placeholder="1234 5678 9012 3456"
                            className={`pr-12 ${cardErrors.number ? "border-destructive" : ""}`}
                            data-testid="input-card-number"
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" data-testid="icon-card-type">
                            {cardType === "visa" && <SiVisa className="w-7 h-7 text-[#1A1F71]" />}
                            {cardType === "mastercard" && <SiMastercard className="w-7 h-7 text-[#EB001B]" />}
                            {cardType === "amex" && <SiAmericanexpress className="w-7 h-7 text-[#2E77BB]" />}
                            {cardType === "discover" && <SiDiscover className="w-7 h-7 text-[#FF6000]" />}
                            {cardType === "unknown" && <CreditCard className="w-5 h-5" />}
                          </div>
                        </div>
                        {cardErrors.number && <p className="text-xs text-destructive flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {cardErrors.number}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label>Expiry (MM/YY)</Label>
                          <Input
                            value={cardExp}
                            onChange={(e) => setCardExp(formatExpiry(e.target.value))}
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            placeholder="MM/YY"
                            className={cardErrors.exp ? "border-destructive" : ""}
                            data-testid="input-card-exp"
                          />
                          {cardErrors.exp && <p className="text-xs text-destructive mt-1">{cardErrors.exp}</p>}
                        </div>
                        <div>
                          <Label>CVC</Label>
                          <Input
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, cardType === "amex" ? 4 : 3))}
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            placeholder={cardType === "amex" ? "4 digits" : "3 digits"}
                            className={cardErrors.cvc ? "border-destructive" : ""}
                            data-testid="input-card-cvc"
                          />
                          {cardErrors.cvc && <p className="text-xs text-destructive mt-1">{cardErrors.cvc}</p>}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="w-3 h-3" /> Demo checkout — no real charge is made. Use test card 4242 4242 4242 4242.</p>
                    </div>
                  )}

                  <Button
                    onClick={() => placeOrder.mutate()}
                    disabled={placeOrder.isPending}
                    size="lg"
                    className="w-full rounded-full mt-4"
                    data-testid="button-place-order"
                  >
                    {placeOrder.isPending ? "Placing order..." : `Place order · ${formatPrice(total)}`}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order summary */}
        <div className="bg-card border border-card-border rounded-xl p-6 h-fit lg:sticky top-24">
          <h3 className="font-serif text-xl font-semibold mb-4">Your order</h3>
          <div className="space-y-3 mb-4 max-h-64 overflow-auto">
            {items.map((item) => {
              const base = parseFloat(item.product.basePrice);
              const adj = item.variant ? parseFloat(item.variant.priceAdjustment) : 0;
              const unit = item.product.discountPercentage > 0
                ? calcDiscountedPrice(base + adj, item.product.discountPercentage)
                : base + adj;
              return (
                <div key={item.id} className="flex gap-3 text-sm">
                  <div className="w-14 h-14 rounded-md bg-muted overflow-hidden shrink-0 relative">
                    <img src={item.product.primaryImage} alt="" className="w-full h-full object-cover" />
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center">{item.quantity}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-1">{item.product.name}</p>
                    {item.variant && <p className="text-xs text-muted-foreground">{item.variant.name}</p>}
                  </div>
                  <p className="font-medium">{formatPrice(unit * item.quantity)}</p>
                </div>
              );
            })}
          </div>

          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatPrice(tax)}</span></div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-primary"><span>{couponCode}</span><span>-{formatPrice(discountAmount)}</span></div>
            )}
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-semibold text-lg">
            <span>Total</span><span>{formatPrice(total)}</span>
          </div>

          <div className="mt-4 text-xs text-muted-foreground space-y-1">
            <p className="flex items-center gap-1"><Truck className="w-3 h-3" /> Estimated delivery in 5-7 days</p>
            <p className="flex items-center gap-1"><Lock className="w-3 h-3" /> Secure checkout</p>
          </div>
        </div>
      </div>
    </div>
  );
}
