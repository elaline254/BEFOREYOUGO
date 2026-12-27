import { NextResponse, type NextRequest } from "next/server";
import { getSafeLocalPath } from "@/lib/auth/safe-redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const nextPath = getSafeLocalPath(
    request.nextUrl.searchParams.get("next"),
    "/account"
  );

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const destination = new URL(nextPath, request.url);
      destination.searchParams.set("verified", "1");
      return NextResponse.redirect(destination);
    }
  }

  const failureDestination = new URL("/account", request.url);
  failureDestination.searchParams.set("error", "auth");
  failureDestination.searchParams.set("mode", "login");
  failureDestination.searchParams.set("next", nextPath);
  return NextResponse.redirect(failureDestination);
}
