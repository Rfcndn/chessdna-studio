// Instagram tokens live 60 days. Trades the current one for a new one and
// stores it. Needs GH_TOKEN with permission to write this repository's secrets.
import { execFileSync } from "node:child_process";
import { call } from "./platforms/http.ts";

const token = process.env.IG_ACCESS_TOKEN;
if (!token) throw new Error("The secret IG_ACCESS_TOKEN is missing");
const { body } = await call(
  "Instagram token",
  `https://graph.instagram.com/refresh_access_token?${new URLSearchParams({ grant_type: "ig_refresh_token", access_token: token })}`,
);
if (!body.access_token) throw new Error("Instagram sent no token");
console.log(`::add-mask::${body.access_token}`);
execFileSync("gh", ["secret", "set", "IG_ACCESS_TOKEN", "--env", "publish"], { input: body.access_token, stdio: ["pipe", "inherit", "inherit"] });
console.log(`Renewed for ${Math.round(body.expires_in / 86_400)} days`);
