import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });

  const destination = error
    ? "/account?error=signout"
    : "/account?loggedOut=1";

  return NextResponse.redirect(new URL(destination, request.url), {
    status: 303,
  });
}
