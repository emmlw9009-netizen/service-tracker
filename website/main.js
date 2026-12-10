(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Nav, and the mobile estimate bar */
  const nav = $("#nav"), toggle = $("#nav-toggle"), links = $("#nav-links"), callbar = $(".callbar");
  const inView = new Set();
  const onScroll = () => {
    nav.classList.toggle("is-solid", scrollY > 8);
    callbar.classList.toggle("is-shown", scrollY > innerHeight * 0.8 && !inView.size);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const setMenu = (open) => { toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("is-open", open); };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) inView.add(en.target); else inView.delete(en.target); });
      onScroll();
    });
    [$("#pane"), $("#estimate")].forEach((el) => io.observe(el));
  }

  /* Hero story: tap right for next, left for back, like Instagram */
  const story = $("#story"), slides = $$(".story__slide", story), cap = $("#story-cap"), bars = $(".story__bars", story);
  const pauseBtn = $("#story-pause"), pauseLabel = $("#story-pause-label");
  const DUR = 5000;
  let cur = 0, paused = reduceMotion, hidden = false;
  bars.innerHTML = slides.map(() => "<span><i></i></span>").join("");
  const segs = [...bars.children];
  function show(n) {
    const pv = $("video", slides[cur]); if (pv) pv.pause();
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-on", i === cur));
    segs.forEach((s, i) => { s.classList.toggle("is-done", i < cur); s.classList.toggle("is-on", false); });
    const v = $("video", slides[cur]);
    let dur = DUR;
    if (v) { v.currentTime = 0; if (v.duration) dur = v.duration * 1000; if (!paused && !hidden) v.play().catch(() => {}); }
    story.style.setProperty("--dur", dur + "ms");
    void segs[cur].offsetWidth; // restart the fill animation
    segs[cur].classList.add("is-on");
    cap.textContent = slides[cur].dataset.caption || "";
    const upcoming = $("img", slides[(cur + 1) % slides.length]); if (upcoming) upcoming.loading = "eager";
  }
  function setPaused(p) {
    paused = p;
    story.classList.toggle("is-paused", p || hidden);
    pauseBtn.setAttribute("aria-pressed", String(p));
    pauseLabel.textContent = p ? "Play slideshow" : "Pause slideshow";
    const v = $("video", slides[cur]);
    if (v) { if (p || hidden) v.pause(); else v.play().catch(() => {}); }
  }
  segs.forEach((s) => s.firstChild.addEventListener("animationend", () => { if (s.classList.contains("is-on")) show(cur + 1); }));
  $("#story-next").addEventListener("click", () => show(cur + 1));
  $("#story-prev").addEventListener("click", () => show(cur - 1));
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  story.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { show(cur + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { show(cur - 1); e.preventDefault(); }
  });
  // press and hold to pause, like a story
  let holdTimer = 0, held = false;
  story.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".story__pause")) return;
    holdTimer = setTimeout(() => { held = true; story.classList.add("is-paused"); }, 300);
  });
  const release = () => {
    clearTimeout(holdTimer);
    if (held) setTimeout(() => { held = false; story.classList.toggle("is-paused", paused || hidden); }, 0);
  };
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => story.addEventListener(t, release));
  story.addEventListener("click", (e) => { if (held) { e.stopPropagation(); e.preventDefault(); } }, true);
  if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { hidden = !en.isIntersecting; setPaused(paused); }).observe(story);
  document.addEventListener("visibilitychange", () => { hidden = document.hidden; setPaused(paused); });
  show(0); setPaused(paused);

  /* Service tabs */
  const tabs = $$('[role="tab"]');
  function selectTab(t, focus) {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1;
      $("#" + x.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); selectTab(tabs[(k + tabs.length) % tabs.length], true);
    });
  });

  /* Squeegee reveal */
  const pane = $("#pane"), glass = $("#glass"), grime = $("#grime"), drips = $("#drips"), tool = $("#tool");
  const gx = grime.getContext("2d"), dx = drips.getContext("2d");
  const bar = $("#sq-bar"), status = $("#sq-status"), autoBtn = $("#sq-auto"), bookBtn = $("#sq-book");
  const SW = 48, SH = 64, sample = document.createElement("canvas"); sample.width = SW; sample.height = SH;
  const sx = sample.getContext("2d", { willReadFrequently: true });
  const GOAL = 0.6, FILM = 0.9;
  let W = 0, H = 0, dpr = 1, clean = false, cleared = 0, lastCheck = 0, drag = null, angle = 0, drops = [], raf = 0;

  const half = () => Math.max(46, Math.min(80, W * 0.16));
  // the drawn blade spans 208 of the svg's 220 units, its rubber edge sits at y 32.5 of 150
  function sizeTool() { tool.style.width = (half() * 2 * 220 / 208) + "px"; tool.style.transformOrigin = "50% 21.7%"; }

  function paintGrime() {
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
    // a grey-brown film of road dust and pollen
    const film = gx.createLinearGradient(0, 0, 0, H);
    film.addColorStop(0, `rgba(170,166,154,${FILM})`); film.addColorStop(1, `rgba(142,136,122,${FILM})`);
    gx.fillStyle = film; gx.fillRect(0, 0, W, H);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) {
      const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 110, light = rnd() < 0.5;
      const g = gx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, light ? "rgba(214,210,198,0.3)" : "rgba(98,90,76,0.22)"); g.addColorStop(1, "rgba(0,0,0,0)");
      gx.fillStyle = g; gx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < W * H / 70; i++) {
      gx.fillStyle = rnd() < 0.6 ? `rgba(80,70,58,${rnd() * 0.35})` : `rgba(240,236,226,${rnd() * 0.3})`;
      gx.fillRect(rnd() * W, rnd() * H, rnd() * 1.8 + 0.4, rnd() * 1.8 + 0.4);
    }
    for (let i = 0; i < W * H / 2600; i++) {
      const x = rnd() * W, y = rnd() * H, r = rnd() * rnd() * 7 + 1.5;
      gx.strokeStyle = `rgba(236,232,222,${0.25 + rnd() * 0.3})`; gx.lineWidth = 1;
      gx.beginPath(); gx.arc(x, y, r, 0, 7); gx.stroke();
    }
    for (let i = 0; i < W / 14; i++) {
      const x = rnd() * W, y = rnd() * H * 0.5, len = 60 + rnd() * 220;
      const g = gx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, "rgba(90,80,66,0)"); g.addColorStop(1, `rgba(90,80,66,${0.18 + rnd() * 0.2})`);
      gx.strokeStyle = g; gx.lineWidth = 1 + rnd() * 2.2;
      gx.beginPath(); gx.moveTo(x, y); gx.bezierCurveTo(x + 3, y + len * .3, x - 3, y + len * .6, x + rnd() * 4, y + len); gx.stroke();
    }
    if (prev) {
      // keep the wipes made so far, scaled to the new size
      gx.globalCompositeOperation = "destination-in";
      gx.setTransform(1, 0, 0, 1, 0, 0); gx.drawImage(prev, 0, 0, grime.width, grime.height); gx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else cleared = 0;
    gx.globalCompositeOperation = "source-over";
    sizeTool();
    updateMeter();
  }

  const ends = (p, a) => { const L = half(), c = Math.cos(a), s = Math.sin(a); return [{ x: p.x - c * L, y: p.y - s * L }, { x: p.x + c * L, y: p.y + s * L }]; };
  const lerpA = (a, b, t) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };

  function wipe(from, to) {
    const mx = to.x - from.x, my = to.y - from.y, dist = Math.hypot(mx, my);
    if (dist < 0.5) return;
    // the blade stays across the direction of travel, like a real pull
    let target = Math.atan2(my, mx) + Math.PI / 2;
    if (Math.cos(target - angle) < 0) target += Math.PI;
    const steps = Math.ceil(dist / 5);
    let prev = from, prevA = angle;
    gx.globalCompositeOperation = "destination-out";
    gx.fillStyle = gx.strokeStyle = "#000"; gx.lineWidth = 6; gx.lineCap = "butt";
    for (let i = 1; i <= steps; i++) {
      const p = { x: from.x + mx * i / steps, y: from.y + my * i / steps };
      angle = lerpA(angle, target, 0.25);
      const [a1, a2] = ends(prev, prevA), [b1, b2] = ends(p, angle);
      gx.beginPath(); gx.moveTo(a1.x, a1.y); gx.lineTo(a2.x, a2.y); gx.lineTo(b2.x, b2.y); gx.lineTo(b1.x, b1.y); gx.closePath(); gx.fill();
      gx.beginPath(); gx.moveTo(b1.x, b1.y); gx.lineTo(b2.x, b2.y); gx.stroke();
      prev = p; prevA = angle;
    }
    gx.globalCompositeOperation = "source-over";
    if (!reduceMotion) for (const e of ends(to, angle)) if (Math.random() < Math.min(0.45, dist / 40)) {
      drops.push({ x: e.x, y: e.y, vy: 0.4 + Math.random() * 0.8, r: 1.8 + Math.random() * 2, life: 1, trail: [] });
    }
    moveTool(to);
    if (!raf) raf = requestAnimationFrame(tick);
    const now = performance.now();
    if (now - lastCheck > 160) { lastCheck = now; measure(); }
  }

  function tick() {
    dx.clearRect(0, 0, W, H);
    if (drag && drag.last && !clean) {
      const [e1, e2] = ends(drag.last, angle);
      dx.strokeStyle = "rgba(255,255,255,0.55)"; dx.lineWidth = 3; dx.lineCap = "round";
      dx.beginPath(); dx.moveTo(e1.x, e1.y); dx.lineTo(e2.x, e2.y); dx.stroke();
    }
    drops = drops.filter((d) => d.life > 0 && d.y < H + 10);
    for (const d of drops) {
      d.vy = Math.min(d.vy + 0.08, 3); d.y += d.vy; d.x += Math.sin(d.y / 9) * 0.25; d.life -= 0.01;
      d.trail.push({ x: d.x, y: d.y }); if (d.trail.length > 24) d.trail.shift();
      dx.strokeStyle = `rgba(120,110,94,${0.4 * d.life})`; dx.lineWidth = d.r * 0.9; dx.lineCap = "round";
      dx.beginPath(); d.trail.forEach((p, i) => (i ? dx.lineTo(p.x, p.y) : dx.moveTo(p.x, p.y))); dx.stroke();
      dx.fillStyle = `rgba(230,236,240,${0.85 * d.life})`;
      dx.beginPath(); dx.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, 7); dx.fill();
    }
    raf = drops.length || (drag && !clean) ? requestAnimationFrame(tick) : 0;
    if (!raf) dx.clearRect(0, 0, W, H);
  }

  function measure() {
    if (clean || !W) return;
    sx.clearRect(0, 0, SW, SH); sx.drawImage(grime, 0, 0, SW, SH);
    const d = sx.getImageData(0, 0, SW, SH).data;
    let sum = 0; for (let i = 3; i < d.length; i += 4) sum += d[i];
    cleared = Math.max(0, 1 - sum / (255 * FILM * SW * SH));
    updateMeter();
    if (cleared >= GOAL) finish();
  }
  function updateMeter() {
    if (clean) return;
    const pct = Math.round(Math.min(cleared / GOAL, 1) * 100);
    bar.style.width = pct + "%";
    if (pct > 0) status.textContent = `${pct}% clean. ${pct < 50 ? "Keep going." : "Almost there."}`;
  }
  function finish() {
    if (clean) return;
    clean = true; drag = null;
    pane.classList.add("is-clean"); pane.classList.remove("is-wiping", "is-hover");
    bar.style.width = "100%";
    status.textContent = "Spotless. That's how every window looks when we leave.";
    autoBtn.hidden = true; bookBtn.hidden = false;
  }

  const pos = (e) => { const r = glass.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function moveTool(p) { tool.style.transform = `translate(${p.x - tool.offsetWidth / 2}px, ${p.y - tool.offsetHeight * 0.217}px) rotate(${angle}rad)`; }
  grime.addEventListener("pointerdown", (e) => {
    if (clean) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    grime.setPointerCapture(e.pointerId);
    const p = pos(e); drag = { last: p };
    pane.classList.add("is-wiping", "is-hover"); moveTool(p);
    if (!raf) raf = requestAnimationFrame(tick);
  });
  grime.addEventListener("pointermove", (e) => {
    if (clean) return;
    const p = pos(e);
    if (e.pointerType === "mouse") pane.classList.add("is-hover");
    if (drag) { wipe(drag.last, p); if (drag) drag.last = p; } else moveTool(p);
  });
  const end = (e) => { if (drag) { drag = null; measure(); } if (e.pointerType !== "mouse") pane.classList.remove("is-hover"); };
  grime.addEventListener("pointerup", end);
  grime.addEventListener("pointercancel", end);
  grime.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !drag) pane.classList.remove("is-hover"); });
  if (matchMedia("(pointer: coarse)").matches) $("#sq-hint span").textContent = "Swipe across to clean";

  autoBtn.addEventListener("click", () => {
    if (clean) return;
    if (reduceMotion) { finish(); return; }
    autoBtn.disabled = true;
    pane.classList.add("is-wiping", "is-hover");
    // an S pattern, top to bottom, the way a pro works a pane
    const rows = Math.max(3, Math.ceil(H / (half() * 1.7))), pts = [];
    for (let r = 0; r < rows; r++) { const y = (r + 0.5) * H / rows, ltr = r % 2 === 0; pts.push({ x: ltr ? -20 : W + 20, y }, { x: ltr ? W + 20 : -20, y }); }
    let i = 0, t = 0, last = pts[0];
    drag = { last }; angle = Math.PI / 2;
    const step = () => {
      if (clean) return;
      if (i >= pts.length - 1) { finish(); return; }
      const a = pts[i], b = pts[i + 1];
      t = Math.min(1, t + (i % 2 === 0 ? 0.05 : 0.25));
      const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      wipe(last, p); last = p; if (drag) drag.last = p;
      if (t >= 1) { i++; t = 0; }
      requestAnimationFrame(step);
    };
    step();
  });

  paintGrime();
  const sync = () => { if (!clean && (Math.abs(glass.clientWidth - W) > 1 || Math.abs(glass.clientHeight - H) > 1)) paintGrime(); };
  if ("ResizeObserver" in window) new ResizeObserver(sync).observe(glass); else addEventListener("resize", sync);
  if (document.fonts) document.fonts.ready.then(sync);


  /* Estimate: three click-through steps, then a prefilled text message */
  const wiz = $("#wiz"), steps = [1, 2, 3].map((n) => $("#step-" + n));
  const count = $("#wiz-count"), wbar = $("#wiz-bar"), err = $("#wiz-err"), back = $("#wiz-back"), next = $("#wiz-next");
  const note = $("#wiz-note"), done = $("#wiz-done"), navRow = $("#wiz-nav"), top = $(".wiz__top", wiz);
  let step = 0;
  const picked = () => $$('input[name="svc"]:checked', wiz).map((c) => c.value);
  const radio = (n) => { const r = $(`input[name="${n}"]:checked`, wiz); return r ? r.value : ""; };
  function go(n, focus = true) {
    step = n; err.textContent = "";
    steps.forEach((s, i) => (s.hidden = i !== n));
    if (n === 1) $$(".q[data-for]", wiz).forEach((q) => { q.hidden = !q.dataset.for.split(",").some((v) => picked().includes(v)); });
    count.textContent = `Step ${n + 1} of 3`;
    wbar.style.width = `${((n + 1) / 3) * 100}%`;
    back.hidden = n === 0;
    next.firstChild.textContent = n === 2 ? "Text my request" : "Next";
    note.hidden = n !== 2;
    if (focus) {
      $("legend", steps[n]).focus({ preventScroll: true });
      const r = wiz.getBoundingClientRect();
      if (r.top < 70 || r.top > innerHeight * 0.4) wiz.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
  back.addEventListener("click", () => go(step - 1));
  wiz.addEventListener("submit", (e) => {
    e.preventDefault();
    if (step === 0) {
      if (!picked().length) { err.textContent = "Pick at least one service to keep going."; return; }
      go(1); return;
    }
    if (step === 1) { go(2); return; }
    const name = $("#f-name"), phone = $("#f-phone"), addr = $("#f-addr"), msg = $("#f-msg");
    const okName = !!name.value.trim(), okPhone = phone.value.replace(/\D/g, "").length >= 10;
    name.setAttribute("aria-invalid", String(!okName)); phone.setAttribute("aria-invalid", String(!okPhone));
    if (!okName || !okPhone) {
      err.textContent = !okName ? "Add your name so we know who to text." : "Add a 10-digit phone number we can text your price to.";
      (!okName ? name : phone).focus(); return;
    }
    const home = [radio("size"), radio("count"), radio("lights")].filter(Boolean).join(", ");
    const body = [
      `Hi Clean Track! Free estimate request from ${name.value.trim()}.`,
      `Services: ${picked().join(", ")}`,
      home && `Home: ${home}`,
      radio("when") && `Timing: ${radio("when")}`,
      addr.value.trim() && `Address: ${addr.value.trim()}`,
      `Phone: ${phone.value.trim()}`,
      msg.value.trim() && `Notes: ${msg.value.trim()}`,
    ].filter(Boolean).join("\n");
    err.textContent = "";
    steps.forEach((s) => (s.hidden = true)); navRow.hidden = true; note.hidden = true; top.hidden = true;
    done.hidden = false; done.focus();
    location.href = `sms:+17857276435?&body=${encodeURIComponent(body)}`;
  });
  $("#wiz-again").addEventListener("click", () => {
    wiz.reset(); done.hidden = true; navRow.hidden = false; top.hidden = false;
    $$("[aria-invalid]", wiz).forEach((f) => f.removeAttribute("aria-invalid"));
    go(0);
  });
  // "Price my ..." buttons pick the service and jump straight to step 2
  $$("[data-start]").forEach((b) => b.addEventListener("click", () => {
    if (!done.hidden) { wiz.reset(); done.hidden = true; navRow.hidden = false; top.hidden = false; }
    $$('input[name="svc"]', wiz).forEach((c) => (c.checked = c.value === b.dataset.start));
    go(1, false);
    $("#estimate").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    setTimeout(() => $("legend", steps[1]).focus({ preventScroll: true }), reduceMotion ? 0 : 600);
  }));
  go(0, false);

  $("#year").textContent = new Date().getFullYear();
})();
