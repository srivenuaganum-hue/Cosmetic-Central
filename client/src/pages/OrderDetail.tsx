import { Link, useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Package, Truck, Check, MapPin, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { formatPrice, formatDate } from "@/lib/format";
import type { OrderWithItems } from "@shared/schema";
import { SEO } from "@/components/SEO";

const STATUS_STEPS = [
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Check },
];

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const [location] = useLocation();
  const { user } = useAuth();

  const isConfirmed = location.includes("confirmed=true");

  const { data: order, isLoading } = useQuery<OrderWithItems>({
    queryKey: ["/api/orders", params?.id],
    queryFn: async () => (await fetch(`/api/orders/${params?.id}`)).json(),
    enabled: !!user && !!params?.id,
  });

  if (!user) return <div className="container mx-auto px-4 py-12">Please sign in.</div>;
  if (isLoading || !order) return <div className="container mx-auto px-4 py-12">Loading...</div>;

  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);
  const shippingAddr = order.shippingAddress as any;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <SEO title={isConfirmed ? "Order confirmed" : `Order ${order.orderNumber}`} description="Track your order status and details." />
      {isConfirmed && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-bold mb-1">Thank you for your order!</h2>
          <p className="text-sm text-muted-foreground">A confirmation has been sent to your email.</p>
        </div>
      )}

      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <Link href="/orders" className="text-sm text-muted-foreground hover:text-primary">← Back to orders</Link>
          <h1 className="font-serif text-2xl md:text-3xl font-bold mt-2">Order {order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <Badge className="text-sm py-1.5 px-3" data-testid="badge-status">
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </Badge>
      </div>

      {/* Tracking */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-6">Delivery progress</h3>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted -z-0" />
            <div className="absolute top-5 left-0 h-0.5 bg-primary -z-0 transition-all" style={{ width: `${(currentStepIdx / (STATUS_STEPS.length - 1)) * 100}%` }} />
            {STATUS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const active = idx <= currentStepIdx;
              return (
                <div key={step.key} className="flex flex-col items-center relative z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs mt-2 ${active ? "font-medium" : "text-muted-foreground"}`}>{step.label}</span>
                </div>
              );
            })}
          </div>
          {order.trackingNumber && (
            <p className="text-xs text-muted-foreground mt-6 text-center">
              Tracking: <strong className="text-foreground">{order.trackingNumber}</strong>
              {order.estimatedDelivery && (
                <> · Estimated delivery {formatDate(order.estimatedDelivery)}</>
              )}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-[1fr,300px] gap-6">
        {/* Items */}
        <div>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Order items ({order.items.length})</h3>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4" data-testid={`order-item-${item.id}`}>
                    <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden shrink-0">
                      <img src={item.productImage} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-clamp-2">{item.productName}</p>
                      {item.variantName && (
                        <p className="text-sm text-muted-foreground mt-0.5">{item.variantName}</p>
                      )}
                      <p className="text-sm text-muted-foreground mt-1">Qty {item.quantity}</p>
                    </div>
                    <p className="font-semibold">{formatPrice(item.totalPrice)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><MapPin className="w-4 h-4" /> Shipping address</h3>
              <div className="text-sm space-y-1">
                <p className="font-medium">{shippingAddr.fullName}</p>
                <p className="text-muted-foreground">{shippingAddr.phone}</p>
                <p>{shippingAddr.addressLine1}</p>
                {shippingAddr.addressLine2 && <p>{shippingAddr.addressLine2}</p>}
                <p>{shippingAddr.city}, {shippingAddr.state} {shippingAddr.postalCode}</p>
                <p>{shippingAddr.country}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Order summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{Number(order.shippingCost) === 0 ? "Free" : formatPrice(order.shippingCost)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{formatPrice(order.tax)}</span></div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-primary"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>
                )}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between font-semibold">
                <span>Total</span><span>{formatPrice(order.total)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-3">Paid with {order.paymentMethod}</p>
            </CardContent>
          </Card>

          <Button variant="outline" className="w-full" data-testid="button-reorder">Reorder</Button>
        </div>
      </div>
    </div>
  );
}
