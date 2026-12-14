// Checks news.json before it is committed. Run: node tools/check-news.js
// Exits with an error (and prints why) if the file would break or mislead the playbook.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const errs = [];
let j;
try { j = JSON.parse(fs.readFileSync(path.join(root, "news.json"), "utf8")); }
catch (e) { console.error("news.json is not valid JSON: " + e.message); process.exit(1); }
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const pids = [...html.matchAll(/^\s*id:"([a-z0-9]+)",\s*(?:kind:"[a-z]+",\s*)?deal:/gm)].map(m => m[1]);
if (pids.length < 10) { console.error("Could not read the partner list from index.html"); process.exit(1); }
const icons = new Set([...html.matchAll(/id="i-([a-z0-9-]+)"/g)].map(m => m[1]));
const isDate = d => /^\d{4}-\d\d(-\d\d)?$/.test(d || "");
const isUrl = u => /^https:\/\/[^\s"<>]+$/.test(u || "");
const money = /(₹|rs\.?\s?\d|\bcpm\b|\bcpc\b|\bcpa\b)/i;
if (!j || typeof j !== "object" || Array.isArray(j)) errs.push("top level must be an object");
else {
  if (j.updated !== null && !/^\d{4}-\d\d-\d\d$/.test(j.updated)) errs.push("updated must be YYYY-MM-DD or null");
  for (const k of ["news", "facts"]) if (!j[k] || typeof j[k] !== "object" || Array.isArray(j[k])) errs.push(k + " must be an object keyed by partner id");
  if (!Array.isArray(j.log)) errs.push("log must be a list");
  for (const [pid, list] of Object.entries(j.news || {})) {
    if (!pids.includes(pid)) errs.push("news: unknown partner id " + pid);
    if (!Array.isArray(list)) { errs.push("news." + pid + " must be a list"); continue; }
    if (list.length > 5) errs.push("news." + pid + ": keep at most 5 items");
    list.forEach((n, i) => {
      const at = "news." + pid + "[" + i + "]";
      if (!isDate(n.d)) errs.push(at + ": d must be YYYY-MM-DD or YYYY-MM");
      if (typeof n.t !== "string" || n.t.length < 8 || n.t.length > 140) errs.push(at + ": t must be 8 to 140 characters");
      if (!isUrl(n.u)) errs.push(at + ": u must be an https link to the source");
      if (typeof n.s !== "string" || !n.s) errs.push(at + ": s (source name) is missing");
      if (/flix/i.test(n.t || "")) errs.push(at + ': write "Flicks", never "Flix"');
    });
  }
  for (const [pid, list] of Object.entries(j.facts || {})) {
    if (!pids.includes(pid)) errs.push("facts: unknown partner id " + pid);
    if (!Array.isArray(list) || list.length < 3 || list.length > 8) { errs.push("facts." + pid + " must list 3 to 8 facts (the full replacement list)"); continue; }
    list.forEach((f, i) => {
      const at = "facts." + pid + "[" + i + "]";
      if (typeof f.t !== "string" || f.t.length < 8 || f.t.length > 120) errs.push(at + ": t must be 8 to 120 characters");
      if (!icons.has(f.i)) errs.push(at + ": icon " + f.i + " does not exist in index.html");
      if (f.u !== undefined && !isUrl(f.u)) errs.push(at + ": u must be an https link");
      if (money.test(f.t || "")) errs.push(at + ": facts must not carry pricing (CPM, CPC, CPA or rupee rates)");
    });
    if (!(j.log || []).some(l => l.p === pid)) errs.push("facts." + pid + " changed without a change-log entry");
  }
  (j.log || []).forEach((l, i) => {
    const at = "log[" + i + "]";
    if (!/^\d{4}-\d\d-\d\d$/.test(l.d || "")) errs.push(at + ": d must be YYYY-MM-DD");
    if (!pids.includes(l.p)) errs.push(at + ": unknown partner id " + l.p);
    if (typeof l.to !== "string" || !l.to) errs.push(at + ": to (the new fact) is missing");
    if (typeof l.from !== "string") errs.push(at + ": from (the old fact) is missing");
    if (!isUrl(l.u)) errs.push(at + ": u must be an https link to the source");
  });
}
if (errs.length) { console.error("news.json FAILED:\n- " + errs.join("\n- ")); process.exit(1); }
const n = Object.values(j.news).reduce((a, l) => a + l.length, 0);
console.log("news.json ok: " + n + " news items, " + Object.keys(j.facts).length + " partners with updated facts, " + j.log.length + " log entries, partners known: " + pids.join(", "));
