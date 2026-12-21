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

  return new Response("State ok", { status: 200 });
}
