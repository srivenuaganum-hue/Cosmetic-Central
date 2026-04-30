import type { ReactNode } from "react";
import { Link, useLocation, Redirect } from "wouter";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  TicketPercent,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!user) return <Redirect to="/auth" />;
  if (user.role !== "admin") return <Redirect to="/" />;

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1 mb-1" data-testid="link-back-storefront">
              <ArrowLeft className="w-3 h-3" /> Back to storefront
            </Link>
            <h1 className="font-serif text-3xl font-bold">Admin</h1>
          </div>
          <div className="text-right text-sm">
            <p className="font-medium" data-testid="text-admin-name">{user.fullName}</p>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[220px,1fr] gap-6">
          <aside className="lg:sticky top-6 self-start bg-card border border-card-border rounded-xl p-3 space-y-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = location === item.href || (item.href !== "/admin" && location.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover-elevate"
                  }`}
                  data-testid={`link-admin-${item.label.toLowerCase()}`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </aside>

          <main className="bg-card border border-card-border rounded-xl p-6 min-h-[calc(100vh-12rem)]">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
