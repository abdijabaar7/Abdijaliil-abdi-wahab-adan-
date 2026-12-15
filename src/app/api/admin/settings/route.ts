import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-session";
import { siteSettingsPatchSchema } from "@/lib/validation/schemas";
import { updateSiteSettingsAsAdmin } from "@/lib/data/clinical-repository";

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = siteSettingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  try {
    const updated = await updateSiteSettingsAsAdmin(parsed.data, session.email);
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Settings update failed" }, { status: 500 });
  }
}
