import { wahooUserIdSchema } from "./schema";

export async function fetchWahooUser(accessToken: string): Promise<number> {
  const response = await fetch("https://api.wahooligan.com/v1/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok)
    throw new Error(
      `Unexpected response from Wahoo, fetching user. (${response.status}): ${await response.text()}`,
    );

  const result = await response.json();
  const user = wahooUserIdSchema.safeParse(result);
  if (!user.success)
    throw new Error(
      `Unexpected response from Wahoo, parsing the user. (${user.error})`,
    );

  return user.data.id;
}
