import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/AdminLayout";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

interface AdminUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  loyaltyPoints: number;
  createdAt: string;
}

export default function AdminUsers() {
  const { data: users = [], isLoading } = useQuery<AdminUser[]>({ queryKey: ["/api/admin/users"] });

  return (
    <AdminLayout>
      <SEO title="Customers" />
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold mb-1">Customers</h2>
        <p className="text-sm text-muted-foreground">{users.length} accounts</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Username</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Role</th>
                <th className="text-right p-3">Points</th>
                <th className="text-right p-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-border" data-testid={`row-user-${u.id}`}>
                  <td className="p-3 font-medium">{u.fullName}</td>
                  <td className="p-3 text-muted-foreground">@{u.username}</td>
                  <td className="p-3 text-muted-foreground">{u.email}</td>
                  <td className="p-3">
                    <Badge variant={u.role === "admin" ? "default" : "outline"} className="capitalize">{u.role}</Badge>
                  </td>
                  <td className="p-3 text-right">{u.loyaltyPoints.toLocaleString()}</td>
                  <td className="p-3 text-right text-muted-foreground">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
