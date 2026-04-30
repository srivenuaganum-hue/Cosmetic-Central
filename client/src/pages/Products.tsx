import { useEffect, useMemo, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductGrid } from "@/components/ProductCard";
import type { Category, Vendor, ProductWithDetails } from "@shared/schema";
import { SEO } from "@/components/SEO";

const SKIN_TYPES = ["All", "Dry", "Oily", "Combination", "Sensitive", "Normal", "Acne-prone"];
const CONCERNS = ["Anti-aging", "Acne", "Dark Spots", "Dryness", "Dullness", "Pores", "Sensitivity", "Damaged Hair"];

export default function Products() {
  const [location, setLocation] = useLocation();
  const [, params] = useRoute("/category/:slug");
  const [, brandParams] = useRoute("/brand/:slug");

  const urlParams = useMemo(() => {
    const queryStr = location.includes("?") ? location.split("?")[1] : "";
    return new URLSearchParams(queryStr);
  }, [location]);

  const categorySlug = params?.slug;
  const vendorSlug = brandParams?.slug;
  const initialSearch = urlParams.get("search") || "";
  const initialFlash = urlParams.get("flashDeal") === "true";
  const initialBest = urlParams.get("bestSeller") === "true";
  const initialNew = urlParams.get("newArrival") === "true";
  const initialFeatured = urlParams.get("featured") === "true";

  const [sort, setSort] = useState<string>("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 250]);
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<string[]>([]);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);

  // Reset filters on category change
  useEffect(() => {
    setSelectedSkinTypes([]);
    setSelectedConcerns([]);
    setPriceRange([0, 250]);
  }, [categorySlug, vendorSlug]);

  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["/api/categories"] });
  const { data: vendor } = useQuery<Vendor>({
    queryKey: ["/api/vendors", vendorSlug],
    queryFn: async () => (await fetch(`/api/vendors/${vendorSlug}`)).json(),
    enabled: !!vendorSlug,
  });
  const { data: category } = useQuery<Category>({
    queryKey: ["/api/categories", categorySlug],
    queryFn: async () => (await fetch(`/api/categories/${categorySlug}`)).json(),
    enabled: !!categorySlug,
  });

  const queryParams = new URLSearchParams();
  if (categorySlug) queryParams.set("category", categorySlug);
  if (vendorSlug) queryParams.set("vendor", vendorSlug);
  if (initialSearch) queryParams.set("search", initialSearch);
  if (initialFlash) queryParams.set("flashDeal", "true");
  if (initialBest) queryParams.set("bestSeller", "true");
  if (initialNew) queryParams.set("newArrival", "true");
  if (initialFeatured) queryParams.set("featured", "true");
  queryParams.set("sort", sort);
  queryParams.set("minPrice", String(priceRange[0]));
  queryParams.set("maxPrice", String(priceRange[1]));
  if (selectedSkinTypes.length) queryParams.set("skinTypes", selectedSkinTypes.join(","));
  if (selectedConcerns.length) queryParams.set("concerns", selectedConcerns.join(","));

  const { data: products = [], isLoading } = useQuery<ProductWithDetails[]>({
    queryKey: ["/api/products", queryParams.toString()],
    queryFn: async () => (await fetch(`/api/products?${queryParams.toString()}`)).json(),
  });

  const title = vendor?.brandName || category?.name || (
    initialFlash ? "Flash Deals" : initialBest ? "Best Sellers" : initialNew ? "New Arrivals" :
    initialFeatured ? "Featured" : initialSearch ? `Search: "${initialSearch}"` : "All Products"
  );

  const FiltersPanel = () => (
    <div className="space-y-6">
      {!vendorSlug && (
        <div>
          <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Categories</h4>
          <div className="space-y-2">
            <button
              onClick={() => setLocation("/products")}
              className={`block w-full text-left text-sm py-1 hover:text-primary ${!categorySlug ? "text-primary font-medium" : ""}`}
              data-testid="filter-cat-all"
            >
              All categories
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setLocation(`/category/${c.slug}`)}
                className={`block w-full text-left text-sm py-1 hover:text-primary ${categorySlug === c.slug ? "text-primary font-medium" : ""}`}
                data-testid={`filter-cat-${c.slug}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Price range</h4>
        <Slider
          value={priceRange}
          onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])}
          min={0}
          max={250}
          step={5}
          className="mb-3"
          data-testid="slider-price"
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>${priceRange[0]}</span>
          <span>${priceRange[1]}+</span>
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Skin type</h4>
        <div className="space-y-2">
          {SKIN_TYPES.map((t) => (
            <label key={t} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary">
              <Checkbox
                checked={selectedSkinTypes.includes(t)}
                onCheckedChange={(v) => {
                  setSelectedSkinTypes((prev) =>
                    v ? [...prev, t] : prev.filter((x) => x !== t),
                  );
                }}
                data-testid={`filter-skin-${t.toLowerCase()}`}
              />
              {t}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Concerns</h4>
        <div className="space-y-2">
          {CONCERNS.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary">
              <Checkbox
                checked={selectedConcerns.includes(c)}
                onCheckedChange={(v) => {
                  setSelectedConcerns((prev) =>
                    v ? [...prev, c] : prev.filter((x) => x !== c),
                  );
                }}
                data-testid={`filter-concern-${c.toLowerCase().replace(/\s/g, "-")}`}
              />
              {c}
            </label>
          ))}
        </div>
      </div>

      {(selectedSkinTypes.length > 0 || selectedConcerns.length > 0 || priceRange[0] > 0 || priceRange[1] < 250) && (
        <Button
          variant="outline"
          onClick={() => {
            setSelectedSkinTypes([]); setSelectedConcerns([]); setPriceRange([0, 250]);
          }}
          className="w-full"
          data-testid="button-clear-filters"
        >
          Clear all filters
        </Button>
      )}
    </div>
  );

  const pageTitle = vendor ? `${vendor.brandName} — Shop all products` : category ? `${category.name}` : initialSearch ? `Search: ${initialSearch}` : "All products";
  const pageDesc = vendor ? `Shop ${vendor.brandName} at Cosmetic Center. ${vendor.description ?? ""}`.slice(0, 160) : category ? `Shop ${category.name} from the most-loved beauty brands.` : "Browse 6,000+ beauty products from indie & luxury brands.";

  return (
    <>
      <SEO title={pageTitle} description={pageDesc} />
      {vendor && (
        <section className="relative h-64 md:h-80 overflow-hidden">
          <img src={vendor.bannerUrl} alt={vendor.brandName} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 py-8">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-card border-4 border-background overflow-hidden shadow-lg">
                <img src={vendor.logoUrl} alt="" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="font-serif text-3xl md:text-5xl font-bold" data-testid="text-vendor-title">{vendor.brandName}</h1>
                <p className="text-muted-foreground mt-1">{vendor.tagline}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 py-8">
        {!vendor && (
          <div className="mb-8">
            <h1 className="font-serif text-3xl md:text-4xl font-bold" data-testid="text-page-title">{title}</h1>
            {category && <p className="text-muted-foreground mt-2">{category.description}</p>}
            {!isLoading && (
              <p className="text-sm text-muted-foreground mt-2" data-testid="text-product-count">
                {products.length} {products.length === 1 ? "product" : "products"}
              </p>
            )}
          </div>
        )}

        {vendor?.story && (
          <div className="bg-secondary rounded-xl p-6 mb-8">
            <h3 className="font-serif text-xl font-semibold mb-2">Our story</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{vendor.story}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-[260px,1fr] gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <FiltersPanel />
          </aside>

          <div>
            {/* Sort/filter bar */}
            <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-border">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden" data-testid="button-mobile-filters">
                    <Filter className="w-4 h-4 mr-2" /> Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                  <div className="mt-6"><FiltersPanel /></div>
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm text-muted-foreground hidden sm:inline">Sort by</span>
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="w-[180px]" data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="popular">Most popular</SelectItem>
                    <SelectItem value="rating">Highest rated</SelectItem>
                    <SelectItem value="price_asc">Price: low to high</SelectItem>
                    <SelectItem value="price_desc">Price: high to low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active filter chips */}
            {(selectedSkinTypes.length > 0 || selectedConcerns.length > 0) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedSkinTypes.map((t) => (
                  <Badge key={t} variant="secondary" className="gap-1">
                    {t}
                    <button onClick={() => setSelectedSkinTypes((p) => p.filter((x) => x !== t))}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {selectedConcerns.map((c) => (
                  <Badge key={c} variant="secondary" className="gap-1">
                    {c}
                    <button onClick={() => setSelectedConcerns((p) => p.filter((x) => x !== c))}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-square w-full" />
                ))}
              </div>
            ) : (
              <ProductGrid products={products} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
