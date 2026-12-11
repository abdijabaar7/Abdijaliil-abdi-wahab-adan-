import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/admin-session";
import { isLocalDemoMode } from "@/lib/supabase/config";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage() {
  const existing = await getAdminSession();
  if (existing) {
    redirect("/admin/dashboard");
  }
  return <AdminLoginForm demoModeAvailable={isLocalDemoMode()} />;
}
