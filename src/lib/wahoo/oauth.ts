import { wahooTokenResponseSchema } from "./schema";

export type WahooConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

export type WahooTokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
};

export async function exchangeCodeForTokens(
  code: string,
  config: WahooConfig,
): Promise<WahooTokens> {
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    code,
    grant_type: "authorization_code",
  });

  return requestToken(params);
}

export async function refreshTokens(
  refreshToken: string,
  config: WahooConfig,
): Promise<WahooTokens> {
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  return requestToken(params);
}

async function requestToken(params: URLSearchParams): Promise<WahooTokens> {
  const response = await fetch("https://api.wahooligan.com/oauth/token", {
    method: "POST",
    body: params,
  });

  if (!response.ok)
    throw new Error(
      `Wahoo token request failed (${response.status}): ${await response.text()}`,
    );

  const json = await response.json();
  const tokens = wahooTokenResponseSchema.safeParse(json);
  if (!tokens.success) throw new Error("Unexpected token response from Wahoo");

  const expiresAt = new Date(Date.now() + tokens.data.expires_in * 1000);

  return {
    accessToken: tokens.data.access_token,
    refreshToken: tokens.data.refresh_token,
    expiresAt,
  };
}
