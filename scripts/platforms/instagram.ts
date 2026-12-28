// Reels through the Instagram API with Unified Login, the setup Meta gives new apps.
// https://developers.facebook.com/docs/instagram-platform/content-publishing
import { setTimeout as sleep } from "node:timers/promises";
import { call, Refused } from "./http.ts";

const HOST = `https://graph.facebook.com/${process.env.IG_API_VERSION || "v27.0"}`;

export type Upload = { token: string; videoUrl: string; caption: string };

/** The token belongs to the business portfolio, so /me is not the Instagram account. */
export const findAccount = async (token: string): Promise<{ id: string; username: string }> => {
  const { body } = await call("Instagram account", `${HOST}/me/assigned_instagram_accounts?fields=id,username`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const accounts: { id: string; username: string }[] = body.data ?? [];
  const [only] = accounts;
  if (!only || accounts.length > 1) {
    throw new Refused(`The Instagram token must reach exactly one account, it reaches ${accounts.length}`);
  }
  return only;
};

/** Everything that can fail harmlessly: Instagram fetches and checks the video. */
export const prepare = async ({ token, videoUrl, caption }: Upload): Promise<{ account: string; container: string }> => {
  const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
  const { id: account } = await findAccount(token);

  const made = await call("Instagram container", `${HOST}/${account}/media`, {
    method: "POST",
    headers,
    body: JSON.stringify({ media_type: "REELS", video_url: videoUrl, caption, share_to_feed: true }),
  });
  const container = String(made.body.id);

  for (let i = 0; i < 40; i++) {
    const { body } = await call("Instagram processing", `${HOST}/${container}?fields=status_code,status`, { headers });
    if (body.status_code === "FINISHED") return { account, container };
    if (body.status_code === "ERROR" || body.status_code === "EXPIRED") {
      throw new Refused(`Instagram could not process the video: ${body.status ?? body.status_code}`);
    }
    await sleep(15_000);
  }
  throw new Refused("Instagram did not finish processing the video in 10 minutes");
};

/** The one call that makes the Reel public. */
export const publish = async (token: string, { account, container }: { account: string; container: string }): Promise<string> => {
  const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
  const { body } = await call("Instagram publish", `${HOST}/${account}/media_publish`, {
    method: "POST",
    headers,
    body: JSON.stringify({ creation_id: container }),
  });
  // The Reel is online now; a missing link must not look like a failure.
  try {
    const media = await call("Instagram link", `${HOST}/${body.id}?fields=permalink`, { headers });
    return media.body.permalink;
  } catch {
    return `instagram media ${body.id}`;
  }
};
