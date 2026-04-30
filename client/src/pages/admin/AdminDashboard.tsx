import { useQuery } from "@tanstack/react-query";
import { DollarSign, ShoppingBag, Users, Package, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/AdminLayout";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/format";

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  ordersByStatus: { status: string; count: number }[];
  recentOrders: { id: string; orderNumber: string; total: string; status: string; createdAt: string; user: { fullName: string } }[];
  topProducts: { id: string; name: string; salesCount: number; primaryImage: string }[];
}

const statusColors: Record<string, string> = {
  processing: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  shipped: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  delivered: "bg-green-500/10 text-green-700 dark:text-green-400",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export default function AdminDashboard() {
  const { data, isLoading } = useQuery<Stats>({ queryKey: ["/api/admin/stats"] });

  return (
    <AdminLayout>
      <SEO title="Admin overview" description="Marketplace overview and metrics" />
      <div className="space-y-8">
        <div>
          <h2 className="font-serif text-2xl font-bold mb-1">Overview</h2>
          <p className="text-sm text-muted-foreground">A quick look at your marketplace today.</p>
        </div>

        {isLoading || !data ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={DollarSign} label="Revenue" value={formatPrice(data.totalRevenue)} accent="text-primary" testId="stat-revenue" />
              <StatCard icon={ShoppingBag} label="Orders" value={data.totalOrders.toString()} testId="stat-orders" />
              <StatCard icon={Users} label="Customers" value={data.totalCustomers.toString()} testId="stat-customers" />
              <StatCard icon={Package} label="Products" value={data.totalProducts.toString()} testId="stat-products" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-4">Orders by status</h3>
                <div className="space-y-3">
                  {data.ordersByStatus.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
                  {data.ordersByStatus.map((s) => {
                    const pct = data.totalOrders > 0 ? (s.count / data.totalOrders) * 100 : 0;
                    return (
                      <div key={s.status} data-testid={`status-bar-${s.status}`}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize">{s.status}</span>
                          <span className="text-muted-foreground">{s.count} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Top selling products
                </h3>
                <div className="space-y-2">
                  {data.topProducts.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg hover-elevate" data-testid={`top-product-${p.id}`}>
                      <img src={p.primaryImage} alt="" className="w-10 h-10 rounded-md object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.salesCount} sold</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Recent orders</h3>
                <Link href="/admin/orders" className="text-sm text-primary hover:underline" data-testid="link-view-all-orders">View all</Link>
              </div>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="text-left p-3">Order</th>
                      <th className="text-left p-3">Customer</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-right p-3">Total</th>
                      <th className="text-right p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentOrders.length === 0 && (
                      <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No orders yet</td></tr>
                    )}
                    {data.recentOrders.map((o) => (
                      <tr key={o.id} className="border-t border-border" data-testid={`row-order-${o.id}`}>
                        <td className="p-3 font-mono text-xs">{o.orderNumber}</td>
                        <td className="p-3">{o.user.fullName}</td>
                        <td className="p-3">
                          <Badge variant="outline" className={statusColors[o.status]}>{o.status}</Badge>
                        </td>
                        <td className="p-3 text-right font-medium">{formatPrice(parseFloat(o.total))}</td>
                        <td className="p-3 text-right text-muted-foreground">{formatDate(o.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function StatCard({ icon: Icon, label, value, accent = "", testId }: { icon: any; label: string; value: string; accent?: string; testId: string }) {
  return (
    <div className="border border-border rounded-xl p-4" data-testid={testId}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase text-muted-foreground tracking-wider">{label}</span>
        <Icon className={`w-4 h-4 ${accent || "text-muted-foreground"}`} />
      </div>
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}
