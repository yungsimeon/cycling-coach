import { exchangeCodeForTokens } from "@/lib/wahoo/oauth";
import { cookies } from "next/headers";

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

  const tokens = await exchangeCodeForTokens(code, {
    clientId,
    clientSecret,
    redirectUri,
  });

  return new Response(
    `Tokens OK, valid until ${tokens.expiresAt.toISOString()}`,
  );
}
