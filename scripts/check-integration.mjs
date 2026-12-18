import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { attention } from "../src/content/attention.ts";

const read = (path) => readFileSync(path, "utf8");
const main = execFileSync("git", ["show", "7a867012275ede1bff731d26fdacc9e5af7ac74e:src/content/attention.ts"], { encoding: "utf8" });
assert.ok(main.includes(JSON.stringify(attention.about)), "Keep main's official description verbatim");
assert.equal(attention.event.date, "16 Januari 2027");
assert.equal(attention.ticket.salesEnd, "16 Januari 2027");
assert.equal(attention.ticket.url, "https://floevent.id/tanangodinkk/attention-90/tickets");
assert.equal(attention.tagline, "Mekarkeun Jiwa Ngasah Karya");
assert.equal(attention.event.location, null);
assert.equal(attention.event.time, null);
assert.equal(attention.ticket.price, null);
assert.deepEqual(attention.competitions.map((c) => c.name), ["Esai", "Poster", "Video Kreatif", "Solo Vokal", "Band"]);
assert.deepEqual(attention.competitions.map((c) => c.guidePage), [11, 37, 42, 21, 28]);
for (const competition of attention.competitions) {
  assert.equal(competition.deadline, "18 Desember 2026");
  assert.equal(competition.formUrl, "https://forms.gle/Hb7XKNmTve9KYnbr9");
  assert.ok(main.includes(JSON.stringify(competition.contact)), "Keep each official contact");
}
assert.ok(readFileSync("public/guidebook-karsa-fest-2026.pdf").subarray(0, 5).equals(Buffer.from("%PDF-")));
const migrations = readdirSync("supabase/migrations").filter((name) => name.endsWith(".sql"));
assert.equal(migrations.length, 22);
assert.ok(migrations.includes("0023_stock_integrity.sql"));
for (const name of migrations) {
  const path = `supabase/migrations/${name}`;
  const original = execFileSync("git", ["show", `f1c6562655e51b8be79b3ea2536b14b9bf32829a:${path}`]);
  assert.ok(original.equals(readFileSync(path)), `Preserve migration bytes: ${name}`);
}
assert.match(read(".env.example"), /^ATTENTION_ORDERS_ENABLED=false$/m);
console.log("PASS official content, competition links/contacts, PDF, 22 unchanged migrations, disabled environment template");
