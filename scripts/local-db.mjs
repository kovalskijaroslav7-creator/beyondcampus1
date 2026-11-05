import { mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
mkdirSync(".sites-runtime", { recursive: true });
const configPath = path.join(root, ".sites-runtime/local-db.json");
writeFileSync(configPath, JSON.stringify({
  name: "beyondcampus-local",
  compatibility_date: "2026-05-15",
  d1_databases: [{
    binding: "DB",
    database_name: "beyondcampus-local",
    database_id: "00000000-0000-4000-8000-000000000000",
    migrations_dir: "../drizzle",
  }],
}, null, 2));
const result = spawnSync(process.execPath, [
  "--import", "./scripts/sites-env.mjs",
  "./node_modules/wrangler/bin/wrangler.js", "d1", "migrations", "apply", "DB",
  "--local", "--config", configPath, "--persist-to", ".wrangler/state",
], { stdio: "inherit" });
process.exit(result.status ?? 1);
