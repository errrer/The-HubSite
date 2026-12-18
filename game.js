/* Hub Catch — the secret game. Catch bananas, dodge coconuts. */
(function () {
  "use strict";
  const root = document.getElementById("game");
  const cv = document.getElementById("gCanvas");
  if (!root || !cv) return;
  const ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  const scoreEl = document.getElementById("gScore");
  const bestEl = document.getElementById("gBest");
  const livesEl = document.getElementById("gLives");

  const monkey = new Image();
  monkey.src = "assets/hub-logo.png";

  let best = 0;
  try { best = +localStorage.getItem("hubCatchBest") || 0; } catch (e) {}
  bestEl.textContent = best;

  let state = "idle"; // idle | play | over
  let running = false, raf = 0, last = 0;
  let px, tx, score, lives, items, spawn, elapsed, combo, pops, shake, keys = {};
  const R = 30; // player radius

  function reset() {
    px = tx = W / 2; score = 0; lives = 3; items = []; pops = [];
    spawn = 0; elapsed = 0; combo = 0; shake = 0;
    draw_hud();
  }
  function draw_hud() {
    scoreEl.textContent = score;
    livesEl.textContent = "❤️".repeat(Math.max(lives, 0)) + "🖤".repeat(Math.max(3 - lives, 0));
  }

  function open() {
    root.hidden = false;
    root.classList.add("open");
    root.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    state = "idle"; reset();
    running = true; last = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function close() {
    running = false; cancelAnimationFrame(raf);
    root.classList.remove("open");
    root.hidden = true;
    root.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  window.HubGame = { open, close };

  function start() { reset(); state = "play"; }

  function addItem() {
    const r = Math.random();
    const type = r < 0.62 ? "banana" : r < 0.9 ? "coconut" : "crown";
    items.push({
      type, x: 24 + Math.random() * (W - 48), y: -30,
      v: 150 + Math.min(elapsed * 6, 260) + Math.random() * 60,
      rot: Math.random() * 6, vr: (Math.random() - .5) * 4
    });
  }
  const EMOJI = { banana: "🍌", coconut: "🥥", crown: "👑" };

  function update(dt) {
    if (keys.ArrowLeft || keys.a) tx -= 460 * dt;
    if (keys.ArrowRight || keys.d) tx += 460 * dt;
    tx = Math.max(R, Math.min(W - R, tx));
    px += (tx - px) * Math.min(1, dt * 18);

    if (state !== "play") return;
    elapsed += dt;
    spawn -= dt;
    if (spawn <= 0) { addItem(); spawn = Math.max(0.28, 0.85 - elapsed * 0.012); }

    const py = H - 70;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.v * dt; it.rot += it.vr * dt;
      const dx = it.x - px, dy = it.y - py;
      if (dx * dx + dy * dy < (R + 14) * (R + 14)) {
        items.splice(i, 1);
        if (it.type === "coconut") {
          lives--; combo = 0; shake = 0.25;
          pops.push({ x: it.x, y: it.y, t: 0, txt: "Ouch!", c: "#f08a7c" });
          if (lives <= 0) gameOver();
        } else {
          combo++;
          const pts = (it.type === "crown" ? 5 : 1) * (1 + Math.floor(combo / 10));
          score += pts;
          pops.push({ x: it.x, y: it.y, t: 0, txt: "+" + pts, c: it.type === "crown" ? "#f2b45a" : "#5ad1c3" });
        }
        draw_hud();
      } else if (it.y > H + 30) {
        items.splice(i, 1);
        if (it.type !== "coconut") combo = 0;
      }
    }
    if (shake > 0) shake -= dt;
    pops.forEach(p => p.t += dt);
    pops = pops.filter(p => p.t < 0.7);
  }

  function gameOver() {
    state = "over";
    if (score > best) {
      best = score; bestEl.textContent = best;
      try { localStorage.setItem("hubCatchBest", best); } catch (e) {}
    }
  }

  function center(txt, y, size, color) {
    ctx.font = `800 ${size}px Inter,system-ui,sans-serif`;
    ctx.fillStyle = color || "#eef0f4";
    ctx.textAlign = "center";
    ctx.fillText(txt, W / 2, y);
  }

  function draw() {
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (shake > 0) ctx.translate((Math.random() - .5) * 10, (Math.random() - .5) * 10);

    // ground glow
    const g = ctx.createLinearGradient(0, H - 90, 0, H);
    g.addColorStop(0, "rgba(242,180,90,0)"); g.addColorStop(1, "rgba(242,180,90,.18)");
    ctx.fillStyle = g; ctx.fillRect(0, H - 90, W, 90);

    // items
    ctx.textBaseline = "middle"; ctx.textAlign = "center";
    items.forEach(it => {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
      ctx.font = "34px serif"; ctx.fillText(EMOJI[it.type], 0, 0);
      ctx.restore();
    });

    // monkey
    const py = H - 70;
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.clip();
    if (monkey.complete && monkey.naturalWidth) ctx.drawImage(monkey, px - R, py - R, R * 2, R * 2);
    else { ctx.fillStyle = "#444"; ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = "#f2b45a"; ctx.stroke();

    // pops
    pops.forEach(p => {
      ctx.globalAlpha = 1 - p.t / 0.7;
      ctx.font = "800 20px Inter,system-ui,sans-serif"; ctx.fillStyle = p.c; ctx.textAlign = "center";
      ctx.fillText(p.txt, p.x, p.y - p.t * 60);
      ctx.globalAlpha = 1;
    });

    // combo
    if (state === "play" && combo >= 5) {
      ctx.textAlign = "left"; ctx.font = "700 14px Inter,system-ui,sans-serif";
      ctx.fillStyle = "#f2b45a"; ctx.fillText(`🔥 Combo x${combo}`, 12, 22);
    }

    // overlays
    if (state !== "play") {
      ctx.fillStyle = "rgba(8,10,13,.72)"; ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = "alphabetic";
      if (state === "idle") {
        center("Hub Catch", 230, 44, "#f2b45a");
        center("You found the secret 🐒", 270, 17, "#99a1b0");
        center("Catch bananas, dodge coconuts", 320, 16);
        center("Tap or press Space to start", 380, 18, "#5ad1c3");
      } else {
        center("Game over", 230, 42, "#f08a7c");
        center("Score " + score, 285, 26);
        center(score >= best && score > 0 ? "🏆 New best!" : "Best " + best, 322, 18, "#f2b45a");
        center("Tap or press Space to play again", 385, 17, "#5ad1c3");
      }
    }
    ctx.restore();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); draw();
    raf = requestAnimationFrame(loop);
  }

  // input
  function pointerX(ev) {
    const r = cv.getBoundingClientRect();
    return (ev.clientX - r.left) * (W / r.width);
  }
  cv.addEventListener("pointermove", ev => { tx = pointerX(ev); });
  cv.addEventListener("pointerdown", ev => {
    tx = pointerX(ev);
    if (state !== "play") start();
  });
  document.addEventListener("keydown", ev => {
    if (!root.classList.contains("open")) return;
    if (ev.key === "Escape") return close();
    if (["ArrowLeft", "ArrowRight", " "].includes(ev.key)) ev.preventDefault();
    keys[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key] = true;
    if (ev.key === " " && state !== "play") start();
  });
  document.addEventListener("keyup", ev => {
    keys[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key] = false;
  });
  root.addEventListener("click", ev => { if (ev.target.closest("[data-gclose]")) close(); });
})();
