// Regenerates supabase/seed.sql from js/seed.js.  Usage: node tools/make-seed.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "js/seed.js"), "utf8"), ctx);
const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const cols = ["slug","name","category","icon","short_desc","description","keywords","price_cents","billing","duration_min"];
const rows = ctx.window.TS_SEED_SERVICES.map(s =>
  "  (" + cols.map(c => typeof s[c] === "number" ? s[c] : q(s[c])).join(", ") + ")");
const sql = `-- TechShield Solutions service catalog (generated from js/seed.js)
-- Run in Supabase SQL Editor after schema.sql. Safe to re-run: updates existing rows.
insert into public.services (${cols.join(", ")}) values
${rows.join(",\n")}
on conflict (slug) do update set
${cols.filter(c => c !== "slug").map(c => `  ${c} = excluded.${c}`).join(",\n")};
`;
fs.writeFileSync(path.join(root, "supabase/seed.sql"), sql);
console.log("Wrote supabase/seed.sql with " + rows.length + " services");
