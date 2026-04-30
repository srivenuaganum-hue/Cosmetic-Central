import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2, MapPin, Plus, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Address } from "@shared/schema";
import { SEO } from "@/components/SEO";

export default function Account() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "United States", isDefault: false,
  });

  const { data: addresses = [] } = useQuery<Address[]>({
    queryKey: ["/api/addresses"],
    enabled: !!user,
  });

  const addAddress = useMutation({
    mutationFn: async () => { await apiRequest("POST", "/api/addresses", form); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addresses"] });
      setOpen(false);
      setForm({ fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "United States", isDefault: false });
      toast({ title: "Address added" });
    },
  });

  const removeAddress = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/addresses/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addresses"] });
      toast({ title: "Address removed" });
    },
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">

  <SEO title="My account" description="Manage your Cosmetic Center profile, addresses and preferences." />
        <h1 className="font-serif text-2xl font-bold mb-4">Sign in to view your account</h1>
        <Link href="/auth"><Button>Sign in</Button></Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="font-serif text-3xl md:text-4xl font-bold mb-8">My account</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Welcome back</p>
            <p className="font-serif text-xl font-bold">{user.fullName}</p>
            <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <Badge className="mb-2"><Sparkles className="w-3 h-3 mr-1" /> Beauty Insider</Badge>
            <p className="text-3xl font-bold" data-testid="text-loyalty-points">{user.loyaltyPoints}</p>
            <p className="text-xs text-muted-foreground">loyalty points</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Quick links</p>
            <div className="space-y-1">
              <Link href="/orders" className="block text-sm hover:text-primary">Order history</Link>
              <Link href="/wishlist" className="block text-sm hover:text-primary">Wishlist</Link>
              <Link href="/advisor" className="block text-sm hover:text-primary">Beauty Advisor</Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl font-semibold">Saved addresses</h2>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="button-add-address"><Plus className="w-4 h-4 mr-1" /> Add address</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add a new address</DialogTitle></DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); addAddress.mutate(); }} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2"><Label>Full name</Label><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
                    <div className="col-span-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
                    <div className="col-span-2"><Label>Address line 1</Label><Input value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} required /></div>
                    <div className="col-span-2"><Label>Address line 2</Label><Input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} /></div>
                    <div><Label>City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
                    <div><Label>State</Label><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required /></div>
                    <div><Label>Postal code</Label><Input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} required /></div>
                    <div><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required /></div>
                  </div>
                  <Button type="submit" disabled={addAddress.isPending} className="w-full">Save address</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No saved addresses yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {addresses.map((a) => (
                <div key={a.id} className="border border-border rounded-lg p-4 relative" data-testid={`address-${a.id}`}>
                  {a.isDefault && <Badge variant="secondary" className="absolute top-2 right-2 text-[10px]">Default</Badge>}
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                    <div className="text-sm flex-1">
                      <p className="font-medium">{a.fullName}</p>
                      <p className="text-muted-foreground">{a.phone}</p>
                      <p className="mt-1">{a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ""}</p>
                      <p>{a.city}, {a.state} {a.postalCode}</p>
                      <p>{a.country}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeAddress.mutate(a.id)} data-testid={`button-remove-${a.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
