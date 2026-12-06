const DAYS = 90;
const STATE_WORD = { up: "Up", slow: "Slow", down: "Down" };

const $ = (id) => document.getElementById(id);

async function load(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

function verdict(services) {
  const down = services.filter((s) => s.state === "down");
  const slow = services.filter((s) => s.state === "slow");
  const names = (list) =>
    list.length <= 2 ? list.map((s) => s.name).join(" and ") : `${list.length} services`;

  if (down.length) {
    return { state: "down", text: `${names(down)} ${down.length === 1 ? "is" : "are"} down.` };
  }
  if (slow.length) {
    return { state: "slow", text: `${names(slow)} ${slow.length === 1 ? "is" : "are"} responding slowly.` };
  }
  const n = services.length;
  return { state: "up", text: n === 1 ? "The service is up." : `All ${n} services are up.` };
}

function relativeTime(iso) {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  return `${Math.round(hours / 24)} days ago`;
}

function dayState(day) {
  if (!day || !day.checks) return "none";
  if (day.down) return "down";
  if (day.slow) return "slow";
  return "up";
}

function lastDays() {
  const out = [];
  const now = new Date();
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

function renderStrip(el, history) {
  const byDate = new Map((history?.days ?? []).map((d) => [d.date, d]));
  let checks = 0;
  let passed = 0;

  lastDays().forEach((date, i) => {
    const day = byDate.get(date);
    const state = dayState(day);
    const span = document.createElement("span");
    span.className = state;
    span.style.setProperty("--i", i);
    const label = dateLabel.format(new Date(date + "T00:00:00Z"));
    if (day?.checks) {
      checks += day.checks;
      passed += day.up + day.slow;
      const pct = ((day.up + day.slow) / day.checks) * 100;
      span.title = `${label}: ${pct.toFixed(pct === 100 ? 0 : 1)}% of ${day.checks} checks passed, ${Math.round(day.totalMs / day.checks)} ms average`;
    } else {
      span.title = `${label}: no data`;
    }
    el.append(span);
  });

  return checks ? (passed / checks) * 100 : null;
}

function renderService(service, history) {
  const row = $("service-row").content.firstElementChild.cloneNode(true);
  row.dataset.state = service.state;
  row.querySelector(".service-name").textContent = service.name;

  const link = row.querySelector(".service-url");
  link.href = service.url;
  link.textContent = new URL(service.url).host;

  row.querySelector(".state").textContent = STATE_WORD[service.state];
  row.querySelector(".ms").textContent = service.state === "down" ? service.error ?? "" : `${service.ms} ms`;

  const strip = row.querySelector(".strip");
  const uptime = renderStrip(strip, history);
  const uptimeText = uptime === null ? "No history yet" : `${uptime.toFixed(uptime === 100 ? 0 : 2)}% uptime`;
  row.querySelector(".uptime").textContent = uptimeText;
  strip.setAttribute("aria-label", `${service.name}, last ${DAYS} days: ${uptimeText}`);
  return row;
}

async function main() {
  try {
    const [status, history] = await Promise.all([
      load("data/status.json"),
      load("data/history.json").catch(() => ({ services: {} })),
    ]);

    if (status.title) {
      $("site-name").textContent = status.title;
      document.title = status.title;
    }

    const v = verdict(status.services);
    $("verdict").textContent = v.text;
    $("verdict").dataset.state = v.state;

    const when = new Date(status.checkedAt);
    $("checked").innerHTML = "";
    const time = document.createElement("time");
    time.dateTime = status.checkedAt;
    time.title = when.toLocaleString();
    time.textContent = relativeTime(status.checkedAt);
    $("checked").append("Last checked ", time, ".");

    $("services").replaceChildren(...status.services.map((s) => renderService(s, history.services[s.id])));
  } catch (err) {
    console.error(err);
    $("verdict").textContent = "No status yet.";
    $("checked").textContent =
      "The first check hasn't run. Start the “Check services” workflow from the repository's Actions tab, then reload this page.";
  }
}

main();
