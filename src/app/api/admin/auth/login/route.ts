import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from "@/lib/supabase/server";
import { isLocalDemoMode, isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_ADMIN_COOKIE, signDemoToken } from "@/lib/auth/admin-session";
import { checkRateLimit } from "@/lib/utils/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(4),
  mode: z.enum(["supabase", "demo"]).optional(),
});

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`admin-login:${clientIp}`, 8, 5 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid email and password are required" },
      { status: 400 },
    );
  }

  if (isSupabaseConfigured()) {
    const sb = await createServerSupabaseClient();
    if (!sb) {
      return NextResponse.json({ error: "Auth unavailable" }, { status: 500 });
    }

    const { data, error } = await sb.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const serviceClient = createServiceRoleSupabaseClient();
    if (!serviceClient) {
      await sb.auth.signOut();
      return NextResponse.json({ error: "Admin check unavailable" }, { status: 500 });
    }

    const { data: adminRow } = await serviceClient
      .from("admin_users")
      .select("id, is_active")
      .eq("auth_user_id", data.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) {
      await sb.auth.signOut();
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ authenticated: true });
  }

  if (isLocalDemoMode() && parsed.data.mode === "demo") {
    const token = signDemoToken(parsed.data.email);
    const response = NextResponse.json({ authenticated: true, demo: true });
    response.cookies.set(DEMO_ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 8 * 3600,
    });
    return response;
  }

  return NextResponse.json(
    { error: "Authentication service is not configured" },
    { status: 401 },
  );
}
