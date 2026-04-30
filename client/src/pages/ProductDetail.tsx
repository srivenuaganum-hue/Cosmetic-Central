import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Heart, Star, ShoppingBag, Truck, RotateCcw, ShieldCheck, Minus, Plus, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ProductGrid } from "@/components/ProductCard";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatPrice, calcDiscountedPrice, formatDate } from "@/lib/format";
import { SEO } from "@/components/SEO";
import type { ProductWithDetails, ReviewWithUser, WishlistItemWithProduct, ProductVariant } from "@shared/schema";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const slug = params?.slug;
  const { user } = useAuth();
  const { toast } = useToast();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  const { data: product, isLoading } = useQuery<ProductWithDetails>({
    queryKey: ["/api/products", slug],
    queryFn: async () => (await fetch(`/api/products/${slug}`)).json(),
    enabled: !!slug,
  });

  const { data: related = [] } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", slug, "related"],
    queryFn: async () => (await fetch(`/api/products/${slug}/related`)).json(),
    enabled: !!slug,
  });

  const { data: reviews = [] } = useQuery<ReviewWithUser[]>({
    queryKey: ["/api/products", slug, "reviews"],
    queryFn: async () => (await fetch(`/api/products/${slug}/reviews`)).json(),
    enabled: !!slug,
  });

  const { data: wishlist = [] } = useQuery<WishlistItemWithProduct[]>({
    queryKey: ["/api/wishlist"],
    enabled: !!user,
  });

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? null);
      setActiveImage(product.primaryImage);
    }
  }, [product]);

  const addToCart = useMutation({
    mutationFn: async () => {
      const r = await apiRequest("POST", "/api/cart", {
        productId: product!.id,
        variantId: selectedVariant?.id ?? null,
        quantity,
      });
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Added to bag", description: product?.name });
    },
    onError: () => toast({ title: "Please sign in", description: "Sign in to add items to your bag", variant: "destructive" }),
  });

  const inWishlist = wishlist.some((w) => w.productId === product?.id);
  const toggleWishlist = useMutation({
    mutationFn: async () => {
      if (inWishlist) await apiRequest("DELETE", `/api/wishlist/${product!.id}`);
      else await apiRequest("POST", "/api/wishlist", { productId: product!.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({ title: inWishlist ? "Removed from wishlist" : "Saved to wishlist" });
    },
    onError: () => toast({ title: "Please sign in", variant: "destructive" }),
  });

  const submitReview = useMutation({
    mutationFn: async () => {
      const r = await apiRequest("POST", `/api/products/${slug}/reviews`, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
        productId: product!.id,
      });
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", slug, "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", slug] });
      setReviewOpen(false);
      setReviewTitle(""); setReviewComment(""); setReviewRating(5);
      toast({ title: "Review submitted!", description: "Thanks for sharing your thoughts." });
    },
    onError: (e: Error) => toast({ title: "Could not submit review", description: e.message, variant: "destructive" }),
  });

  if (isLoading || !product) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  const basePrice = parseFloat(product.basePrice);
  const variantAdjust = selectedVariant ? parseFloat(selectedVariant.priceAdjustment) : 0;
  const finalBasePrice = basePrice + variantAdjust;
  const discountedPrice = product.discountPercentage > 0
    ? calcDiscountedPrice(finalBasePrice, product.discountPercentage)
    : null;
  const displayPrice = discountedPrice ?? finalBasePrice;

  const allImages = [product.primaryImage, ...product.galleryImages];
  const ratingDistribution = [5, 4, 3, 2, 1].map((r) => ({
    rating: r,
    count: reviews.filter((rev) => rev.rating === r).length,
  }));

  const seoDesc = (product.shortDescription || product.description || `${product.vendor.brandName} • ${product.category.name}`).slice(0, 160);

  return (
    <div className="container mx-auto px-4 py-8">
      <SEO
        title={`${product.name} — ${product.vendor.brandName}`}
        description={seoDesc}
        image={product.primaryImage}
        type="product"
      />
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/category/${product.category.slug}`} className="hover:text-foreground">{product.category.name}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-foreground line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image gallery */}
        <div>
          <div className="aspect-square rounded-xl overflow-hidden bg-muted mb-4">
            <img src={activeImage ?? product.primaryImage} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${activeImage === img ? "border-primary" : "border-transparent"}`}
                  data-testid={`thumbnail-${i}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <Link href={`/brand/${product.vendor.slug}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-2" data-testid="link-vendor">
              <div className="w-6 h-6 rounded-full bg-muted overflow-hidden">
                <img src={product.vendor.logoUrl} alt="" className="w-full h-full object-cover" />
              </div>
              <span className="uppercase tracking-wide font-medium">{product.vendor.brandName}</span>
              {product.vendor.verified && <ShieldCheck className="w-4 h-4 text-primary" />}
            </Link>

          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-3" data-testid="text-product-name">{product.name}</h1>
          <p className="text-muted-foreground mb-4">{product.shortDescription}</p>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= Math.round(Number(product.rating)) ? "fill-accent text-accent" : "text-muted-foreground/30"}`} />
              ))}
              <span className="font-medium ml-1" data-testid="text-product-rating">{Number(product.rating).toFixed(1)}</span>
            </div>
            <a href="#reviews" className="text-sm text-muted-foreground hover:text-primary underline-offset-2 hover:underline">
              {product.reviewCount} reviews
            </a>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold" data-testid="text-product-price">{formatPrice(displayPrice)}</span>
            {discountedPrice !== null && (
              <>
                <span className="text-lg text-muted-foreground line-through">{formatPrice(finalBasePrice)}</span>
                <Badge variant="destructive">-{product.discountPercentage}%</Badge>
              </>
            )}
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium mb-3">
                {product.variants[0].variantType === "shade" ? "Shade" : "Size"}: <span className="text-muted-foreground">{selectedVariant?.name}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isShade = v.variantType === "shade";
                  const selected = selectedVariant?.id === v.id;
                  if (isShade) {
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        className={`relative w-10 h-10 rounded-full border-2 ${selected ? "border-primary" : "border-border"} hover-elevate`}
                        style={{ backgroundColor: v.hexColor || "#ccc" }}
                        title={v.name}
                        data-testid={`variant-${v.id}`}
                      />
                    );
                  }
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2 rounded-md border text-sm ${selected ? "border-primary bg-primary/5 text-primary font-medium" : "border-border"} hover-elevate`}
                      data-testid={`variant-${v.id}`}
                    >
                      {v.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + actions */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center border border-border rounded-md">
              <Button variant="ghost" size="icon" onClick={() => setQuantity((q) => Math.max(1, q - 1))} data-testid="button-qty-minus">
                <Minus className="w-4 h-4" />
              </Button>
              <span className="w-10 text-center font-medium" data-testid="text-quantity">{quantity}</span>
              <Button variant="ghost" size="icon" onClick={() => setQuantity((q) => q + 1)} data-testid="button-qty-plus">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <Button
              size="lg"
              onClick={() => addToCart.mutate()}
              disabled={addToCart.isPending}
              className="flex-1 rounded-full"
              data-testid="button-add-to-bag"
            >
              <ShoppingBag className="w-4 h-4 mr-2" /> Add to bag · {formatPrice(displayPrice * quantity)}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => toggleWishlist.mutate()}
              className="rounded-full"
              data-testid="button-wishlist-detail"
            >
              <Heart className={`w-5 h-5 ${inWishlist ? "fill-primary text-primary" : ""}`} />
            </Button>
          </div>

          {/* Stock + perks */}
          <div className="bg-muted rounded-xl p-4 space-y-2 mb-6 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              {product.stockQuantity > 10 ? "In stock — ships within 24 hours" : product.stockQuantity > 0 ? `Only ${product.stockQuantity} left!` : "Out of stock"}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground"><Truck className="w-4 h-4" /> Free shipping on orders over $50</div>
            <div className="flex items-center gap-2 text-muted-foreground"><RotateCcw className="w-4 h-4" /> 30-day easy returns</div>
            <div className="flex items-center gap-2 text-muted-foreground"><ShieldCheck className="w-4 h-4" /> 100% authentic, direct from brand</div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="description">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="description" data-testid="tab-description">Description</TabsTrigger>
              <TabsTrigger value="ingredients" data-testid="tab-ingredients">Ingredients</TabsTrigger>
              <TabsTrigger value="how-to-use" data-testid="tab-howto">How to use</TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="text-sm leading-relaxed pt-4">
              <p className="mb-4">{product.description}</p>
              {product.benefits.length > 0 && (
                <div className="space-y-2">
                  <p className="font-medium">Key benefits</p>
                  <ul className="space-y-1">
                    {product.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-primary" />{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </TabsContent>
            <TabsContent value="ingredients" className="text-sm leading-relaxed pt-4 text-muted-foreground">
              {product.ingredients}
            </TabsContent>
            <TabsContent value="how-to-use" className="text-sm leading-relaxed pt-4">
              {product.howToUse}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="mt-16">
        <Separator className="mb-12" />
        <div className="grid lg:grid-cols-[300px,1fr] gap-12">
          <div>
            <h2 className="font-serif text-3xl font-bold mb-4">Reviews</h2>
            <div className="text-5xl font-bold mb-2">{Number(product.rating).toFixed(1)}</div>
            <div className="flex items-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= Math.round(Number(product.rating)) ? "fill-accent text-accent" : "text-muted-foreground/30"}`} />
              ))}
            </div>
            <p className="text-sm text-muted-foreground mb-6">Based on {product.reviewCount} reviews</p>
            <div className="space-y-2 mb-6">
              {ratingDistribution.map((d) => {
                const pct = reviews.length ? (d.count / reviews.length) * 100 : 0;
                return (
                  <div key={d.rating} className="flex items-center gap-2 text-xs">
                    <span className="w-6">{d.rating}★</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-muted-foreground">{d.count}</span>
                  </div>
                );
              })}
            </div>
            <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
              <DialogTrigger asChild>
                <Button className="w-full" data-testid="button-write-review">Write a review</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Review {product.name}</DialogTitle>
                </DialogHeader>
                {!user ? (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground mb-4">Sign in to leave a review</p>
                    <Link href="/auth"><Button data-testid="button-signin-review">Sign in</Button></Link>
                  </div>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); submitReview.mutate(); }} className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Your rating</p>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            type="button"
                            key={s}
                            onClick={() => setReviewRating(s)}
                            className="p-1"
                            data-testid={`button-star-${s}`}
                          >
                            <Star className={`w-6 h-6 ${s <= reviewRating ? "fill-accent text-accent" : "text-muted-foreground/30"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <Input
                      placeholder="Title (e.g., Love it!)"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      required
                      data-testid="input-review-title"
                    />
                    <Textarea
                      placeholder="Share your experience..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={5}
                      required
                      data-testid="textarea-review-comment"
                    />
                    <Button type="submit" disabled={submitReview.isPending} className="w-full" data-testid="button-submit-review">
                      {submitReview.isPending ? "Submitting..." : "Submit review"}
                    </Button>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-6">
            {reviews.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No reviews yet. Be the first!</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="border-b border-border pb-6" data-testid={`review-${r.id}`}>
                  <div className="flex items-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? "fill-accent text-accent" : "text-muted-foreground/30"}`} />
                    ))}
                  </div>
                  <h4 className="font-semibold mb-1">{r.title}</h4>
                  <div className="text-sm text-muted-foreground mb-2 flex items-center flex-wrap gap-2">
                    <span>by {r.user.fullName}</span>
                    {r.verifiedPurchase && (
                      <Badge variant="outline" className="text-xs"><ShieldCheck className="w-3 h-3 mr-1" /> Verified buyer</Badge>
                    )}
                    <span>· {formatDate(r.createdAt)}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-6">You may also love</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
