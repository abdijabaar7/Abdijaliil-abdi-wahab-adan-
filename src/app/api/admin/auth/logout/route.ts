import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_ADMIN_COOKIE } from "@/lib/auth/admin-session";

export async function POST() {
  if (isSupabaseConfigured()) {
    const sb = await createServerSupabaseClient();
    await sb?.auth.signOut();
  }

  const response = NextResponse.json({ signedOut: true });
  response.cookies.set(DEMO_ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
