import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, Heart, User, Menu, X, LogOut, Sparkles, Package, LayoutDashboard } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import type { Category, CartItemWithProduct } from "@shared/schema";

export function Header() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["/api/categories"] });
  const { data: cart = [] } = useQuery<CartItemWithProduct[]>({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/products?search=${encodeURIComponent(search.trim())}`);
      setMobileOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      {/* Top promotional bar */}
      <div className="bg-primary text-primary-foreground text-xs text-center py-2 px-4">
        Free shipping on orders over $50 · Use code <span className="font-semibold">WELCOME10</span> for 10% off your first order
      </div>

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20 gap-4">
          {/* Logo */}
          <Link href="/" data-testid="link-home" className="flex items-center gap-2 shrink-0">
              <Sparkles className="w-6 h-6 text-primary" />
              <span className="font-serif text-xl md:text-2xl font-bold tracking-tight">
                COSMETIC<span className="text-primary"> CENTER</span>
              </span>
            </Link>

          {/* Desktop search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for products, brands, or beauty tips..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 h-11 rounded-full"
                data-testid="input-search"
              />
            </div>
          </form>

          {/* Desktop nav icons */}
          <div className="flex items-center gap-1">
            <Link href="/advisor">
              <Button variant="ghost" size="icon" className="hidden md:inline-flex" data-testid="button-advisor" title="AI Beauty Advisor">
                <Sparkles className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/wishlist">
              <Button variant="ghost" size="icon" data-testid="button-wishlist" title="Wishlist">
                <Heart className="w-5 h-5" />
              </Button>
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid="button-account">
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="font-medium" data-testid="text-user-name">{user.fullName}</span>
                      <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
                      <span className="text-xs text-primary font-normal mt-1">{user.loyaltyPoints} loyalty points</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <Link href="/account">
                    <DropdownMenuItem data-testid="menu-account"><User className="w-4 h-4 mr-2" />My Account</DropdownMenuItem>
                  </Link>
                  <Link href="/orders">
                    <DropdownMenuItem data-testid="menu-orders"><Package className="w-4 h-4 mr-2" />Orders</DropdownMenuItem>
                  </Link>
                  <Link href="/wishlist">
                    <DropdownMenuItem data-testid="menu-wishlist"><Heart className="w-4 h-4 mr-2" />Wishlist</DropdownMenuItem>
                  </Link>
                  {user.role === "admin" && (
                    <>
                      <DropdownMenuSeparator />
                      <Link href="/admin">
                        <DropdownMenuItem data-testid="menu-admin" className="text-primary">
                          <LayoutDashboard className="w-4 h-4 mr-2" />Admin dashboard
                        </DropdownMenuItem>
                      </Link>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout()} data-testid="menu-logout">
                    <LogOut className="w-4 h-4 mr-2" />Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth">
                <Button variant="ghost" size="icon" data-testid="button-signin" title="Sign in">
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            )}

            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative" data-testid="button-cart">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 min-w-5 px-1 flex items-center justify-center text-[10px]" data-testid="badge-cart-count">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Mobile menu trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-mobile-menu">
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <SheetHeader>
                  <SheetTitle className="font-serif">Browse</SheetTitle>
                </SheetHeader>
                <form onSubmit={handleSearch} className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search products..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-mobile"
                    />
                  </div>
                </form>
                <nav className="mt-6 space-y-1">
                  <Link href="/products" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-md hover-elevate font-medium">
                    All Products
                  </Link>
                  {categories.map((c) => (
                    <Link key={c.id} href={`/category/${c.slug}`} onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-md hover-elevate" data-testid={`link-mobile-cat-${c.slug}`}>
                      {c.name}
                    </Link>
                  ))}
                  <Link href="/brands" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-md hover-elevate font-medium">
                    Brands
                  </Link>
                  <Link href="/advisor" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-md hover-elevate font-medium text-primary">
                    AI Beauty Advisor
                  </Link>
                  {user?.role === "admin" && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)} className="block py-2 px-3 rounded-md hover-elevate font-medium text-primary border-t border-border mt-2 pt-3" data-testid="link-mobile-admin">
                      Admin dashboard
                    </Link>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Categories nav (desktop) */}
        <nav className="hidden md:flex items-center gap-6 h-12 text-sm">
          <Link href="/products" className="hover:text-primary transition-colors font-medium" data-testid="nav-all">All Products</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="hover:text-primary transition-colors" data-testid={`nav-cat-${c.slug}`}>{c.name}</Link>
          ))}
          <Link href="/brands" className="hover:text-primary transition-colors" data-testid="nav-brands">Brands</Link>
          <Link href="/products?bestSeller=true" className="hover:text-primary transition-colors text-accent">Best Sellers</Link>
          <Link href="/products?flashDeal=true" className="hover:text-primary transition-colors font-semibold text-destructive">Flash Deals</Link>
        </nav>
      </div>
    </header>
  );
}
