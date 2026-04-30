import { Link } from "wouter";
import { Heart, Star, ShoppingBag } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { formatPrice, calcDiscountedPrice } from "@/lib/format";
import type { ProductWithDetails, WishlistItemWithProduct } from "@shared/schema";

export function ProductCard({ product }: { product: ProductWithDetails }) {
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: wishlist = [] } = useQuery<WishlistItemWithProduct[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });
  const inWishlist = wishlist.some((w) => w.productId === product.id);

  const addToCart = useMutation({
    mutationFn: async () => {
      const r = await apiRequest("POST", "/api/cart", {
        productId: product.id,
        variantId: product.variants[0]?.id ?? null,
        quantity: 1,
      });
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Added to bag", description: product.name });
    },
    onError: () => toast({ title: "Please sign in to add items", variant: "destructive" }),
  });

  const toggleWishlist = useMutation({
    mutationFn: async () => {
      if (inWishlist) {
        await apiRequest("DELETE", `/api/wishlist/${product.id}`);
      } else {
        await apiRequest("POST", "/api/wishlist", { productId: product.id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({ title: inWishlist ? "Removed from wishlist" : "Saved to wishlist" });
    },
    onError: () => toast({ title: "Please sign in to save items", variant: "destructive" }),
  });

  const discountedPrice = product.discountPercentage > 0
    ? calcDiscountedPrice(product.basePrice, product.discountPercentage)
    : null;

  return (
    <div className="group relative bg-card border border-card-border rounded-lg overflow-hidden hover:shadow-md transition-shadow flex flex-col" data-testid={`card-product-${product.id}`}>
      <Link href={`/product/${product.slug}`} className="block aspect-square bg-muted overflow-hidden relative">
          <img
            src={product.primaryImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.flashDeal && (
              <Badge variant="destructive" className="text-[10px] uppercase tracking-wide">Flash Deal</Badge>
            )}
            {product.bestSeller && !product.flashDeal && (
              <Badge className="bg-accent text-accent-foreground text-[10px] uppercase tracking-wide">Best Seller</Badge>
            )}
            {product.newArrival && !product.flashDeal && !product.bestSeller && (
              <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">New</Badge>
            )}
            {product.discountPercentage > 0 && (
              <Badge variant="outline" className="bg-background text-[10px]">-{product.discountPercentage}%</Badge>
            )}
          </div>
        </Link>

      <button
        onClick={(e) => { e.preventDefault(); toggleWishlist.mutate(); }}
        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-background/90 backdrop-blur flex items-center justify-center hover-elevate"
        data-testid={`button-wishlist-${product.id}`}
        aria-label="Toggle wishlist"
      >
        <Heart className={`w-4 h-4 ${inWishlist ? "fill-primary text-primary" : "text-foreground"}`} />
      </button>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide" data-testid={`text-vendor-${product.id}`}>{product.vendor.brandName}</p>
        <Link href={`/product/${product.slug}`} className="block">
            <h3 className="font-medium text-sm leading-snug mb-2 hover:text-primary line-clamp-2" data-testid={`text-name-${product.id}`}>
              {product.name}
            </h3>
          </Link>

        <div className="flex items-center gap-1 mb-3">
          <Star className="w-3.5 h-3.5 fill-accent text-accent" />
          <span className="text-xs font-medium" data-testid={`text-rating-${product.id}`}>{Number(product.rating).toFixed(1)}</span>
          <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            {discountedPrice !== null ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-semibold text-destructive" data-testid={`text-price-${product.id}`}>
                  {formatPrice(discountedPrice)}
                </span>
                <span className="text-xs text-muted-foreground line-through">{formatPrice(product.basePrice)}</span>
              </div>
            ) : (
              <span className="text-lg font-semibold" data-testid={`text-price-${product.id}`}>{formatPrice(product.basePrice)}</span>
            )}
          </div>
          <Button
            size="icon"
            variant="default"
            onClick={(e) => { e.preventDefault(); addToCart.mutate(); }}
            disabled={addToCart.isPending}
            data-testid={`button-add-cart-${product.id}`}
            aria-label="Add to bag"
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({ products }: { products: ProductWithDetails[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground" data-testid="text-no-products">
        <p>No products found. Try adjusting your filters.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6" data-testid="grid-products">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
