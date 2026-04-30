import { Link } from "wouter";
import { Sparkles, Instagram, Facebook, Twitter, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-secondary mt-20 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
                <Sparkles className="w-6 h-6 text-primary" />
                <span className="font-serif text-xl font-bold">COSMETIC<span className="text-primary"> CENTER</span></span>
              </Link>
            <p className="text-sm text-muted-foreground mb-4">
              Your destination for premium beauty from the world's most-loved brands.
            </p>
            <div className="flex gap-3">
              <a href="#" className="text-muted-foreground hover:text-primary"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary"><Youtube className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/category/skincare" className="hover:text-foreground">Skincare</Link></li>
              <li><Link href="/category/makeup" className="hover:text-foreground">Makeup</Link></li>
              <li><Link href="/category/fragrance" className="hover:text-foreground">Fragrance</Link></li>
              <li><Link href="/category/haircare" className="hover:text-foreground">Haircare</Link></li>
              <li><Link href="/brands" className="hover:text-foreground">All Brands</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Discover</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/advisor" className="hover:text-foreground">Beauty Advisor</Link></li>
              <li><Link href="/products?newArrival=true" className="hover:text-foreground">New Arrivals</Link></li>
              <li><Link href="/products?bestSeller=true" className="hover:text-foreground">Best Sellers</Link></li>
              <li><Link href="/products?flashDeal=true" className="hover:text-foreground">Flash Deals</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Help</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground">Customer Service</a></li>
              <li><a href="#" className="hover:text-foreground">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-foreground">Track Order</a></li>
              <li><a href="#" className="hover:text-foreground">Contact Us</a></li>
              <li><a href="#" className="hover:text-foreground">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground">About Us</a></li>
              <li><a href="#" className="hover:text-foreground">Sell with Us</a></li>
              <li><a href="#" className="hover:text-foreground">Press</a></li>
              <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-foreground">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} COSMETIC CENTER. All rights reserved.</p>
          <p>Crafted with care for beauty lovers worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
