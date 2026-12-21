import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", request.url));

  const state = crypto.randomUUID();
  const baseUrl = "https://api.wahooligan.com/oauth/authorize";

  const client_id = process.env.WAHOO_CLIENT_ID;
  const redirect_uri = process.env.WAHOO_REDIRECT_URI;

  if (!client_id || !redirect_uri)
    return new Response("Wahoo details not configured", { status: 500 });

  const params = new URLSearchParams({
    client_id,
    redirect_uri,
    scope: "user_read workouts_read plans_read plans_write offline_data",
    response_type: "code",
    state,
  });

  const response = NextResponse.redirect(`${baseUrl}?${params}`);
  response.cookies.set("wahoo_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 600,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
