// Checks every queued post against the schema and the data. Exit code 1 on any problem.
import { problems } from "../src/lib/rules.ts";
import { langs, loadQueue } from "./content.ts";

const queue = loadQueue();
const found = problems(queue, langs);
if (found.length) {
  console.error(found.join("\n"));
  process.exit(1);
}
console.log(`${queue.length} posts are valid`);
