import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatPrice, calcDiscountedPrice } from "@/lib/format";
import type { CartItemWithProduct, Coupon } from "@shared/schema";
import { SEO } from "@/components/SEO";

export default function Cart() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const { data: items = [], isLoading } = useQuery<CartItemWithProduct[]>({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const updateQty = useMutation({
    mutationFn: async (vars: { id: string; quantity: number }) => {
      await apiRequest("PATCH", `/api/cart/${vars.id}`, { quantity: vars.quantity });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/cart"] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/cart/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Item removed" });
    },
  });

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    try {
      const r = await fetch(`/api/coupons/${couponCode.trim()}`);
      if (!r.ok) throw new Error("Invalid code");
      const c = await r.json() as Coupon;
      const subtotal = computeSubtotal();
      if (subtotal < parseFloat(c.minPurchase)) {
        toast({ title: "Minimum purchase not met", description: `Spend at least ${formatPrice(c.minPurchase)} to use this code`, variant: "destructive" });
        return;
      }
      setAppliedCoupon(c);
      toast({ title: "Coupon applied!", description: c.description });
    } catch {
      toast({ title: "Invalid coupon", description: "Please check your code and try again", variant: "destructive" });
    }
  }

  function computeSubtotal() {
    return items.reduce((sum, item) => {
      const base = parseFloat(item.product.basePrice);
      const variantAdjust = item.variant ? parseFloat(item.variant.priceAdjustment) : 0;
      const unit = item.product.discountPercentage > 0
        ? calcDiscountedPrice(base + variantAdjust, item.product.discountPercentage)
        : base + variantAdjust;
      return sum + unit * item.quantity;
    }, 0);
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">

  <SEO title="Your cart" description="Review your beauty picks before checkout." />
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-serif text-2xl font-bold mb-2">Your bag is empty</h1>
        <p className="text-muted-foreground mb-6">Sign in to view your saved items and continue shopping.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/auth"><Button data-testid="button-cart-signin">Sign in</Button></Link>
          <Link href="/products"><Button variant="outline">Continue shopping</Button></Link>
        </div>
      </div>
    );
  }

  if (isLoading) return <div className="container mx-auto px-4 py-12">Loading...</div>;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-serif text-2xl font-bold mb-2">Your bag is empty</h1>
        <p className="text-muted-foreground mb-6">Discover products you'll love.</p>
        <Link href="/products"><Button data-testid="button-shop-from-empty">Start shopping</Button></Link>
      </div>
    );
  }

  const subtotal = computeSubtotal();
  const shipping = subtotal > 50 ? 0 : 8;
  const tax = subtotal * 0.08;
  const discount = appliedCoupon
    ? appliedCoupon.discountType === "percentage"
      ? subtotal * (parseFloat(appliedCoupon.discountValue) / 100)
      : parseFloat(appliedCoupon.discountValue)
    : 0;
  const total = subtotal + shipping + tax - discount;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl md:text-4xl font-bold mb-8">Shopping bag</h1>

      <div className="grid lg:grid-cols-[1fr,400px] gap-8">
        <div className="space-y-4">
          {items.map((item) => {
            const base = parseFloat(item.product.basePrice);
            const adj = item.variant ? parseFloat(item.variant.priceAdjustment) : 0;
            const unit = item.product.discountPercentage > 0
              ? calcDiscountedPrice(base + adj, item.product.discountPercentage)
              : base + adj;
            return (
              <div key={item.id} className="flex gap-4 bg-card border border-card-border rounded-xl p-4" data-testid={`cart-item-${item.id}`}>
                <Link href={`/product/${item.product.slug}`} className="shrink-0">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-lg overflow-hidden bg-muted">
                      <img src={item.product.primaryImage} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                  </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.product.slug}`}><h3 className="font-medium hover:text-primary line-clamp-2">{item.product.name}</h3></Link>
                  {item.variant && (
                    <p className="text-xs text-muted-foreground mt-1">{item.variant.variantType === "shade" ? "Shade" : "Size"}: {item.variant.name}</p>
                  )}
                  <p className="text-sm font-semibold mt-2">{formatPrice(unit)}</p>

                  <div className="flex items-center justify-between mt-3 gap-2 flex-wrap">
                    <div className="flex items-center border border-border rounded-md">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQty.mutate({ id: item.id, quantity: Math.max(1, item.quantity - 1) })} data-testid={`button-cart-minus-${item.id}`}>
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium" data-testid={`text-cart-qty-${item.id}`}>{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQty.mutate({ id: item.id, quantity: item.quantity + 1 })} data-testid={`button-cart-plus-${item.id}`}>
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => remove.mutate(item.id)} data-testid={`button-cart-remove-${item.id}`}>
                      <Trash2 className="w-4 h-4 mr-1" /> Remove
                    </Button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold" data-testid={`text-line-total-${item.id}`}>{formatPrice(unit * item.quantity)}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="bg-card border border-card-border rounded-xl p-6 h-fit sticky top-24">
          <h3 className="font-serif text-xl font-semibold mb-4">Order summary</h3>

          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Promo code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              data-testid="input-coupon"
            />
            <Button variant="outline" onClick={applyCoupon} data-testid="button-apply-coupon">Apply</Button>
          </div>
          {appliedCoupon && (
            <div className="bg-primary/5 border border-primary/20 text-primary rounded-md p-3 mb-4 text-sm flex items-center gap-2">
              <Tag className="w-4 h-4" />
              <div className="flex-1">
                <p className="font-medium">{appliedCoupon.code}</p>
                <p className="text-xs">{appliedCoupon.description}</p>
              </div>
              <button onClick={() => setAppliedCoupon(null)} className="text-xs underline">Remove</button>
            </div>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span data-testid="text-subtotal">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span data-testid="text-shipping">{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
            <div className="flex justify-between"><span>Estimated tax</span><span data-testid="text-tax">{formatPrice(tax)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-primary"><span>Discount</span><span data-testid="text-discount">-{formatPrice(discount)}</span></div>
            )}
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-semibold text-lg mb-6">
            <span>Total</span><span data-testid="text-total">{formatPrice(total)}</span>
          </div>

          <Button
            size="lg"
            className="w-full rounded-full"
            onClick={() => {
              const params = new URLSearchParams();
              if (appliedCoupon) {
                params.set("coupon", appliedCoupon.code);
                params.set("discount", String(discount));
              }
              setLocation(`/checkout${params.toString() ? "?" + params.toString() : ""}`);
            }}
            data-testid="button-checkout"
          >
            Checkout <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          {subtotal < 50 && (
            <p className="text-xs text-muted-foreground text-center mt-3">
              Add {formatPrice(50 - subtotal)} more for free shipping
            </p>
          )}

          <Link href="/products" className="block text-center text-sm text-muted-foreground hover:text-primary mt-4">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
