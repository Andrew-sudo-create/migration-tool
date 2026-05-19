import { runSync } from "./sync.js";
import { logError } from "./logger.js";

function hasFlag(flag) {
  return process.argv.slice(2).includes(flag);
}

async function main() {
  const initLatest = hasFlag("--init-latest");
  await runSync({ initLatest });
}

main().catch((error) => {
  logError(error.message);
  if (error.stack) {
    console.error(error.stack);
  }
  process.exitCode = 1;
});
