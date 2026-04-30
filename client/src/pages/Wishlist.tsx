import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/ProductCard";
import { useAuth } from "@/hooks/use-auth";
import type { WishlistItemWithProduct, ProductWithDetails } from "@shared/schema";
import { SEO } from "@/components/SEO";

export default function Wishlist() {
  const { user } = useAuth();
  const { data: items = [], isLoading } = useQuery<WishlistItemWithProduct[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">

  <SEO title="Wishlist" description="Your saved beauty favorites." />
        <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-serif text-2xl font-bold mb-2">Save your favorites</h1>
        <p className="text-muted-foreground mb-6">Sign in to view your wishlist and save products you love.</p>
        <Link href="/auth"><Button data-testid="button-wishlist-signin">Sign in</Button></Link>
      </div>
    );
  }

  if (isLoading) return <div className="container mx-auto px-4 py-12">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">Your wishlist</h1>
      <p className="text-muted-foreground mb-8">{items.length} {items.length === 1 ? "item" : "items"}</p>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No saved items yet</p>
          <Link href="/products"><Button>Discover products</Button></Link>
        </div>
      ) : (
        // Hack: convert WishlistItemWithProduct to a shape compatible with ProductCard's needs
        <WishlistGrid items={items} />
      )}
    </div>
  );
}

function WishlistGrid({ items }: { items: WishlistItemWithProduct[] }) {
  // Need full ProductWithDetails for ProductCard. Fetch each.
  const productIds = items.map((i) => i.productId).join(",");
  const { data: products = [] } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", "wishlist", productIds],
    queryFn: async () => {
      // Fetch each product. Since we don't have a bulk endpoint, fetch all then filter.
      const all = await fetch("/api/products?limit=200").then((r) => r.json()) as ProductWithDetails[];
      const idSet = new Set(items.map((i) => i.productId));
      return all.filter((p) => idSet.has(p.id));
    },
    enabled: items.length > 0,
  });
  return <ProductGrid products={products} />;
}
