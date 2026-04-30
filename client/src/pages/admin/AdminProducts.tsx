import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Trash2, Edit2, Search } from "lucide-react";
import { AdminLayout } from "@/components/AdminLayout";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatPrice } from "@/lib/format";
import type { ProductWithDetails } from "@shared/schema";

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<ProductWithDetails | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ProductWithDetails | null>(null);
  const [form, setForm] = useState({ basePrice: "", stockQuantity: 0, discountPercentage: 0, featured: false, bestSeller: false, newArrival: false, flashDeal: false });
  const { toast } = useToast();

  const { data: products = [], isLoading } = useQuery<ProductWithDetails[]>({ queryKey: ["/api/products", "admin-all"], queryFn: async () => {
    const r = await fetch("/api/products?limit=200", { credentials: "include" });
    return r.json();
  } });

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter(p => p.name.toLowerCase().includes(q) || p.vendor.brandName.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }, [products, search]);

  const update = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      const r = await apiRequest("PATCH", `/api/admin/products/${editing.id}`, form);
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product updated" });
      setEditing(null);
    },
    onError: (e: Error) => toast({ title: "Update failed", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted" });
      setConfirmDelete(null);
    },
    onError: (e: Error) => toast({ title: "Delete failed", description: e.message, variant: "destructive" }),
  });

  const openEdit = (p: ProductWithDetails) => {
    setEditing(p);
    setForm({
      basePrice: p.basePrice,
      stockQuantity: p.stockQuantity,
      discountPercentage: p.discountPercentage,
      featured: p.featured,
      bestSeller: p.bestSeller,
      newArrival: p.newArrival,
      flashDeal: p.flashDeal,
    });
  };

  return (
    <AdminLayout>
      <SEO title="Manage products" />
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h2 className="font-serif text-2xl font-bold mb-1">Products</h2>
          <p className="text-sm text-muted-foreground">{products.length} products in catalog</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, brand, SKU..."
            className="pl-9 w-72"
            data-testid="input-product-search"
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left p-3">Product</th>
                <th className="text-left p-3">Brand</th>
                <th className="text-left p-3">SKU</th>
                <th className="text-right p-3">Price</th>
                <th className="text-right p-3">Stock</th>
                <th className="text-right p-3">Sales</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No products found</td></tr>
              )}
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-border" data-testid={`row-product-${p.id}`}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={p.primaryImage} alt="" className="w-10 h-10 rounded object-cover" />
                      <span className="font-medium line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.vendor.brandName}</td>
                  <td className="p-3 font-mono text-xs">{p.sku}</td>
                  <td className="p-3 text-right">{formatPrice(parseFloat(p.basePrice))}</td>
                  <td className="p-3 text-right">{p.stockQuantity}</td>
                  <td className="p-3 text-right text-muted-foreground">{p.salesCount}</td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => openEdit(p)} data-testid={`button-edit-product-${p.id}`}>
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="outline" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setConfirmDelete(p)} data-testid={`button-delete-product-${p.id}`}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editing?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Price ($)</Label>
                <Input type="number" step="0.01" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} data-testid="input-edit-price" />
              </div>
              <div>
                <Label>Stock</Label>
                <Input type="number" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: parseInt(e.target.value) || 0 })} data-testid="input-edit-stock" />
              </div>
              <div>
                <Label>Discount (%)</Label>
                <Input type="number" min="0" max="90" value={form.discountPercentage} onChange={(e) => setForm({ ...form, discountPercentage: parseInt(e.target.value) || 0 })} data-testid="input-edit-discount" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <BadgeToggle label="Featured" value={form.featured} onChange={(v) => setForm({ ...form, featured: v })} testId="toggle-featured" />
              <BadgeToggle label="Best seller" value={form.bestSeller} onChange={(v) => setForm({ ...form, bestSeller: v })} testId="toggle-bestseller" />
              <BadgeToggle label="New arrival" value={form.newArrival} onChange={(v) => setForm({ ...form, newArrival: v })} testId="toggle-newarrival" />
              <BadgeToggle label="Flash deal" value={form.flashDeal} onChange={(v) => setForm({ ...form, flashDeal: v })} testId="toggle-flashdeal" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={() => update.mutate()} disabled={update.isPending} data-testid="button-save-product">
              {update.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDelete?.name} will be permanently removed from your catalog. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmDelete && del.mutate(confirmDelete.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

function BadgeToggle({ label, value, onChange, testId }: { label: string; value: boolean; onChange: (v: boolean) => void; testId: string }) {
  return (
    <label className="flex items-center justify-between border border-border rounded-lg p-3 cursor-pointer hover-elevate">
      <span className="text-sm font-medium">{label}</span>
      <Switch checked={value} onCheckedChange={onChange} data-testid={testId} />
    </label>
  );
}
