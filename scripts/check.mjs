// Checks every service in services.json once and updates the data files.
// Usage: node scripts/check.mjs [dataDir]   (default: site/data)
// No dependencies; needs Node 22+.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const HISTORY_DAYS = 90;
const RECENT_CHECKS = 48;

const dataDir = process.argv[2] ?? "site/data";
const config = JSON.parse(await readFile("services.json", "utf8"));
const slowAfterMs = config.slowAfterMs ?? 2000;
const timeoutMs = config.timeoutMs ?? 10000;

async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return fallback;
  }
}

async function check(service) {
  const started = performance.now();
  try {
    const res = await fetch(service.url, {
      method: service.method ?? "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(service.timeoutMs ?? timeoutMs),
      headers: { "user-agent": "service-tracker (+https://github.com)" },
    });
    await res.body?.cancel();
    const ms = Math.round(performance.now() - started);
    const ok = service.expect ? res.status === service.expect : res.ok;
    if (!ok) return { state: "down", code: res.status, ms, error: `HTTP ${res.status}` };
    return { state: ms > (service.slowAfterMs ?? slowAfterMs) ? "slow" : "up", code: res.status, ms };
  } catch (err) {
    const ms = Math.round(performance.now() - started);
    const error = err?.name === "TimeoutError" ? "Timed out" : (err?.cause?.code ?? err?.message ?? "Request failed");
    return { state: "down", code: null, ms, error };
  }
}

const checkedAt = new Date().toISOString();
const today = checkedAt.slice(0, 10);
const results = await Promise.all(
  config.services.map(async (s) => ({ id: s.id, name: s.name, url: s.url, ...(await check(s)) })),
);

const history = await readJson(join(dataDir, "history.json"), { services: {} });
const cutoff = new Date(Date.now() - HISTORY_DAYS * 864e5).toISOString().slice(0, 10);

for (const r of results) {
  const h = (history.services[r.id] ??= { days: [], recent: [] });
  let day = h.days.find((d) => d.date === today);
  if (!day) h.days.push((day = { date: today, checks: 0, up: 0, slow: 0, down: 0, totalMs: 0 }));
  day.checks += 1;
  day[r.state] += 1;
  day.totalMs += r.ms;
  h.days = h.days.filter((d) => d.date > cutoff).sort((a, b) => a.date.localeCompare(b.date));

  const previous = h.recent.at(-1)?.state;
  if (previous && previous !== r.state) h.lastChange = checkedAt;
  h.recent = [...h.recent, { at: checkedAt, state: r.state, ms: r.ms }].slice(-RECENT_CHECKS);
}

// Drop history for services that were removed from services.json.
const ids = new Set(config.services.map((s) => s.id));
for (const id of Object.keys(history.services)) if (!ids.has(id)) delete history.services[id];

await mkdir(dataDir, { recursive: true });
await writeFile(join(dataDir, "status.json"), JSON.stringify({ title: config.title, checkedAt, services: results }, null, 2) + "\n");
await writeFile(join(dataDir, "history.json"), JSON.stringify(history) + "\n");

for (const r of results) console.log(`${r.state.padEnd(4)}  ${String(r.ms).padStart(5)} ms  ${r.name}${r.error ? `  (${r.error})` : ""}`);
