import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";

assert.ok(process.env.CI === "true" || process.env.ATTENTION_TEST_LOCAL === "1", "Use an explicitly disposable local environment");
const status = JSON.parse(execFileSync("supabase", ["status", "-o", "json"], { encoding: "utf8" }));
const local = status.env ?? status;
for (const key of ["API_URL", "DB_URL", "ANON_KEY", "SERVICE_ROLE_KEY"]) assert.ok(local[key], `Local Supabase must provide ${key}`);
for (const key of ["API_URL", "DB_URL"]) assert.equal(new URL(local[key]).hostname, "127.0.0.1", "Never test a hosted database");
const env = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: local.API_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: local.ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: local.SERVICE_ROLE_KEY,
  CHECKOUT_HMAC_SECRET: randomBytes(32).toString("hex"),
  CHECKOUT_TRUSTED_IP_HEADER: "",
  ATTENTION_ORDERS_ENABLED: "false",
  ATTENTION_TEST_LOCAL: "1",
};
const run = (command, args, overrides = {}) => execFileSync(command, args, { env: { ...env, ...overrides }, stdio: "inherit" });
for (const name of ["fase-4-2", "checkout-safety", "admin-catalog-sales", "categories", "product-image-policy", "stock-integrity"]) {
  run("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-f", `supabase/tests/${name}.sql`], { PGDATABASE: local.DB_URL });
  console.log(`PASS SQL ${name}`);
}
run("npm", ["run", "build"]);
run("node", ["node_modules/typescript/bin/tsc", "--noEmit"]);
const servers = [];
try {
  for (const [port, enabled] of [[3208, "false"], [3209, "true"]]) {
    const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
      env: { ...env, ATTENTION_ORDERS_ENABLED: enabled }, stdio: "inherit",
    });
    servers.push(server);
    let ready = false;
    for (let attempt = 0; attempt < 60; attempt++) {
      assert.equal(server.exitCode, null, "Test server exited");
      try { ready = (await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(2000) })).ok; } catch { /* Retry during startup. */ }
      if (ready) break;
      await setTimeout(500);
    }
    assert.ok(ready, "Local Next.js did not start");
  }
  run("node", ["scripts/qa-visual.mjs"]);
  run("node", ["scripts/qa-store.mjs"]);
} finally {
  for (const server of servers) {
    if (server.exitCode === null) {
      server.kill("SIGTERM");
      await once(server, "exit");
    }
  }
}
