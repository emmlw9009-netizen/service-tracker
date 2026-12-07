(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Nav: solid after the hero, mobile menu ───────────────────── */
  const nav = $("#nav"), toggle = $("#nav-toggle"), links = $("#nav-links");
  const callbar = $(".callbar");
  let overWindow = false;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-solid", y > 40);
    callbar.classList.toggle("is-shown", y > innerHeight * 0.8 && !overWindow);
  };
  // keep the call bar out of the way while someone is wiping the window
  new IntersectionObserver(([en]) => { overWindow = en.isIntersecting; onScroll(); }, { rootMargin: "-10% 0px" }).observe($("#window-pane"));
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });

  /* Hero video: honour reduced motion, offer a pause button ─── */
  const video = $("#hero-video"), pauseBtn = $("#hero-pause"), pauseLabel = $("#hero-pause-label");
  const setPaused = (p) => {
    p ? video.pause() : video.play().catch(() => {});
    pauseBtn.setAttribute("aria-pressed", String(p));
    pauseLabel.textContent = p ? "Play background video" : "Pause background video";
  };
  if (reduceMotion) { video.removeAttribute("autoplay"); setPaused(true); }
  pauseBtn.addEventListener("click", () => setPaused(!video.paused));

  /* Scroll reveal ────────────────────────────────────────────── */
  const revealEls = $$(".sq__head, .services__grid > *, .lights__copy, .house, .steps li, .reviews__score, .reviews__quotes, .quote-sec__info, .form");
  revealEls.forEach((el) => el.classList.add("reveal"));
  const ro = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("is-in"); ro.unobserve(en.target); }
  }), { rootMargin: "0px 0px -10% 0px" });
  revealEls.forEach((el) => ro.observe(el));

  /* Squeegee reveal ──────────────────────────────────────────── */
  const win = $("#window-pane"), glass = $(".window__glass", win);
  const grime = $("#grime"), drips = $("#drips"), tool = $("#squeegee-tool");
  const gx = grime.getContext("2d"), dx = drips.getContext("2d");
  const bar = $("#sq-bar"), status = $("#sq-status"), autoBtn = $("#sq-auto");
  const sample = document.createElement("canvas"); sample.width = 60; sample.height = 40;
  const sx = sample.getContext("2d", { willReadFrequently: true });
  let W = 0, H = 0, dpr = 1, clean = false, cleared = 0, lastCheck = 0;
  let drag = null, angle = 0, dropsList = [], dripRaf = 0;

  function paintGrime() {
    // keep whatever has been wiped so far, scaled to the new size
    let prev = null;
    if (grime.width && cleared > 0) {
      prev = document.createElement("canvas"); prev.width = grime.width; prev.height = grime.height;
      prev.getContext("2d").drawImage(grime, 0, 0);
    }
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = glass.clientWidth; H = glass.clientHeight;
    for (const c of [grime, drips]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    gx.setTransform(dpr, 0, 0, dpr, 0, 0); dx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gx.globalCompositeOperation = "source-over";
    // milky film
    const film = gx.createLinearGradient(0, 0, W, H);
    film.addColorStop(0, "rgba(205,214,220,0.97)"); film.addColorStop(0.5, "rgba(190,199,204,0.96)"); film.addColorStop(1, "rgba(176,184,188,0.97)");
    gx.fillStyle = film; gx.fillRect(0, 0, W, H);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // dust and grit
    for (let i = 0; i < W * H / 90; i++) {
      gx.fillStyle = rnd() < 0.5 ? `rgba(120,108,92,${rnd() * 0.25})` : `rgba(255,255,255,${rnd() * 0.25})`;
      gx.fillRect(rnd() * W, rnd() * H, rnd() * 2 + 0.5, rnd() * 2 + 0.5);
    }
    // hard-water spots
    for (let i = 0; i < W * H / 5200; i++) {
      const x = rnd() * W, y = rnd() * H, rad = rnd() * rnd() * 6 + 1.5;
      gx.strokeStyle = `rgba(255,255,255,${0.12 + rnd() * 0.22})`; gx.lineWidth = 1;
      gx.beginPath(); gx.arc(x, y, rad, 0, 7); gx.stroke();
      gx.fillStyle = "rgba(150,140,125,0.12)"; gx.fill();
    }
    // rain streaks of dirt running down
    for (let i = 0; i < W / 18; i++) {
      const x = rnd() * W, y = rnd() * H * 0.6, len = 40 + rnd() * 160;
      const g = gx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, "rgba(110,98,84,0)"); g.addColorStop(1, `rgba(110,98,84,${0.12 + rnd() * 0.15})`);
      gx.strokeStyle = g; gx.lineWidth = 1 + rnd() * 2.5;
      gx.beginPath(); gx.moveTo(x, y); gx.bezierCurveTo(x + 3, y + len * .3, x - 3, y + len * .6, x + rnd() * 4, y + len); gx.stroke();
    }
    // a finger-drawn smiley in the dust, because someone always does it
    gx.globalCompositeOperation = "destination-out";
    gx.strokeStyle = "rgba(0,0,0,0.55)"; gx.lineWidth = 7; gx.lineCap = "round";
    const fx = W * 0.82, fy = H * 0.24, fr = Math.min(W, H) * 0.07;
    gx.beginPath(); gx.arc(fx, fy, fr, 0, 7); gx.stroke();
    gx.beginPath(); gx.arc(fx, fy + fr * 0.1, fr * 0.55, 0.2 * Math.PI, 0.8 * Math.PI); gx.stroke();
    gx.beginPath(); gx.arc(fx - fr * 0.35, fy - fr * 0.3, 2, 0, 7); gx.arc(fx + fr * 0.35, fy - fr * 0.3, 2, 0, 7); gx.stroke();
    if (prev) {
      gx.globalCompositeOperation = "destination-in";
      gx.setTransform(1, 0, 0, 1, 0, 0);
      gx.drawImage(prev, 0, 0, grime.width, grime.height);
      gx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else { cleared = 0; }
    gx.globalCompositeOperation = "source-over";
    updateMeter();
  }

  const bladeHalf = () => (W < 640 ? Math.max(48, W * 0.16) : Math.min(90, W * 0.075));
  const ends = (p, a) => {
    const L = bladeHalf(), c = Math.cos(a), s = Math.sin(a);
    return [{ x: p.x - c * L, y: p.y - s * L }, { x: p.x + c * L, y: p.y + s * L }];
  };
  const lerpAngle = (a, b, t) => { let d = ((b - a + Math.PI) % (2 * Math.PI)) - Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };

  function wipe(from, to) {
    const dxm = to.x - from.x, dym = to.y - from.y, dist = Math.hypot(dxm, dym);
    if (dist < 0.5) return;
    // blade sits perpendicular to the direction of travel, like a real pull
    let target = Math.atan2(dym, dxm) + Math.PI / 2;
    // the blade has no front or back: pick the equivalent angle closest to the current one
    if (Math.cos(target - angle) < 0) target += Math.PI;
    const steps = Math.ceil(dist / 6);
    let prev = from, prevA = angle;
    gx.globalCompositeOperation = "destination-out";
    gx.fillStyle = "#000";
    for (let i = 1; i <= steps; i++) {
      const p = { x: from.x + dxm * i / steps, y: from.y + dym * i / steps };
      angle = lerpAngle(angle, target, 0.25);
      const [a1, a2] = ends(prev, prevA), [b1, b2] = ends(p, angle);
      gx.beginPath(); gx.moveTo(a1.x, a1.y); gx.lineTo(a2.x, a2.y); gx.lineTo(b2.x, b2.y); gx.lineTo(b1.x, b1.y); gx.closePath(); gx.fill();
      // overdraw the blade line so anti-aliased quad seams don't leave hairlines
      gx.lineWidth = 7; gx.lineCap = "butt"; gx.strokeStyle = "#000";
      gx.beginPath(); gx.moveTo(b1.x, b1.y); gx.lineTo(b2.x, b2.y); gx.stroke();
      prev = p; prevA = angle;
    }
    gx.globalCompositeOperation = "source-over";
    // dirty water collects at the blade's ends and runs down
    const [e1, e2] = ends(to, angle);
    if (!reduceMotion) for (const e of [e1, e2]) if (Math.random() < Math.min(0.5, dist / 40)) {
      dropsList.push({ x: e.x, y: e.y, vy: 0.4 + Math.random() * 0.8, r: 1.8 + Math.random() * 2.2, life: 1, trail: [] });
    }
    moveTool(to);
    if (!dripRaf) dripRaf = requestAnimationFrame(tickDrips);
    const now = performance.now();
    if (now - lastCheck > 180) { lastCheck = now; measure(); }
  }

  function tickDrips() {
    dx.clearRect(0, 0, W, H);
    // water sheen trailing the blade
    if (drag && drag.last) {
      const [e1, e2] = ends(drag.last, angle);
      dx.strokeStyle = "rgba(255,255,255,0.55)"; dx.lineWidth = 3; dx.lineCap = "round";
      dx.beginPath(); dx.moveTo(e1.x, e1.y); dx.lineTo(e2.x, e2.y); dx.stroke();
    }
    dropsList = dropsList.filter((d) => d.life > 0 && d.y < H + 10);
    for (const d of dropsList) {
      d.vy = Math.min(d.vy + 0.08, 3.2); d.y += d.vy; d.x += Math.sin(d.y / 9) * 0.25; d.life -= 0.009;
      d.trail.push({ x: d.x, y: d.y }); if (d.trail.length > 26) d.trail.shift();
      dx.strokeStyle = `rgba(150,190,215,${0.35 * d.life})`; dx.lineWidth = d.r * 0.9; dx.lineCap = "round";
      dx.beginPath(); d.trail.forEach((p, i) => i ? dx.lineTo(p.x, p.y) : dx.moveTo(p.x, p.y)); dx.stroke();
      dx.fillStyle = `rgba(210,232,245,${0.85 * d.life})`;
      dx.beginPath(); dx.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, 7); dx.fill();
      dx.fillStyle = `rgba(255,255,255,${0.9 * d.life})`;
      dx.beginPath(); dx.arc(d.x - d.r * .35, d.y - d.r * .4, d.r * .35, 0, 7); dx.fill();
    }
    dripRaf = dropsList.length || drag ? requestAnimationFrame(tickDrips) : 0;
    if (!dripRaf) dx.clearRect(0, 0, W, H);
  }

  function measure() {
    sx.clearRect(0, 0, 60, 40);
    sx.drawImage(grime, 0, 0, 60, 40);
    const d = sx.getImageData(0, 0, 60, 40).data;
    let sum = 0; for (let i = 3; i < d.length; i += 4) sum += d[i];
    cleared = 1 - sum / (255 * 60 * 40);
    updateMeter();
    if (cleared > 0.62) finish();
  }
  function updateMeter() {
    const pct = clean ? 100 : Math.round(Math.min(cleared / 0.62, 1) * 100);
    bar.style.width = pct + "%";
    if (!clean && pct > 0) status.textContent = pct < 40 ? `${pct}% clean. Keep going.` : `${pct}% clean. Almost there…`;
  }
  function finish() {
    if (clean) return;
    clean = true; drag = null;
    win.classList.add("is-clean");
    win.classList.remove("is-wiping", "is-hover");
    bar.style.width = "100%";
    status.textContent = "Spotless. That's how we leave every window.";
    autoBtn.hidden = true;
  }

  const pos = (e) => { const r = glass.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function moveTool(p) {
    tool.style.transform = `translate(${p.x - tool.offsetWidth / 2}px, ${p.y - tool.offsetWidth * 0.12}px) rotate(${angle}rad)`;
  }
  grime.addEventListener("pointerdown", (e) => {
    if (clean) return;
    grime.setPointerCapture(e.pointerId);
    const p = pos(e); drag = { last: p };
    win.classList.add("is-wiping", "is-hover");
    moveTool(p);
  });
  grime.addEventListener("pointermove", (e) => {
    if (clean) return;
    const p = pos(e);
    if (e.pointerType === "mouse") win.classList.add("is-hover");
    if (drag) { wipe(drag.last, p); if (drag) drag.last = p; } else moveTool(p);
  });
  const end = (e) => { if (drag) { drag = null; measure(); } if (e && e.pointerType !== "mouse") win.classList.remove("is-hover"); };
  grime.addEventListener("pointerup", end);
  grime.addEventListener("pointercancel", () => { drag = null; win.classList.remove("is-hover"); measure(); });
  if (matchMedia("(pointer: coarse)").matches) $(".window__hint span", win).textContent = "Swipe across to clean";
  grime.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") win.classList.remove("is-hover"); });

  // "Clean it for me": the same squeegee, driven in an S pattern
  function autoClean() {
    if (clean) return;
    if (reduceMotion) { finish(); return; }
    autoBtn.disabled = true;
    win.classList.add("is-wiping", "is-hover");
    const rows = Math.max(3, Math.ceil(H / (bladeHalf() * 1.7)));
    const pts = [];
    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * H / rows, ltr = r % 2 === 0;
      pts.push({ x: ltr ? -20 : W + 20, y }, { x: ltr ? W + 20 : -20, y });
    }
    let i = 0, t = 0, last = pts[0];
    drag = { last };
    const seg = () => {
      if (clean || i >= pts.length - 1) { finish(); return; }
      const a = pts[i], b = pts[i + 1];
      t = Math.min(1, t + (i % 2 === 0 ? 0.045 : 0.2));
      const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      wipe(last, p); last = p; if (drag) drag.last = p;
      if (t >= 1) { i++; t = 0; }
      requestAnimationFrame(seg);
    };
    angle = Math.PI / 2;
    seg();
  }
  autoBtn.addEventListener("click", autoClean);
  // keyboard users who tab into the window get it clean instantly
  win.addEventListener("focusin", () => { if (!clean) finish(); });

  paintGrime();
  // the window's size settles after fonts load and on rotation: repaint the dirt to match,
  // otherwise the canvas stretches and wipes land away from the finger
  const syncSize = () => {
    if (clean) return;
    if (Math.abs(glass.clientWidth - W) > 1 || Math.abs(glass.clientHeight - H) > 1) paintGrime();
  };
  new ResizeObserver(syncSize).observe(glass);
  if (document.fonts) document.fonts.ready.then(syncSize);

  /* Lights: place bulbs along the runs, themes, switch ───────── */
  const lightsSec = $("#lights"), svg = $("#house-svg"), bulbsG = $("#bulbs");
  const NS = "http://www.w3.org/2000/svg";
  const themes = {
    warm: ["#FFC56E"],
    multi: ["#FF5A5A", "#4DD17A", "#FFC54D", "#4DA3FF", "#FF8AD8"],
    purple: ["#9B6BFF", "#F4F0FF"],
    crimson: ["#FF2A3A", "#2F7BFF"],
  };
  const bulbs = [];
  $$(".run", svg).forEach((path) => {
    const len = path.getTotalLength(), gap = path.classList.contains("run--ground") ? 50 : 24;
    for (let d = 0; d <= len; d += gap) {
      const p = path.getPointAtLength(d);
      const base = document.createElementNS(NS, "rect");
      base.setAttribute("x", p.x - 2.5); base.setAttribute("y", p.y - 1); base.setAttribute("width", 5); base.setAttribute("height", 5); base.setAttribute("class", "bulb-base");
      const b = document.createElementNS(NS, "ellipse");
      b.setAttribute("cx", p.x); b.setAttribute("cy", p.y + 8); b.setAttribute("rx", 4.2); b.setAttribute("ry", 5.8);
      b.setAttribute("class", "bulb" + (Math.random() < 0.35 ? " tw" : ""));
      b.style.setProperty("--tw", `${-Math.random() * 2.6}s`);
      bulbsG.append(base, b); bulbs.push({ el: b, x: p.x });
    }
  });
  // switch on left to right
  const minX = Math.min(...bulbs.map((b) => b.x)), maxX = Math.max(...bulbs.map((b) => b.x));
  bulbs.forEach((b) => b.el.style.setProperty("--delay", `${((b.x - minX) / (maxX - minX)) * 1.4}s`));
  const applyTheme = (name) => {
    const cols = themes[name];
    bulbs.forEach((b, i) => b.el.style.setProperty("--c", cols[i % cols.length]));
    svg.style.setProperty("--wash", cols[0]);
  };
  applyTheme("warm");
  $$('input[name="look"]').forEach((r) => r.addEventListener("change", () => {
    applyTheme(r.value);
    if (!lightsSec.classList.contains("is-lit")) setLights(true);
  }));
  const sw = $("#lights-switch");
  function setLights(on) {
    lightsSec.classList.toggle("is-lit", on);
    lightsSec.classList.toggle("is-off", !on);
    sw.setAttribute("aria-pressed", String(on));
    sw.lastChild.textContent = on ? " Lights on" : " Lights off";
  }
  sw.addEventListener("click", () => setLights(sw.getAttribute("aria-pressed") !== "true"));
  setLights(false);
  new IntersectionObserver((entries, obs) => entries.forEach((en) => {
    if (en.isIntersecting) { setLights(true); obs.disconnect(); }
  }), { threshold: 0.35 }).observe(svg);

  /* Quote form → prefilled text message ──────────────────────── */
  const form = $("#quote-form"), err = $("#form-error"), done = $("#form-done");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = { name: $("#f-name"), phone: $("#f-phone"), address: $("#f-addr"), message: $("#f-msg") };
    const name = f.name.value.trim(), phone = f.phone.value.trim();
    f.name.setAttribute("aria-invalid", String(!name));
    f.phone.setAttribute("aria-invalid", String(phone.replace(/\D/g, "").length < 7));
    if (!name || phone.replace(/\D/g, "").length < 7) {
      err.textContent = !name ? "Please add your name." : "Please add a phone number we can text back.";
      (!name ? f.name : f.phone).focus();
      return;
    }
    err.textContent = "";
    const services = $$('input[name="service"]:checked', form).map((c) => c.value).join(", ") || "Not specified";
    const lines = [
      `Hi Clean Track! Quote request from ${name}.`,
      `Phone: ${phone}`,
      f.address.value.trim() && `Address: ${f.address.value.trim()}`,
      `Service: ${services}`,
      f.message.value.trim() && `Notes: ${f.message.value.trim()}`,
    ].filter(Boolean).join("\n");
    location.href = `sms:+17857276435?&body=${encodeURIComponent(lines)}`;
    done.hidden = false; done.focus();
  });

  $("#year").textContent = new Date().getFullYear();
})();
