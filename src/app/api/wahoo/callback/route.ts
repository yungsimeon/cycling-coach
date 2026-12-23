import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { fetchWahooUser } from "@/lib/wahoo/api";
import { exchangeCodeForTokens } from "@/lib/wahoo/oauth";
import { cookies } from "next/headers";

const UNIQUE_VIOLATION = "23505";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error || !code || !state)
    return new Response("Wahoo connection was cancelled", { status: 400 });

  const cookieStore = await cookies();
  const cookieState = cookieStore.get("wahoo_oauth_state")?.value;

  if (!cookieState || state !== cookieState)
    return new Response("The request is invalid", { status: 400 });

  cookieStore.delete("wahoo_oauth_state");

  const clientId = process.env.WAHOO_CLIENT_ID;
  const clientSecret = process.env.WAHOO_CLIENT_SECRET;
  const redirectUri = process.env.WAHOO_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri)
    return new Response("Wahoo isn't configured.", { status: 500 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Please log in again.", { status: 401 });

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
      return new Response(
        "Wahoo account is already connected to another user.",
        { status: 409 },
      );
    console.error(upsertError);
    return new Response("Couldn't update Wahoo connection", { status: 500 });
  }

  return new Response(
    `Tokens OK, valid until ${tokens.expiresAt.toISOString()}`,
  );
}
