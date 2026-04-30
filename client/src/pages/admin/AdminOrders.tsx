import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { AdminLayout } from "@/components/AdminLayout";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatPrice, formatDate } from "@/lib/format";

interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  paymentMethod: string;
  trackingNumber: string | null;
  createdAt: string;
  user: { id: string; fullName: string; email: string };
  items: { id: string; productName: string; variantName: string | null; quantity: number; totalPrice: string; productImage: string }[];
}

const statusColors: Record<string, string> = {
  processing: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  shipped: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  delivered: "bg-green-500/10 text-green-700 dark:text-green-400",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export default function AdminOrders() {
  const [filter, setFilter] = useState<string>("all");
  const [editing, setEditing] = useState<AdminOrder | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [tracking, setTracking] = useState("");
  const { toast } = useToast();

  const { data: orders = [], isLoading } = useQuery<AdminOrder[]>({ queryKey: ["/api/admin/orders"] });

  const update = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      const r = await apiRequest("PATCH", `/api/admin/orders/${editing.id}`, {
        status: newStatus,
        trackingNumber: tracking || null,
      });
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "Order updated" });
      setEditing(null);
    },
    onError: (e: Error) => toast({ title: "Update failed", description: e.message, variant: "destructive" }),
  });

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <AdminLayout>
      <SEO title="Manage orders" />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-serif text-2xl font-bold mb-1">Orders</h2>
          <p className="text-sm text-muted-foreground">{orders.length} total</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44" data-testid="select-filter-status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left p-3">Order #</th>
                <th className="text-left p-3">Customer</th>
                <th className="text-left p-3">Items</th>
                <th className="text-left p-3">Status</th>
                <th className="text-right p-3">Total</th>
                <th className="text-right p-3">Date</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No orders match this filter</td></tr>
              )}
              {filtered.map((o) => (
                <tr key={o.id} className="border-t border-border" data-testid={`row-admin-order-${o.id}`}>
                  <td className="p-3 font-mono text-xs">{o.orderNumber}</td>
                  <td className="p-3">
                    <p className="font-medium">{o.user.fullName}</p>
                    <p className="text-xs text-muted-foreground">{o.user.email}</p>
                  </td>
                  <td className="p-3 text-muted-foreground">{o.items.length} item{o.items.length === 1 ? "" : "s"}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={statusColors[o.status]}>{o.status}</Badge>
                  </td>
                  <td className="p-3 text-right font-medium">{formatPrice(parseFloat(o.total))}</td>
                  <td className="p-3 text-right text-muted-foreground">{formatDate(o.createdAt)}</td>
                  <td className="p-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(o);
                        setNewStatus(o.status);
                        setTracking(o.trackingNumber ?? "");
                      }}
                      data-testid={`button-edit-order-${o.id}`}
                    >
                      <Eye className="w-3 h-3 mr-1" /> Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order {editing?.orderNumber}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Customer</p>
                <p className="font-medium">{editing.user.fullName}</p>
                <p className="text-sm text-muted-foreground">{editing.user.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Items ({editing.items.length})</p>
                <div className="space-y-2 max-h-40 overflow-auto">
                  {editing.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-2 text-sm">
                      <img src={it.productImage} alt="" className="w-10 h-10 rounded object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate">{it.productName}</p>
                        {it.variantName && <p className="text-xs text-muted-foreground">{it.variantName}</p>}
                      </div>
                      <span>×{it.quantity}</span>
                      <span className="font-medium w-16 text-right">{formatPrice(parseFloat(it.totalPrice))}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger data-testid="select-new-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tracking number (optional)</Label>
                <Input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. 1Z999AA10123456784" data-testid="input-tracking" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={() => update.mutate()} disabled={update.isPending} data-testid="button-save-order">
              {update.isPending ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
