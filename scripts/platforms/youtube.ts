// Shorts through the YouTube Data API.
// https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol
import { readFileSync } from "node:fs";
import { call, Refused } from "./http.ts";

export type Upload = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  privacy: string;
  file: string;
  title: string;
  description: string;
  tags: string[];
  lang: string;
};

/** Signs in and opens an upload session. Nothing is on YouTube yet. */
export const prepare = async (u: Upload): Promise<{ session: string; token: string }> => {
  const { body } = await call("YouTube sign-in", "https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: u.clientId,
      client_secret: u.clientSecret,
      refresh_token: u.refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const token = String(body.access_token);
  const { res } = await call(
    "YouTube session",
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
    {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "x-upload-content-type": "video/mp4" },
      body: JSON.stringify({
        snippet: {
          title: u.title,
          description: u.description,
          tags: u.tags,
          categoryId: "27",
          defaultLanguage: u.lang,
          defaultAudioLanguage: u.lang,
        },
        status: { privacyStatus: u.privacy, selfDeclaredMadeForKids: false },
      }),
    },
  );
  const session = res.headers.get("location");
  if (!session) throw new Refused("YouTube gave no upload address");
  return { session, token };
};

export const publish = async (u: Upload, { session, token }: { session: string; token: string }): Promise<{ url: string; note?: string }> => {
  const { body } = await call("YouTube upload", session, {
    method: "PUT",
    headers: { authorization: `Bearer ${token}`, "content-type": "video/mp4" },
    body: readFileSync(u.file),
  });
  const actual = body.status?.privacyStatus;
  return {
    url: `https://www.youtube.com/shorts/${body.id}`,
    ...(actual && actual !== u.privacy ? { note: `asked for ${u.privacy}, YouTube made it ${actual}` } : {}),
  };
};
