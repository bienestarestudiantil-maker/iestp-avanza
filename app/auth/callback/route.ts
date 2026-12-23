import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/cursos";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const allowedDomainsRaw = process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN;
      const email = (data.user.email || "").toLowerCase();

      if (allowedDomainsRaw) {
        const allowedDomains = allowedDomainsRaw
          .split(",")
          .map((d) => d.trim().toLowerCase())
          .filter(Boolean);
        const isAllowed = allowedDomains.some((d) => email.endsWith(`@${d}`));

        if (!isAllowed) {
          await supabase.auth.signOut();
          return NextResponse.redirect(
            `${origin}/login?error=dominio_no_permitido`
          );
        }
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_error`);
}
