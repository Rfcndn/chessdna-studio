// Run once on your own computer: opens Google's consent page for the YouTube
// channel and stores the refresh token as a GitHub secret. Nothing is printed.
//   YT_CLIENT_ID=... YT_CLIENT_SECRET=... npm run youtube-auth
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { call } from "./platforms/http.ts";

const clientId = process.env.YT_CLIENT_ID;
const clientSecret = process.env.YT_CLIENT_SECRET;
if (!clientId || !clientSecret) throw new Error("Set YT_CLIENT_ID and YT_CLIENT_SECRET first");

const state = randomBytes(16).toString("hex");
const server = createServer();
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const address = server.address();
if (!address || typeof address === "string") throw new Error("No local port");
const redirect = `http://127.0.0.1:${address.port}`;

console.log(
  `Open this address and choose the channel:\n\nhttps://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/youtube.upload",
    access_type: "offline",
    prompt: "consent",
    state,
  })}\n`,
);

const code = await new Promise<string>((done, fail) => {
  server.on("request", (req, res) => {
    const query = new URL(req.url ?? "/", redirect).searchParams;
    if (query.get("state") !== state) return void res.writeHead(400).end();
    res.end("You can close this tab.");
    const value = query.get("code");
    value ? done(value) : fail(new Error(`Google said: ${query.get("error")}`));
  });
});
server.close();

const { body } = await call("Google token", "https://oauth2.googleapis.com/token", {
  method: "POST",
  body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirect, grant_type: "authorization_code" }),
});
if (!body.refresh_token) throw new Error("Google sent no refresh token; remove the app's access in your Google account and try again");
for (const [name, value] of [["YT_CLIENT_ID", clientId], ["YT_CLIENT_SECRET", clientSecret], ["YT_REFRESH_TOKEN", body.refresh_token]]) {
  execFileSync("gh", ["secret", "set", name, "--env", "publish"], { input: value, stdio: ["pipe", "inherit", "inherit"] });
}
console.log("Saved to the publish environment on GitHub.");
