import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { fetchWahooUser } from "@/lib/wahoo/api";
import { exchangeCodeForTokens } from "@/lib/wahoo/oauth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const UNIQUE_VIOLATION = "23505";

type WahooStatus = "error" | "cancelled" | "taken" | "connected";

function redirectToProfile(request: Request, status: WahooStatus) {
  return NextResponse.redirect(
    new URL(`/profile?wahoo=${status}`, request.url),
  );
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) return redirectToProfile(request, "cancelled");
  if (!code || !state) return redirectToProfile(request, "error");

  const cookieStore = await cookies();
  const cookieState = cookieStore.get("wahoo_oauth_state")?.value;

  if (!cookieState || state !== cookieState)
    return redirectToProfile(request, "error");

  cookieStore.delete("wahoo_oauth_state");

  const clientId = process.env.WAHOO_CLIENT_ID;
  const clientSecret = process.env.WAHOO_CLIENT_SECRET;
  const redirectUri = process.env.WAHOO_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    console.error("Wahoo env variables are missing");
    return redirectToProfile(request, "error");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Please log in again.", { status: 401 });

  try {
    const tokens = await exchangeCodeForTokens(code, {
      clientId,
      clientSecret,
      redirectUri,
    });
    const wahooUserId = await fetchWahooUser(tokens.accessToken);
    const admin = createAdminClient();

    const { error: upsertError } = await admin.from("wahoo_connections").upsert(
      {
        wahoo_user_id: wahooUserId,
        user_id: user.id,
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expires_at: tokens.expiresAt.toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (upsertError) {
      if (upsertError.code === UNIQUE_VIOLATION)
        return redirectToProfile(request, "taken");
      console.error(upsertError);
      return redirectToProfile(request, "error");
    }

    return redirectToProfile(request, "connected");
  } catch (err) {
    console.error(err);
    return redirectToProfile(request, "error");
  }
}
