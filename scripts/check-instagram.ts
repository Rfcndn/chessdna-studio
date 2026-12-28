// Shows which account the saved token reaches. Uploads nothing.
import { findAccount } from "./platforms/instagram.ts";

const token = process.env.IG_ACCESS_TOKEN;
if (!token) throw new Error("The secret IG_ACCESS_TOKEN is missing");
const { username } = await findAccount(token);
console.log(`The token reaches @${username}`);
