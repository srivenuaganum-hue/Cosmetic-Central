import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Star, ShieldCheck } from "lucide-react";
import type { Vendor } from "@shared/schema";
import { SEO } from "@/components/SEO";

export default function Brands() {
  const { data: vendors = [] } = useQuery<Vendor[]>({ queryKey: ["/api/vendors"] });

  return (
    <div className="container mx-auto px-4 py-8">

  <SEO title="All brands" description="Shop the most-loved indie and luxury beauty brands at Cosmetic Center." />
      <div className="text-center mb-12">
        <h1 className="font-serif text-3xl md:text-5xl font-bold mb-3">Our brands</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">From cult-favorite indies to luxury houses, every brand is hand-picked by our beauty experts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((v) => (
          <Link key={v.id} href={`/brand/${v.slug}`} className="group block bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg transition-shadow" data-testid={`card-vendor-${v.slug}`}>
              <div className="h-48 bg-muted relative overflow-hidden">
                <img src={v.bannerUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-muted overflow-hidden -mt-12 border-4 border-card">
                    <img src={v.logoUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold flex items-center gap-1">
                      {v.brandName}
                      {v.verified && <ShieldCheck className="w-4 h-4 text-primary" />}
                    </h3>
                    <p className="text-xs text-muted-foreground">{v.tagline}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{v.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span className="font-medium">{Number(v.rating).toFixed(1)}</span>
                  </div>
                  <span className="text-muted-foreground">{v.productCount} products</span>
                </div>
              </div>
            </Link>
        ))}
      </div>
    </div>
  );
}
