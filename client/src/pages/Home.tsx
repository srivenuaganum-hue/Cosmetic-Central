import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductGrid } from "@/components/ProductCard";
import { SEO } from "@/components/SEO";
import type { Category, Vendor, ProductWithDetails } from "@shared/schema";

export default function Home() {
  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["/api/categories"] });
  const { data: vendors = [] } = useQuery<Vendor[]>({ queryKey: ["/api/vendors"] });
  const { data: featured = [] } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", { featured: "true" }],
    queryFn: async () => (await fetch("/api/products?featured=true&limit=8")).json(),
  });
  const { data: bestSellers = [] } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", { bestSeller: "true" }],
    queryFn: async () => (await fetch("/api/products?bestSeller=true&limit=8")).json(),
  });
  const { data: flashDeals = [] } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", { flashDeal: "true" }],
    queryFn: async () => (await fetch("/api/products?flashDeal=true&limit=4")).json(),
  });
  const { data: newArrivals = [] } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", { newArrival: "true" }],
    queryFn: async () => (await fetch("/api/products?newArrival=true&limit=4")).json(),
  });

  return (
    <>
      <SEO title="Cosmetic Center — Beauty curated by experts" description="Discover 6,000+ products from the most-loved indie & luxury beauty brands. Personalized for your skin." />
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-background to-secondary">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div>
              <Badge variant="outline" className="mb-4 bg-background">
                <Sparkles className="w-3 h-3 mr-1 text-accent" /> The Spring 2026 Edit
              </Badge>
              <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight mb-4" data-testid="text-hero-title">
                Beauty curated by <span className="text-primary italic">experts</span>, loved by you.
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-md">
                Discover 6,000+ products from the most-loved indie & luxury brands. Personalized just for your skin.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/products">
                  <Button size="lg" className="rounded-full" data-testid="button-shop-now">
                    Shop the edit <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/advisor">
                  <Button size="lg" variant="outline" className="rounded-full" data-testid="button-take-quiz">
                    <Sparkles className="w-4 h-4 mr-2" /> Take the beauty quiz
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-10 text-sm text-muted-foreground">
                <div><strong className="text-foreground">6,000+</strong><br />products</div>
                <div><strong className="text-foreground">200+</strong><br />brands</div>
                <div><strong className="text-foreground">4.8★</strong><br />rated</div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200"
                  alt="Beauty model"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-card rounded-xl shadow-lg p-4 border border-card-border max-w-[200px] hidden md:block">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span className="font-medium text-sm">AI Beauty Advisor</span>
                </div>
                <p className="text-xs text-muted-foreground">Get personalized recommendations in seconds</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-y border-border bg-muted/40">
        <div className="container mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3"><Truck className="w-5 h-5 text-primary" /><div><p className="text-sm font-medium">Free shipping</p><p className="text-xs text-muted-foreground">On orders over $50</p></div></div>
          <div className="flex items-center gap-3"><RotateCcw className="w-5 h-5 text-primary" /><div><p className="text-sm font-medium">Easy returns</p><p className="text-xs text-muted-foreground">30-day money back</p></div></div>
          <div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5 text-primary" /><div><p className="text-sm font-medium">100% authentic</p><p className="text-xs text-muted-foreground">Direct from brands</p></div></div>
          <div className="flex items-center gap-3"><Sparkles className="w-5 h-5 text-primary" /><div><p className="text-sm font-medium">Loyalty rewards</p><p className="text-xs text-muted-foreground">Earn points every order</p></div></div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Shop by category</h2>
            <p className="text-muted-foreground mt-2">From skincare staples to statement makeup</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="block group" data-testid={`link-category-${c.slug}`}>
                <div className="aspect-square rounded-xl overflow-hidden bg-muted mb-3 relative">
                  <img src={c.imageUrl} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
                <h3 className="text-center font-medium group-hover:text-primary transition-colors">{c.name}</h3>
              </Link>
          ))}
        </div>
      </section>

      {/* Flash Deals */}
      {flashDeals.length > 0 && (
        <section className="bg-destructive/5 py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-8">
              <div>
                <Badge variant="destructive" className="mb-2">Limited time</Badge>
                <h2 className="font-serif text-3xl md:text-4xl font-bold">Flash deals</h2>
                <p className="text-muted-foreground mt-2">Up to 25% off — ends soon</p>
              </div>
              <Link href="/products?flashDeal=true" className="text-sm font-medium text-primary hover:underline hidden md:flex items-center gap-1" data-testid="link-all-deals">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
            <ProductGrid products={flashDeals} />
          </div>
        </section>
      )}

      {/* Featured */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Featured this week</h2>
            <p className="text-muted-foreground mt-2">Handpicked by our beauty editors</p>
          </div>
          <Link href="/products?featured=true" className="text-sm font-medium text-primary hover:underline hidden md:flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
        </div>
        <ProductGrid products={featured} />
      </section>

      {/* Brand spotlight */}
      <section className="bg-secondary py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3 bg-background">Brand spotlight</Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Loved brands, all in one place</h2>
            <p className="text-muted-foreground mt-2">From cult-favorite indies to luxury houses</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {vendors.map((v) => (
              <Link key={v.id} href={`/brand/${v.slug}`} className="block bg-card rounded-xl border border-card-border p-6 text-center hover-elevate" data-testid={`link-vendor-${v.slug}`}>
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-muted overflow-hidden">
                    <img src={v.logoUrl} alt={v.brandName} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-medium text-sm">{v.brandName}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{v.productCount} products</p>
                </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Best sellers</h2>
            <p className="text-muted-foreground mt-2">The cult favorites you can't stop talking about</p>
          </div>
          <Link href="/products?bestSeller=true" className="text-sm font-medium text-primary hover:underline hidden md:flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
        </div>
        <ProductGrid products={bestSellers} />
      </section>

      {/* AI Advisor CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground p-8 md:p-16 grid md:grid-cols-2 gap-8 items-center overflow-hidden relative">
          <div>
            <Badge className="bg-background/20 text-primary-foreground border-background/30 mb-4">
              <Sparkles className="w-3 h-3 mr-1" /> AI Powered
            </Badge>
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">Meet your personal beauty advisor</h2>
            <p className="text-lg opacity-90 mb-8 max-w-md">
              Tell us your skin type and concerns. We'll handpick a routine that actually works.
            </p>
            <Link href="/advisor">
              <Button size="lg" variant="secondary" className="rounded-full" data-testid="button-try-advisor">
                Try it free <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="bg-background/10 backdrop-blur rounded-xl p-6 border border-background/20">
              <p className="text-sm opacity-80 mb-2">You asked:</p>
              <p className="font-medium mb-4">"What helps with dark spots and dullness?"</p>
              <div className="bg-background/10 rounded-lg p-4 border border-background/20">
                <p className="text-sm opacity-90">
                  <Sparkles className="w-4 h-4 inline mr-1" />
                  Vitamin C in the morning brightens and fades hyperpigmentation. I've handpicked 6 products...
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <Badge variant="secondary" className="mb-2">Just landed</Badge>
              <h2 className="font-serif text-3xl md:text-4xl font-bold">New arrivals</h2>
              <p className="text-muted-foreground mt-2">Be the first to try the latest launches</p>
            </div>
            <Link href="/products?newArrival=true" className="text-sm font-medium text-primary hover:underline hidden md:flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
          </div>
          <ProductGrid products={newArrivals} />
        </section>
      )}
    </>
  );
}
