// IRIS "The Iris" eye for the website. Drawing code is from IRIS v1.3 (app/static/index.html).
(function () {
  var canvas = document.getElementById("irisEye");
  if (!canvas || !canvas.getContext) return;
  var g = canvas.getContext("2d");
  var COLORS = { idle: [140, 148, 255], listening: [70, 232, 150], thinking: [176, 104, 255], speaking: [72, 186, 255] };

const EYE = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), WARM = "255,240,230";
  const few = matchMedia("(pointer: coarse)").matches;
  const FIB = Array.from({length: few ? 300 : 460}, () => ({a: rnd(0, 6.283), r0: rnd(0, 0.12), r1: rnd(0.55, 1), w: rnd(0.35, 1.4), c: Math.random(), wob: rnd(0, 6), layer: Math.random() < 0.5 ? 1 : -1}));
  const COLL = Array.from({length: 90}, (_, i) => 0.85 + 0.3 * Math.sin(i * 1.7) * Math.cos(i * 0.6));
  const SPARKS = Array.from({length: 14}, () => ({a: rnd(0, 6.283), r: rnd(1.1, 1.45), ph: rnd(0, 6), s: rnd(0.5, 1)}));
  // pupil size, tint, speed, head tilt, glance, bounce, and which effect each mood shows
  const MOOD = {
    neutral:   {pupil: 1,    tint: [255, 255, 255], mix: 0,    speed: 1,    tilt: 0,    look: 0,    bob: 0,   spark: 0, alarm: 0, arc: 0,  orbit: 0, tremble: 0, rays: 0},
    happy:     {pupil: 1.15, tint: [255, 178, 72],  mix: 0.86, speed: 1.15, tilt: 0,    look: 0,    bob: 1,   spark: 0, alarm: 0, arc: 0,  orbit: 0, tremble: 0, rays: 1},
    curious:   {pupil: 1.3,  tint: [255, 255, 255], mix: 0,    speed: 1,    tilt: 0.14, look: 0.09, bob: 0,   spark: 0, alarm: 0, arc: 0,  orbit: 1, tremble: 0, rays: 0},
    concerned: {pupil: 0.82, tint: [255, 170, 110], mix: 0.25, speed: 0.6,  tilt: 0,    look: 0,    bob: 0,   spark: 0, alarm: 0, arc: -1, orbit: 0, tremble: 1, rays: 0},
    excited:   {pupil: 1.22, tint: [255, 120, 220], mix: 0.25, speed: 1.6,  tilt: 0,    look: 0,    bob: 0.5, spark: 1, alarm: 0, arc: 0,  orbit: 0, tremble: 0, rays: 0},
    alert:     {pupil: 0.72, tint: [255, 52, 64],   mix: 0.9,  speed: 1.3,  tilt: 0,    look: 0,    bob: 0,   spark: 0, alarm: 1, arc: 0,  orbit: 0, tremble: 0, rays: 0},
  };
  const E = JSON.parse(JSON.stringify(MOOD.neutral));
  let ripples = [], lastPeak = 0, lookX = 0, lookY = 0, pupilS = 0.18, sweep = 0, last = performance.now(), T = 0;
  function ease(mood, dt) {
    const tg = MOOD[mood] || MOOD.neutral, k = Math.min(1, dt * 3);
    for (const key in tg) { if (key === "tint") { for (let i = 0; i < 3; i++) E.tint[i] += (tg.tint[i] - E.tint[i]) * k; } else E[key] += (tg[key] - E[key]) * k; }
  }
  function draw(g, cx, cy, outer, state, a, base, mood) {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt; const t = T;
    ease(mood, dt);
    const C = base.map((v, i) => (v * (1 - E.mix) + E.tint[i] * E.mix) | 0).join(",");
    g.save(); g.globalCompositeOperation = "source-over"; g.translate(cx, cy);
    const tx = (state === "idle" ? Math.sin(t * 0.37) * outer * 0.08 + Math.sin(t * 0.91) * outer * 0.03 : 0) + E.look * outer * 1.3 * (0.8 + 0.2 * Math.sin(t * 0.7));
    const ty = (state === "idle" ? Math.cos(t * 0.29) * outer * 0.05 : 0) - E.bob * Math.abs(Math.sin(t * 3.2)) * outer * 0.04;
    lookX += (tx - lookX) * Math.min(1, dt * 2); lookY += (ty - lookY) * Math.min(1, dt * 2);
    outer *= 1 + a * 0.025;
    const pT = (state === "listening" ? 0.22 : state === "thinking" ? 0.145 : state === "idle" ? 0.17 + 0.015 * Math.sin(t * 1.2) : 0.175) * E.pupil;
    pupilS += (pT - pupilS) * Math.min(1, dt * 3);
    const pupil = outer * (pupilS - a * 0.03);
    const beat = E.alarm * ((t % 1.3) < 0.45 ? Math.sin((t % 1.3) / 0.45 * Math.PI) : 0);
    const R = outer / 0.62;
    const halo = g.createRadialGradient(lookX, lookY, outer * 0.6, lookX, lookY, R);
    halo.addColorStop(0, `rgba(${C},${0.22 + a * 0.25 + beat * 0.3})`); halo.addColorStop(1, `rgba(${C},0)`);
    g.fillStyle = halo; g.beginPath(); g.arc(lookX, lookY, R, 0, 6.283); g.fill();
    const sh = E.tremble * R * 0.004;
    g.translate(lookX + Math.sin(t * 37) * sh, lookY + Math.cos(t * 41) * sh); g.rotate(E.tilt);
    const body = g.createRadialGradient(0, 0, pupil, 0, 0, outer);
    body.addColorStop(0, `rgba(${C},.55)`); body.addColorStop(0.45, `rgba(${C},.22)`); body.addColorStop(0.85, "rgba(10,10,16,.9)"); body.addColorStop(1, "rgba(6,6,10,1)");
    g.fillStyle = body; g.beginPath(); g.arc(0, 0, outer, 0, 6.283); g.fill();
    const spin = (state === "thinking" ? t * 0.55 : t * 0.04) * E.speed;
    g.lineCap = "round";
    for (const f of FIB) {
      const ang = f.a + spin * f.layer * (0.6 + f.c * 0.4) + Math.sin(t * 1.4 + f.wob) * 0.015;
      const r0 = pupil * (1.02 + f.r0), r1 = pupil + (outer - pupil) * f.r1 * (1 + a * 0.07 * Math.sin(f.a * 7 + t * 18));
      const hot = f.c > 0.86, bend = 0.12 * (f.c - 0.5);
      g.strokeStyle = `rgba(${hot ? WARM : C},${(hot ? 0.45 : 0.22) + f.c * 0.35 + a * 0.25})`; g.lineWidth = f.w * Math.max(1, outer / 230);
      g.beginPath(); g.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      g.quadraticCurveTo(Math.cos(ang + bend) * (r0 + r1) / 2, Math.sin(ang + bend) * (r0 + r1) / 2, Math.cos(ang + bend * 0.4) * r1, Math.sin(ang + bend * 0.4) * r1); g.stroke();
    }
    const rc = pupil + (outer - pupil) * 0.32;
    g.strokeStyle = `rgba(${WARM},${0.35 + a * 0.4})`; g.lineWidth = 1.4; g.beginPath();
    COLL.forEach((k, i) => { const th = i / COLL.length * 6.283 + spin * 0.5, r = rc * (0.94 + 0.08 * k); i ? g.lineTo(Math.cos(th) * r, Math.sin(th) * r) : g.moveTo(Math.cos(th) * r, Math.sin(th) * r); });
    g.closePath(); g.stroke();
    if (state === "speaking" && a > 0.55 && t - lastPeak > 0.18) { ripples.push({r: pupil, life: 0}); lastPeak = t; }
    if (state === "listening" && a > 0.3 && t - lastPeak > 0.5) { ripples.push({r: outer, life: 0, inward: true}); lastPeak = t; }
    for (const rp of ripples) { rp.life += dt; rp.r += (rp.inward ? -1 : 1) * R * 0.5 * dt; }
    ripples = ripples.filter(rp => rp.life < 0.9 && rp.r > pupil * 0.9 && rp.r < outer * 1.05);
    g.shadowColor = `rgba(${C},1)`; g.shadowBlur = 12;
    for (const rp of ripples) { g.strokeStyle = `rgba(${C},${0.7 * (1 - rp.life / 0.9)})`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, rp.r, 0, 6.283); g.stroke(); }
    if (state === "thinking") {
      sweep += dt * 2.2;
      g.strokeStyle = `rgba(${WARM},.85)`; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, outer * 1.06, sweep, sweep + 0.9); g.stroke();
      g.strokeStyle = `rgba(${C},.6)`; g.beginPath(); g.arc(0, 0, outer * 1.06, sweep + Math.PI, sweep + Math.PI + 0.5); g.stroke();
    }
    g.strokeStyle = `rgba(${C},${0.85 + a * 0.15})`; g.lineWidth = 2.5 + a * 1.5; g.beginPath(); g.arc(0, 0, outer, 0, 6.283); g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = `rgba(${C},.25)`; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, outer * 1.12, 0, 6.283); g.stroke();
    const pg = g.createRadialGradient(0, 0, pupil * 0.6, 0, 0, pupil * 1.08);
    pg.addColorStop(0, "#020203"); pg.addColorStop(0.9, "#050508"); pg.addColorStop(1, "rgba(5,5,8,0)");
    g.fillStyle = pg; g.beginPath(); g.arc(0, 0, pupil * 1.08, 0, 6.283); g.fill();
    g.strokeStyle = `rgba(${C},${0.5 + a * 0.5})`; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, pupil, 0, 6.283); g.stroke();
    g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(-pupil * 0.38, -pupil * 0.42, pupil * 0.17, pupil * 0.12, -0.5, 0, 6.283); g.fill();
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(pupil * 0.32, pupil * 0.3, pupil * 0.07, 0, 6.283); g.fill();
    if (E.alarm > 0.05) {                                   // alert: double heartbeat + turning warning ring
      const ph = t % 1.3;
      g.shadowColor = `rgba(${C},1)`; g.shadowBlur = 16;
      for (const st of [0, 0.24]) {
        const age = ph - st; if (age < 0 || age > 0.9) continue;
        g.strokeStyle = `rgba(${C},${0.9 * (1 - age / 0.9) * E.alarm})`; g.lineWidth = 3 * (1 - age / 0.9) + 1;
        g.beginPath(); g.arc(0, 0, outer * (1.02 + age * 0.42), 0, 6.283); g.stroke();
      }
      g.lineWidth = 3; g.strokeStyle = `rgba(${C},${0.75 * E.alarm})`;
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * 6.283 + t * 0.6; g.beginPath(); g.arc(0, 0, outer * 1.13, a0, a0 + 0.3); g.stroke(); }
      g.shadowBlur = 0;
    }
    if (E.arc < -0.03) {                                    // concerned: a furrowed curve above the eye
      g.save(); g.shadowColor = `rgba(${C},1)`; g.shadowBlur = 14; g.lineCap = "round";
      g.strokeStyle = `rgba(${C},${0.85 * -E.arc})`; g.lineWidth = 4;
      g.beginPath(); g.arc(0, outer * 0.12, outer * 1.36, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); g.restore();
    }
    if (E.rays > 0.05) {                                    // happy: a soft golden sunburst
      g.save();
      const warm = g.createRadialGradient(0, 0, outer, 0, 0, outer * 1.55);
      warm.addColorStop(0, `rgba(255,196,110,${0.3 * E.rays})`); warm.addColorStop(1, "rgba(255,180,90,0)");
      g.fillStyle = warm; g.beginPath(); g.arc(0, 0, outer * 1.55, 0, 6.283); g.arc(0, 0, outer, 6.283, 0, true); g.fill();
      g.lineCap = "round"; g.shadowColor = "rgba(255,200,120,1)"; g.shadowBlur = 10;
      for (let i = 0; i < 36; i++) {
        const an = i / 36 * 6.283 + t * 0.12, pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.55);
        const r0 = outer * 1.1, r1 = outer * (1.22 + 0.2 * pulse * (i % 3 ? 0.7 : 1));
        const gr = g.createLinearGradient(Math.cos(an) * r0, Math.sin(an) * r0, Math.cos(an) * r1, Math.sin(an) * r1);
        gr.addColorStop(0, `rgba(255,226,170,${(0.35 + 0.4 * pulse) * E.rays})`); gr.addColorStop(1, "rgba(255,200,120,0)");
        g.strokeStyle = gr; g.lineWidth = i % 3 ? 1.5 : 2.5;
        g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); g.stroke();
      }
      g.restore();
    }
    if (E.orbit > 0.05) {                                   // curious: little lights orbit, investigating
      g.save(); g.shadowColor = `rgba(${C},1)`; g.shadowBlur = 12;
      [[1.22, 1.1, 7, 0], [1.32, -0.75, 5, 2.1], [1.15, 1.6, 4, 4.2]].forEach(([r, w, z, ph]) => {
        const an = t * w + ph, x = Math.cos(an) * outer * r, y = Math.sin(an) * outer * r * 0.92, zz = z * outer / 230;
        g.fillStyle = `rgba(${WARM},${0.9 * E.orbit})`; g.beginPath(); g.arc(x, y, zz, 0, 6.283); g.fill();
        g.strokeStyle = `rgba(${C},${0.55 * E.orbit})`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, outer * r, w > 0 ? an - 0.9 : an, w > 0 ? an : an + 0.9); g.stroke();
      });
      g.restore();
    }
    if (E.spark > 0.05) for (const sp of SPARKS) {         // excited: sparkles
      const tw = Math.max(0, Math.sin(t * 3 * sp.s + sp.ph)), x = Math.cos(sp.a + t * 0.2) * outer * sp.r, y = Math.sin(sp.a + t * 0.2) * outer * sp.r, z = (3 + 5 * tw) * E.spark * outer / 230;
      g.fillStyle = `rgba(${WARM},${0.9 * tw * E.spark})`; g.beginPath(); g.moveTo(x, y - z); g.lineTo(x + z * 0.25, y); g.lineTo(x, y + z); g.lineTo(x - z * 0.25, y); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x - z, y); g.lineTo(x, y + z * 0.25); g.lineTo(x + z, y); g.lineTo(x, y - z * 0.25); g.closePath(); g.fill();
    }
    g.restore();
  }
  return { draw };
})();

  var who = document.getElementById("irisWho"), says = document.getElementById("irisSays");
  var btns = [].slice.call(document.querySelectorAll(".iris-moods button"));

  // A short scripted conversation that shows IRIS listening, thinking, speaking and its moods.
  var SCRIPT = [
    { st: "idle",      mood: "neutral",   ms: 2200, who: "",    text: "" },
    { st: "listening", mood: "neutral",   ms: 2300, who: "You",  text: "Hey Iris, what's on today?" },
    { st: "thinking",  mood: "neutral",   ms: 1500, who: "IRIS", text: "Thinking…" },
    { st: "speaking",  mood: "happy",     ms: 4200, who: "IRIS", text: "Morning. 42 and clear, and two things on the calendar." },
    { st: "idle",      mood: "happy",     ms: 1600, who: "",    text: "" },
    { st: "listening", mood: "neutral",   ms: 2300, who: "You",  text: "I just finished the LANTERN map!" },
    { st: "thinking",  mood: "curious",   ms: 1400, who: "IRIS", text: "Thinking…" },
    { st: "speaking",  mood: "excited",   ms: 4200, who: "IRIS", text: "That's huge! Want me to log it in your project notes?" },
    { st: "idle",      mood: "excited",   ms: 1800, who: "",    text: "" },
    { st: "speaking",  mood: "alert",     ms: 4600, who: "IRIS", text: "Heads up: the backup server just went offline." },
    { st: "idle",      mood: "concerned", ms: 2400, who: "",    text: "" }
  ];
  var MOOD_LINES = {
    neutral: "I'm here whenever you need me.",
    happy: "Good news: everything's running smoothly.",
    curious: "Hmm, tell me more about that.",
    concerned: "That doesn't look right. Let's check it.",
    excited: "That's amazing, let's do it!",
    alert: "Emergency alert: weather warning in your area."
  };

  var step = 0, stepStart = performance.now(), manual = null, color = COLORS.idle.slice(), level = 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setCaption(w, t) {
    who.textContent = w || "IRIS";
    who.style.visibility = w ? "visible" : "hidden";
    says.textContent = t || "\u00a0";
  }
  function markButton(mood) {
    btns.forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-mood") === mood); });
  }
  function enter(i) {
    step = i % SCRIPT.length; stepStart = performance.now();
    var s = SCRIPT[step];
    if (s.st !== "idle" || s.text) setCaption(s.who, s.text); else setCaption("", "");
    markButton(s.mood);
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var mood = b.getAttribute("data-mood");
      manual = { mood: mood, start: performance.now() };
      markButton(mood); setCaption("IRIS", MOOD_LINES[mood]);
    });
  });

  function current(now) {
    if (manual) {
      var el = now - manual.start;
      if (el > 9000) { manual = null; enter(0); }
      else return { st: el < 3200 ? "speaking" : "idle", mood: manual.mood };
    }
    if (now - stepStart > SCRIPT[step].ms) enter(step + 1);
    return SCRIPT[step];
  }

  var visible = true, raf = 0;
  function frame(now) {
    raf = 0;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth * dpr, H = canvas.clientHeight * dpr;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    var s = current(now), target = COLORS[s.st] || COLORS.idle;
    for (var i = 0; i < 3; i++) color[i] += (target[i] - color[i]) * 0.08;
    // fake voice level: speech-like bursts while speaking, softer while listening
    var t = now / 1000, want = 0;
    if (s.st === "speaking") want = Math.max(0, 0.45 + 0.35 * Math.sin(t * 11) * Math.sin(t * 3.7) + 0.2 * Math.sin(t * 23));
    else if (s.st === "listening") want = Math.max(0, 0.25 + 0.25 * Math.sin(t * 9) * Math.sin(t * 2.3));
    level += (want - level) * 0.3;
    g.clearRect(0, 0, W, H);
    EYE.draw(g, W / 2, H / 2, Math.min(W, H) * 0.30, s.st, level, color, s.mood);
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(canvas);
  }
  enter(0);
  if (reduce) { manual = { mood: "neutral", start: performance.now() }; setCaption("IRIS", MOOD_LINES.neutral); }
  raf = requestAnimationFrame(frame);
  if (reduce) btns.forEach(function (b) { b.addEventListener("click", function () { requestAnimationFrame(frame); }); });
  window.addEventListener("resize", function () { if (!raf) raf = requestAnimationFrame(frame); });
})();
