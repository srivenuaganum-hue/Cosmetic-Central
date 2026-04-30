import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { AdminLayout } from "@/components/AdminLayout";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDate } from "@/lib/format";
import type { Coupon } from "@shared/schema";

interface FormState {
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  minPurchase: string;
  validUntil: string;
  isActive: boolean;
}

const empty: FormState = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "10",
  minPurchase: "0",
  validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  isActive: true,
};

export default function AdminCoupons() {
  const [editing, setEditing] = useState<Coupon | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Coupon | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const { toast } = useToast();

  const { data: coupons = [], isLoading } = useQuery<Coupon[]>({ queryKey: ["/api/admin/coupons"] });

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        code: form.code.toUpperCase().trim(),
        description: form.description,
        discountType: form.discountType,
        discountValue: form.discountValue,
        minPurchase: form.minPurchase,
        validUntil: new Date(form.validUntil).toISOString(),
        isActive: form.isActive,
      };
      if (editing === "new") {
        const r = await apiRequest("POST", "/api/admin/coupons", payload);
        return r.json();
      } else if (editing) {
        const r = await apiRequest("PATCH", `/api/admin/coupons/${editing.id}`, payload);
        return r.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/coupons"] });
      toast({ title: editing === "new" ? "Coupon created" : "Coupon updated" });
      setEditing(null);
    },
    onError: (e: Error) => toast({ title: "Save failed", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/admin/coupons/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/coupons"] });
      toast({ title: "Coupon deleted" });
      setConfirmDelete(null);
    },
  });

  const openCreate = () => {
    setForm(empty);
    setEditing("new");
  };
  const openEdit = (c: Coupon) => {
    setForm({
      code: c.code,
      description: c.description,
      discountType: c.discountType as "percentage" | "fixed",
      discountValue: c.discountValue,
      minPurchase: c.minPurchase,
      validUntil: new Date(c.validUntil).toISOString().slice(0, 10),
      isActive: c.isActive,
    });
    setEditing(c);
  };

  return (
    <AdminLayout>
      <SEO title="Coupons" />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-serif text-2xl font-bold mb-1">Coupons</h2>
          <p className="text-sm text-muted-foreground">{coupons.length} active codes</p>
        </div>
        <Button onClick={openCreate} className="rounded-full" data-testid="button-new-coupon">
          <Plus className="w-4 h-4 mr-2" /> New coupon
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : coupons.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>No coupons yet. Create one to start offering discounts.</p>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left p-3">Code</th>
                <th className="text-left p-3">Description</th>
                <th className="text-left p-3">Discount</th>
                <th className="text-right p-3">Min purchase</th>
                <th className="text-left p-3">Valid until</th>
                <th className="text-center p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id} className="border-t border-border" data-testid={`row-coupon-${c.id}`}>
                  <td className="p-3 font-mono font-bold">{c.code}</td>
                  <td className="p-3 text-muted-foreground line-clamp-1">{c.description}</td>
                  <td className="p-3">
                    {c.discountType === "percentage" ? `${parseFloat(c.discountValue).toFixed(0)}%` : `$${parseFloat(c.discountValue).toFixed(2)}`} off
                  </td>
                  <td className="p-3 text-right">${parseFloat(c.minPurchase).toFixed(2)}</td>
                  <td className="p-3 text-muted-foreground">{formatDate(c.validUntil)}</td>
                  <td className="p-3 text-center">
                    <Badge variant={c.isActive ? "default" : "outline"}>{c.isActive ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => openEdit(c)} data-testid={`button-edit-coupon-${c.id}`}>
                        <Edit2 className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="outline" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setConfirmDelete(c)} data-testid={`button-delete-coupon-${c.id}`}>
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
            <DialogTitle>{editing === "new" ? "New coupon" : "Edit coupon"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Code</Label>
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="SUMMER20" data-testid="input-coupon-code" />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={form.discountType} onValueChange={(v) => setForm({ ...form, discountType: v as any })}>
                  <SelectTrigger data-testid="select-discount-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage off</SelectItem>
                    <SelectItem value="fixed">Fixed amount off</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="20% off summer collection" data-testid="input-coupon-desc" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Value</Label>
                <Input type="number" step="0.01" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} data-testid="input-coupon-value" />
              </div>
              <div>
                <Label>Min purchase ($)</Label>
                <Input type="number" step="0.01" value={form.minPurchase} onChange={(e) => setForm({ ...form, minPurchase: e.target.value })} data-testid="input-coupon-min" />
              </div>
              <div>
                <Label>Valid until</Label>
                <Input type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} data-testid="input-coupon-valid" />
              </div>
            </div>
            <label className="flex items-center justify-between border border-border rounded-lg p-3">
              <span className="text-sm font-medium">Active</span>
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} data-testid="toggle-coupon-active" />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending} data-testid="button-save-coupon">
              {save.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete coupon {confirmDelete?.code}?</AlertDialogTitle>
            <AlertDialogDescription>Customers will no longer be able to redeem this code.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmDelete && del.mutate(confirmDelete.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
