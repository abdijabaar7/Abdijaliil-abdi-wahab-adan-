import { requireAdminSession } from "@/lib/auth/admin-session";
import { getAdminPortalSnapshot } from "@/lib/data/clinical-repository";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();
  const snapshot = await getAdminPortalSnapshot();

  return (
    <AdminWorkspace
      adminEmail={session.email}
      adminRole={session.role}
      initialData={snapshot}
    />
  );
}
