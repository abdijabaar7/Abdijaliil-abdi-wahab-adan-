import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from "@/lib/supabase/server";
import { isLocalDemoMode, isSupabaseConfigured } from "@/lib/supabase/config";

export const DEMO_ADMIN_COOKIE = "dr-abdijalil-demo-admin";

export interface AdminSession {
  userId: string;
  email: string;
  role: "admin" | "demo";
}

function getDemoSigningSecret(): string {
  return (
    process.env.DEMO_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "dr-abdijalil-local-demo-signing-key"
  );
}

export function signDemoToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, role: "demo", exp: Date.now() + 8 * 3600 * 1000 }),
    "utf8",
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getDemoSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyDemoToken(token: string): AdminSession | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getDemoSigningSecret())
    .update(payload)
    .digest("base64url");
  if (
    sig.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { userId: "demo-admin", email: parsed.email, role: "demo" };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isSupabaseConfigured()) {
    const sb = await createServerSupabaseClient();
    if (!sb) return null;
    const {
      data: { user },
      error,
    } = await sb.auth.getUser();
    if (error || !user || !user.email) return null;

    const adminClient = createServiceRoleSupabaseClient();
    if (!adminClient) return null;

    const { data: adminRow } = await adminClient
      .from("admin_users")
      .select("id, email, is_active")
      .eq("auth_user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) return null;

    return {
      userId: user.id,
      email: adminRow.email || user.email,
      role: "admin",
    };
  }

  if (isLocalDemoMode()) {
    const cookieStore = await cookies();
    const token = cookieStore.get(DEMO_ADMIN_COOKIE)?.value;
    if (!token) return null;
    return verifyDemoToken(token);
  }

  return null;
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
