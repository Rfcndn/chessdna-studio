import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { Refused } from "../scripts/platforms/http.ts";
import { prepare as igPrepare, publish as igPublish } from "../scripts/platforms/instagram.ts";
import { prepare as ytPrepare, publish as ytPublish, type Upload as YtUpload } from "../scripts/platforms/youtube.ts";

const originalFetch = globalThis.fetch;

const jsonRes = (body: unknown, status = 200, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

const mockFetch = (handler: (url: string, init?: RequestInit) => Response | Promise<Response>) => {
  globalThis.fetch = (async (input, init) => handler(String(input), init)) as typeof fetch;
};

const captureRejection = async (fn: () => Promise<unknown>): Promise<Error> => {
  try {
    await fn();
  } catch (err) {
    assert.equal(err instanceof Error, true);
    return err as Error;
  }
  assert.fail("expected promise to reject");
};

const makeYtUpload = (file: string, privacy = "public"): YtUpload => ({
  clientId: "yt-client-id",
  clientSecret: "SECRET_YT_CLIENT",
  refreshToken: "SECRET_YT_REFRESH",
  privacy,
  file,
  title: "Chess test",
  description: "Description",
  tags: ["chess"],
  lang: "en",
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("instagram platform", () => {
  const secretToken = "SECRET_IG_TOKEN_XYZ";

  it("throws Refused on 4xx without leaking the access token", async () => {
    mockFetch(() => jsonRes({ error: { message: "Invalid OAuth token" } }, 400));
    const err = await captureRejection(() =>
      igPrepare({ token: secretToken, videoUrl: "https://cdn.example/v.mp4", caption: "hi" }),
    );
    assert.equal(err instanceof Refused, true);
    assert.equal(err.message.includes(secretToken), false);
  });

  it("throws non-Refused Error on 5xx without leaking the access token", async () => {
    mockFetch(() => jsonRes({ error: { message: "Upstream unavailable" } }, 503));
    const err = await captureRejection(() =>
      igPublish(secretToken, { account: "acc1", container: "cont1" }),
    );
    assert.equal(err instanceof Refused, false);
    assert.equal(err.message.includes(secretToken), false);
  });

  it("throws Refused when container status is ERROR", async () => {
    mockFetch((url) => {
      if (url.includes("/me/assigned_instagram_accounts?")) return jsonRes({ data: [{ id: "123", username: "chessdna" }] });
      if (url.endsWith("/123/media")) return jsonRes({ id: "cont-1" });
      if (url.includes("/cont-1?fields=status_code")) {
        return jsonRes({ status_code: "ERROR", status: "bad codec" });
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    const err = await captureRejection(() =>
      igPrepare({ token: secretToken, videoUrl: "https://cdn.example/v.mp4", caption: "hi" }),
    );
    assert.equal(err instanceof Refused, true);
    assert.match(err.message, /bad codec/);
  });

  for (const accounts of [[], [{ id: "1" }, { id: "2" }]]) {
    it(`uploads nothing when the token reaches ${accounts.length} accounts`, async () => {
      mockFetch((url) => {
        if (url.includes("/me/assigned_instagram_accounts?")) return jsonRes({ data: accounts });
        throw new Error(`Unexpected URL: ${url}`);
      });
      const err = await captureRejection(() =>
        igPrepare({ token: secretToken, videoUrl: "https://cdn.example/v.mp4", caption: "hi" }),
      );
      assert.equal(err instanceof Refused, true);
      assert.match(err.message, /exactly one account/);
    });
  }

  it("succeeds even if permalink fetch fails after publish", async () => {
    mockFetch((url) => {
      if (url.endsWith("/acc1/media_publish")) return jsonRes({ id: "media-999" });
      if (url.includes("/media-999?fields=permalink")) {
        return jsonRes({ error: { message: "Temporary error" } }, 500);
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    const result = await igPublish(secretToken, { account: "acc1", container: "cont1" });
    assert.equal(result, "instagram media media-999");
  });
});

describe("youtube platform", () => {
  it("throws Refused on 4xx and omits secrets from error message", async () => {
    mockFetch(() => jsonRes({ error_description: "Token revoked" }, 401));
    const err = await captureRejection(() => ytPrepare(makeYtUpload("unused.mp4")));
    assert.equal(err instanceof Refused, true);
    assert.equal(err.message.includes("SECRET_YT_CLIENT"), false);
    assert.equal(err.message.includes("SECRET_YT_REFRESH"), false);
  });

  it("throws non-Refused Error on 5xx and omits access token from error message", async () => {
    const dir = mkdtempSync(join(tmpdir(), "chessdna-yt-"));
    const videoFile = join(dir, "video.mp4");
    writeFileSync(videoFile, "fake-mp4");
    try {
      mockFetch(() => jsonRes({ error: { message: "Backend error" } }, 502));
      const err = await captureRejection(() =>
        ytPublish(makeYtUpload(videoFile), {
          session: "https://upload.example/s1",
          token: "SECRET_YT_ACCESS",
        }),
      );
      assert.equal(err instanceof Refused, false);
      assert.equal(err.message.includes("SECRET_YT_ACCESS"), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("produces a note when YouTube forces the video private", async () => {
    const dir = mkdtempSync(join(tmpdir(), "chessdna-yt-"));
    const videoFile = join(dir, "video.mp4");
    writeFileSync(videoFile, "fake-mp4");
    try {
      mockFetch((url) => {
        if (url === "https://oauth2.googleapis.com/token") {
          return jsonRes({ access_token: "SECRET_YT_ACCESS" });
        }
        if (url.startsWith("https://www.googleapis.com/upload/youtube/v3/videos")) {
          return new Response("", {
            status: 200,
            headers: { location: "https://upload.example/session-1" },
          });
        }
        if (url === "https://upload.example/session-1") {
          return jsonRes({ id: "vid123", status: { privacyStatus: "private" } });
        }
        throw new Error(`Unexpected URL: ${url}`);
      });

      const upload = makeYtUpload(videoFile, "public");
      const prepared = await ytPrepare(upload);
      const published = await ytPublish(upload, prepared);
      assert.deepEqual(published, {
        url: "https://www.youtube.com/shorts/vid123",
        note: "asked for public, YouTube made it private",
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
