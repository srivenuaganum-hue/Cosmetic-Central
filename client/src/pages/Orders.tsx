import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Package, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { formatPrice, formatDate } from "@/lib/format";
import type { OrderWithItems } from "@shared/schema";
import { SEO } from "@/components/SEO";

const statusColors: Record<string, string> = {
  processing: "bg-accent text-accent-foreground",
  shipped: "bg-blue-500 text-white",
  delivered: "bg-green-500 text-white",
  cancelled: "bg-destructive text-destructive-foreground",
};

export default function Orders() {
  const { user } = useAuth();
  const { data: orders = [], isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">

  <SEO title="My orders" description="Track and manage your Cosmetic Center orders." />
        <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-serif text-2xl font-bold mb-2">View your orders</h1>
        <p className="text-muted-foreground mb-6">Sign in to track and manage your orders.</p>
        <Link href="/auth"><Button data-testid="button-orders-signin">Sign in</Button></Link>
      </div>
    );
  }

  if (isLoading) return <div className="container mx-auto px-4 py-12">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="font-serif text-3xl md:text-4xl font-bold mb-8">Your orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">You haven't placed any orders yet</p>
          <Link href="/products"><Button>Start shopping</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="block">
                <Card className="hover:shadow-md transition-shadow" data-testid={`card-order-${order.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Order {order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
                      </div>
                      <Badge className={statusColors[order.status] || ""} data-testid={`status-${order.id}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex gap-2 mb-4 overflow-x-auto">
                      {order.items.slice(0, 4).map((item) => (
                        <div key={item.id} className="w-16 h-16 rounded-md bg-muted overflow-hidden shrink-0">
                          <img src={item.productImage} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center text-sm font-medium shrink-0">
                          +{order.items.length - 4}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <p className="text-muted-foreground">
                        {order.items.length} {order.items.length === 1 ? "item" : "items"} · <strong className="text-foreground">{formatPrice(order.total)}</strong>
                      </p>
                      <span className="text-primary flex items-center gap-1">View details <ChevronRight className="w-4 h-4" /></span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
          ))}
        </div>
      )}
    </div>
  );
}
