// Page look (v3, "night circuit"): opening lap of the wordmark car, the method circuit, nav state, scroll reveal.
// No network, no dependencies. Everything degrades to a static page without JS or with reduced motion.
(function () {
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  root.classList.add("js");
  // brand mark laps: none with reduced motion
  if (reduced) Array.prototype.forEach.call(document.querySelectorAll(".bm animateMotion"), function (a) { a.parentNode.removeChild(a); });
  var $ = function (s) { return document.querySelector(s); };
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  // ================================================================ opening lap
  // Layers and the band model come from scripts/build_logo_layers.py (layer space: 2020 x 678 px).
  // The red drains into a grey copy of the track (grey_full.png); a small top-down race car laps the infinity
  // and paints it red again from the logo's own pixels. The logo's car stays parked in its slot throughout, so
  // nothing in the logo is ever reconstructed. assets/band.js holds the band's centre line measured on the
  // logo (the car's path). The paint is exact per pixel: the build script gives every track pixel its place
  // along the lap (nearest point of the centre line; at the crossing, the first pass) and cuts the track into
  // slices in that order (paint.png). The page lays whole slices behind the car and cuts the one under the car
  // straight across at its nose. No pixel is read at run time, so this also works from file://.
  (function ident() {
    var cv = $("#identCanvas"), B = window.LOOPDRIVE_BAND;
    if (!cv || !cv.getContext || !B) return;
    var CROP_Y = 190, CROP_H = 360, W = 2020;
    // timeline: the red drains into an unpainted (grey) track, the car laps and paints it red, then settles
    var DRAIN = 480, LAP_MS = 2650, DELAY = 720, SETTLE = 260;
    var C = B.centre, HW = B.half, N = C.length;

    // The lap follows the band's own centre line (measured on the logo), so the car is always on the track.
    // Arc length along it, and the band's edge normals.
    var len = [0];
    for (var i = 1; i < N; i++) len.push(len[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
    var TOTAL = len[N - 1] + Math.hypot(C[0][0] - C[N - 1][0], C[0][1] - C[N - 1][1]);   // closed loop
    var NX = [], NY = [];
    for (i = 0; i < N; i++) {
      var a = C[(i - 1 + N) % N], b = C[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      NX.push(-dy / l); NY.push(dx / l);
    }
    function at(s) {                        // position, heading and band index at arc length s (wraps)
      s = ((s % TOTAL) + TOTAL) % TOTAL;
      var k = 1; while (k < N && len[k] < s) k++;
      var a = C[k - 1], b = k < N ? C[k] : C[0], l0 = len[k - 1], l1 = k < N ? len[k] : TOTAL;
      var f = (s - l0) / Math.max(1e-6, l1 - l0);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0]), k - 1 + f];
    }
    var CAR_L = 96, CAR_BACK = 52;          // top-down car: length, and centre-to-nose distance (layer px)

    var imgs = {}, need = ["letters", "loop", "car", "car_ghost", "grey_full", "paint", "deck"], got = 0;
    var ctx = cv.getContext("2d");
    var scale = 1, raf = 0;
    // run: one pass of drain -> (lights) -> lap -> settle. launchAt stays null until the car is released.
    var run = null;
    var S0 = B.s0, S0LEN = len[S0];          // the race starts on the top straight of the right lobe
    // where the parked car sits along the lap (relative to the start), to bring its colour back as the race
    // car comes past
    var SLOT_REL = (function () {
      var bx = B.car_box, cx = (bx[0] + bx[2]) / 2, cy = (bx[1] + bx[3]) / 2, bj = 0, bd = 1e9;
      C.forEach(function (p, j) { var d = Math.hypot(p[0] - cx, p[1] - cy); if (d < bd) { bd = d; bj = j; } });
      return (bj - S0 + N) % N;
    })();
    function size() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      scale = cv.width / W;
    }

    // The red laid so far, for a nose that has travelled s from the start line. Slices that lie wholly behind
    // the nose are accumulated in `acc` (drawn 1:1, so they join without seams); the slice the nose is in is
    // added in `work`, cut by the line across the track at the nose. Then the result goes on the canvas.
    var SL = B.slices, BIN = N / SL.length, laid = 0;
    var FRONT = C.map(function (p, j) {      // smoothed heading per sample (same span as the build script)
      var a = C[(j - B.front_span + N) % N], b = C[(j + B.front_span) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    });
    var acc = document.createElement("canvas"), work = document.createElement("canvas");
    acc.width = work.width = W; acc.height = work.height = CROP_H;
    var actx = acc.getContext("2d"), wctx = work.getContext("2d");
    function slice(c, k) {
      var q = SL[k];
      if (q[2]) c.drawImage(imgs.paint, 0, q[4], q[2], q[3], q[0], q[1] - CROP_Y, q[2], q[3]);
    }
    function lapIndex(s, c) {                // samples driven since the start line, 0 .. N
      if (s >= TOTAL) return N;
      var rel = ((c || at(S0LEN + s))[3] - S0 + N) % N;
      if (s < TOTAL / 8 && rel > N / 2) return 0;          // rounding at the start line
      if (s > TOTAL * 7 / 8 && rel < N / 2) return N;
      return rel;
    }
    function reveal(s) {
      var c = at(S0LEN + s), t = lapIndex(s, c), k = Math.min(SL.length, Math.floor(t / BIN));
      if (k < laid) { actx.clearRect(0, 0, W, CROP_H); laid = 0; }
      while (laid < k) slice(actx, laid++);
      wctx.clearRect(0, 0, W, CROP_H);
      wctx.drawImage(acc, 0, 0);
      if (k < SL.length) {
        // the paint front: the line across the track at the nose, at right angles to the smoothed heading
        // there. The build script orders the pixels with this same line, so the cut is exact.
        var k0 = Math.floor(c[3]) % N, f = c[3] - Math.floor(c[3]), u0 = FRONT[k0], u1 = FRONT[(k0 + 1) % N];
        var dx = u0[0] + (u1[0] - u0[0]) * f, dy = u0[1] + (u1[1] - u0[1]) * f, l = Math.hypot(dx, dy) || 1;
        dx /= l; dy /= l;
        var x = c[0], y = c[1] - CROP_Y, R = 400;
        wctx.save();
        wctx.beginPath();                    // the half plane behind the nose
        wctx.moveTo(x - dy * R, y + dx * R); wctx.lineTo(x + dy * R, y - dx * R);
        wctx.lineTo(x + dy * R - dx * R, y - dx * R - dy * R); wctx.lineTo(x - dy * R - dx * R, y + dx * R - dy * R);
        wctx.closePath(); wctx.clip();
        slice(wctx, k);
        wctx.restore();
      }
      ctx.drawImage(work, 0, 0);
    }
    function full(im, a) { if (a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(im, 0, 0, W, CROP_H); ctx.globalAlpha = 1; }
    function layer(im, a) { if (a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(im, 0, CROP_Y, W, CROP_H, 0, 0, W, CROP_H); ctx.globalAlpha = 1; }
    function parked(im, a) {
      if (a <= 0) return;
      ctx.globalAlpha = a; ctx.drawImage(im || imgs.car, B.car_at[0], B.car_at[1] - CROP_Y); ctx.globalAlpha = 1;
    }
    // chequered start/finish line across the track at the start sample
    function startLine(a) {
      if (a <= 0) return;
      var h = HW[S0] + B.rim, sq = 7, nx = NX[S0], ny = NY[S0], tx = ny, ty = -nx, cx = C[S0][0], cy = C[S0][1] - CROP_Y;
      ctx.globalAlpha = a;
      for (var row = 0; row < 2; row++) for (var k = -Math.ceil(h / sq); k < Math.ceil(h / sq); k++) {
        var x = cx + nx * k * sq + tx * (row - 1) * sq, y = cy + ny * k * sq + ty * (row - 1) * sq;
        ctx.fillStyle = (row + k) % 2 ? "#0b1226" : "#f4f1ec";
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * sq, y + ny * sq);
        ctx.lineTo(x + nx * sq + tx * sq, y + ny * sq + ty * sq); ctx.lineTo(x + tx * sq, y + ty * sq); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // The race car: top-down, three quarters of the track's width, centred on the band; s is the distance its
    // nose has travelled from the start line. The logo's own (side-view) car stays parked and is drawn on top,
    // so halfway round the race car passes behind it.
    function topCar(s, a) {
      if (a <= 0) return;
      // orient along the chord from one car length back to the nose (smooth through small kinks in the
      // measured centre line) and put the nose exactly where the paint ends
      var nose = at(S0LEN + s), tail = at(S0LEN + s - CAR_L);
      var ang = Math.atan2(nose[1] - tail[1], nose[0] - tail[0]);
      var k = CAR_L / 110, toNose = 54 * k;
      var cx = nose[0] - Math.cos(ang) * toNose, cy = nose[1] - Math.sin(ang) * toNose;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy - CROP_Y); ctx.rotate(ang); ctx.scale(k, k);
      ctx.fillStyle = "rgba(2, 6, 18, .45)";
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-50, -20, 104, 44, 14); else ctx.rect(-50, -20, 104, 44); ctx.fill();
      ctx.fillStyle = "#101521";
      [[-41, -27, 17, 11], [-41, 16, 17, 11], [24, -24, 13, 9], [24, 15, 13, 9]].forEach(function (r) {
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(r[0], r[1], r[2], r[3], 3); else ctx.rect(r[0], r[1], r[2], r[3]); ctx.fill();
      });
      ctx.fillStyle = "#f4f1ec";
      ctx.fillRect(-55, -19, 8, 38); ctx.fillRect(45, -17, 7, 34);
      ctx.fillStyle = "#e0352b";
      ctx.beginPath();
      ctx.moveTo(-48, -9); ctx.lineTo(-30, -15); ctx.lineTo(6, -15); ctx.lineTo(14, -9); ctx.lineTo(40, -6); ctx.lineTo(54, -2.5);
      ctx.lineTo(54, 2.5); ctx.lineTo(40, 6); ctx.lineTo(14, 9); ctx.lineTo(6, 15); ctx.lineTo(-30, 15); ctx.lineTo(-48, 9);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#151d2e";
      ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, -5); ctx.lineTo(16, 0); ctx.lineTo(10, 5); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f4f1ec";
      ctx.beginPath(); ctx.arc(2, 0, 3.6, 0, 2 * Math.PI); ctx.fill();
      ctx.fillRect(20, -1.2, 30, 2.4);
      ctx.restore();
    }

    function draw(now) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.drawImage(imgs.letters, 0, CROP_Y, W, CROP_H, 0, 0, W, CROP_H);
      if (!run) { layer(imgs.loop, 1); parked(imgs.car, 1); return; }   // at rest: the untouched logo
      var drain = smooth((now - run.drainAt) / DRAIN);
      var u = run.launchAt == null ? 0 : smooth((now - run.launchAt) / LAP_MS);
      var fade = u >= 1 ? Math.min(1, (now - run.launchAt - LAP_MS) / SETTLE) : 0;
      if (u >= 1) layer(imgs.loop, 1);
      else {
        full(imgs.grey_full, 1);                             // the unpainted track: the logo's track in grey
        if (u > 0) reveal(u * TOTAL);                        // painted so far: the logo's own red track
        if (drain < 1) layer(imgs.loop, 1 - drain);          // the red drains away first
      }
      startLine(Math.min(drain, 1 - fade));
      topCar(u * TOTAL, Math.min(drain, 1 - fade));
      // second pass: the car goes under the bridge, so the deck (the logo's own pixels, already red from the
      // first pass) is laid back over it
      if (u > 0 && u < 1 && B.deck && lapIndex(u * TOTAL) > B.under_from) {
        var dk = B.deck; ctx.drawImage(imgs.deck, dk[0], dk[1] - CROP_Y, dk[2], dk[3]);
      }
      // The logo's car stays parked (drawn over the race car) but drains with the track into a blue-grey
      // silhouette; it gets its colour back as the race car comes past it.
      if (u >= 1) parked(imgs.car, 1);
      else {
        var rel = u > 0 ? lapIndex(u * TOTAL) : 0;
        var back = smooth((rel - (SLOT_REL - 30)) / 70);
        var colour = Math.max(1 - drain, back);              // cross-fade: no silhouette left under the colour
        parked(imgs.car_ghost, 1 - colour);
        parked(imgs.car, colour);
      }
      if (fade >= 1) { var r = run; run = null; if (r.onDone) r.onDone(); return; }
      raf = requestAnimationFrame(draw);
    }
    function begin(launchDelay, onDone) {                    // launchDelay: ms after now, or null (held)
      cancelAnimationFrame(raf);
      var now = performance.now();
      run = { drainAt: now, launchAt: launchDelay == null ? null : now + launchDelay, onDone: onDone };
      raf = requestAnimationFrame(draw);
    }
    function launch(at) { if (run) run.launchAt = at; }
    function abort() { run = null; cancelAnimationFrame(raf); draw(performance.now()); }

    // ---------------------------------------------------------------- start-lights game
    // Five red lights come on one by one, hold for a random moment, then go out: launch as fast as you can.
    // The lap time is your reaction plus the car's lap; a jump start keeps the car on the grid.
    var board = $("#lapboard"), go = $("#lbGo"), live = $("#lbLive");
    var lights = board ? board.querySelectorAll(".lights i") : [];
    var out = { react: $("#lbReact"), lap: $("#lbLap"), best: $("#lbBest") };
    var game = "idle", timers = [], outAt = 0, best = null;
    try { var b0 = parseFloat(localStorage.getItem("loopdrive.bestLap")); if (b0 > 0) best = b0; } catch (e) {}
    function sec(ms) { return (ms / 1000).toFixed(3); }
    function setLights(k) { Array.prototype.forEach.call(lights, function (el, i) { el.classList.toggle("on", i < k); }); }
    function state(s, label) {
      game = s; if (board) board.setAttribute("data-state", s);
      if (go) go.textContent = label;
    }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function showBest() { if (out.best) out.best.textContent = best ? sec(best * 1000) : "–"; }
    showBest();
    function startRace() {
      clearTimers(); setLights(0);
      out.react.textContent = "–"; out.lap.textContent = "–";
      state("lights", "Wait…");
      live.textContent = "Lights coming on. Launch when they go out.";
      begin(null, null);                                     // drain to the grey track, car held on the grid
      var t = DRAIN + 350;
      for (var i = 1; i <= 5; i++) (function (k) { timers.push(setTimeout(function () { setLights(k); }, t + (k - 1) * 600)); })(i);
      var hold = 500 + Math.random() * 1700;                 // random hold: no anticipating
      timers.push(setTimeout(function () {
        setLights(0); outAt = performance.now(); state("armed", "GO!");
      }, t + 4 * 600 + hold));
    }
    function press() {
      if (game === "lights") {                               // too early
        clearTimers(); setLights(0); state("jump", "Race again");
        out.react.textContent = "JUMP"; live.textContent = "Jump start. Try again.";
        timers.push(setTimeout(function () { abort(); state("idle", "Race again"); }, 900));
        return;
      }
      if (game === "armed") {
        var now = performance.now(), react = now - outAt;
        out.react.textContent = sec(react);
        state("racing", "Racing…");
        live.textContent = "Reaction " + sec(react) + " seconds.";
        launch(now);
        if (reduced) run.launchAt = now - LAP_MS;            // no animation: finish at once
        run.onDone = function () {
          var lap = react + LAP_MS;
          out.lap.textContent = sec(lap);
          var pb = !best || lap / 1000 < best;
          if (pb) { best = lap / 1000; try { localStorage.setItem("loopdrive.bestLap", String(best)); } catch (e) {} }
          showBest();
          board.classList.toggle("pb", pb);
          live.textContent = "Lap " + sec(lap) + " seconds" + (pb ? ", personal best." : ".");
          state("idle", "Race again");
        };
        return;
      }
      if (game === "idle") startRace();
    }
    if (go) go.addEventListener("click", function (e) { e.preventDefault(); press(); });
    cv.addEventListener("click", function () { if (game === "lights" || game === "armed") press(); });
    document.addEventListener("keydown", function (e) {
      if ((game === "lights" || game === "armed") && (e.key === " " || e.key === "Enter")) { e.preventDefault(); press(); }
    });

    function ready() {
      size();
      root.classList.add("ident-ready");
      if (reduced) draw(performance.now());
      else begin(DELAY, null);                               // the opening lap: no timing, just the drive
    }
    need.forEach(function (n) {
      var im = new Image();
      im.onload = function () { if (++got === need.length) ready(); };
      im.src = "assets/logo/" + n + ".png";
      imgs[n] = im;
    });
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (got === need.length) { size(); if (!run) draw(performance.now()); } }, 120);
    });
  })();

  // ================================================================ timing strip: numbers roll up like a dashboard
  (function () {
    if (reduced) return;
    var nodes = [];
    Array.prototype.forEach.call(document.querySelectorAll(".hero .stats b"), function (b) {
      Array.prototype.forEach.call(b.childNodes, function (n) {
        if (n.nodeType !== 3 || !/^\s*[\d.]+\s*$/.test(n.nodeValue)) return;
        var s = n.nodeValue.trim(), dec = (s.split(".")[1] || "").length;
        nodes.push({ n: n, v: parseFloat(s), dec: dec, final: n.nodeValue });
        n.nodeValue = (0).toFixed(dec);
      });
    });
    if (!nodes.length) return;
    var t0 = performance.now() + 500, D = 1300;
    (function step(now) {
      var f = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - Math.pow(1 - f, 3);
      nodes.forEach(function (x) { x.n.nodeValue = f >= 1 ? x.final : (x.v * e).toFixed(x.dec); });
      if (f < 1) requestAnimationFrame(step);
    })(performance.now());
  })();

  // ================================================================ method circuit
  // The car drives each lane. Looped blocks are roundabouts: one lap per step, with the paper's counts.
  (function circuit() {
    var fig = $("#circuit"), car = $("#ccCar");
    if (!fig || !car) return;
    var where = $("#ccWhere"), lapEl = $("#ccLap");
    var NAMES = { e1: "f1", e2: "f2", e3: "f3", e4: "f4", e5: "f5", d: "decoder", s1: "b1", s2: "b2", s3: "b3", s4: "b4" };
    var LANE = { enc: "encoder", dec: "decoder", sc: "scorer" };
    if (reduced) { where.textContent = "steps"; lapEl.textContent = "10 · 8"; return; }

    var SPEED = 260, LAP = { enc: 520, dec: 430 };       // px/s on the road, ms per roundabout lap
    var segs = [], total = 0, raf = 0, t0 = 0, running = false, lit = null;

    function build() {
      segs = []; total = 0;
      var fr = fig.getBoundingClientRect();
      Array.prototype.forEach.call(fig.querySelectorAll(".lane"), function (lane) {
        var key = lane.getAttribute("data-lane");
        var road = lane.querySelector(".road").getBoundingClientRect();
        var nodes = Array.prototype.map.call(lane.querySelectorAll(".node"), function (n) {
          var r = n.getBoundingClientRect();
          return { el: n, s: n.getAttribute("data-s"), x: r.left - fr.left + r.width / 2, y: r.top - fr.top + r.height / 2,
                   R: r.width / 2 + 9, k: +n.getAttribute("data-k") || 0 };
        });
        var y = nodes[0].y, x = road.left - fr.left - 8;
        function line(x1, node) {
          var d = Math.abs(x1 - x);
          if (d > 0.5) push({ type: "line", x0: x, x1: x1, y: y, ms: d / SPEED * 1000, lane: key });
          x = x1;
        }
        function push(sg) { sg.t0 = total; total += sg.ms; segs.push(sg); }
        push({ type: "fadein", x: x, y: y, ms: 220, lane: key });
        nodes.forEach(function (n, i) {
          var last = i === nodes.length - 1;
          if (n.k) {
            line(n.x - n.R, n);
            push({ type: "orbit", node: n, ms: (n.k + .5) * LAP[key], lane: key });
            x = n.x + n.R;
          } else {
            line(n.x, n);
            push({ type: "pass", node: n, x: n.x, y: y, ms: last && key === "sc" ? 1500 : 120, lane: key, finish: last && key === "sc" });
          }
        });
        if (key !== "sc") {
          line(road.right - fr.left + 8);
          push({ type: "fadeout", x: x, y: y, ms: 220, lane: key });
        }
      });
    }

    function light(n) {
      if (lit && lit !== n) lit.classList.remove("on");
      if (n) n.classList.add("on");
      lit = n;
    }
    function place(x, y, ang, op) {
      car.style.transform = "translate(" + (x - 15) + "px," + (y - 8) + "px) rotate(" + ang + "rad)";
      car.classList.toggle("on", op);
    }
    function frame(now) {
      var t = now - t0;
      if (t >= total) { t0 = now; t = 0; build(); }
      var sg = segs[0];
      for (var i = 0; i < segs.length; i++) { if (t < segs[i].t0 + segs[i].ms) { sg = segs[i]; break; } }
      var f = (t - sg.t0) / sg.ms;
      where.textContent = LANE[sg.lane];
      if (sg.type === "line") {
        place(sg.x0 + (sg.x1 - sg.x0) * f, sg.y, 0, true);
        if (lit && !lit.classList.contains("rb")) light(null);
        lapEl.innerHTML = "&nbsp;";
      } else if (sg.type === "orbit") {
        var n = sg.node, laps = n.k + .5, a = Math.PI + f * laps * 2 * Math.PI;
        place(n.x + n.R * Math.cos(a), n.y + n.R * Math.sin(a), a + Math.PI / 2, true);
        light(n.el);
        var lap = Math.min(n.k, Math.floor(f * laps) + 1);
        where.textContent = LANE[sg.lane] + " · " + NAMES[n.s];
        lapEl.textContent = "LAP " + lap + " / " + n.k;
      } else if (sg.type === "pass") {
        place(sg.x, sg.y, 0, true);
        light(sg.node.el);
        if (sg.finish) { where.textContent = "finish"; lapEl.textContent = "best trajectory"; }
      } else if (sg.type === "fadein" || sg.type === "fadeout") {
        place(sg.x, sg.y, 0, sg.type === "fadein");
        light(null);
      }
      raf = requestAnimationFrame(frame);
    }
    function go() { if (running) return; running = true; build(); t0 = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else stop(); }); }, { threshold: .25 }).observe(fig);
    } else go();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (running) { stop(); go(); } }, 150); });
  })();

  // ================================================================ nav over the night hero
  (function () {
    var nav = $("#topnav"), hero = $("#top");
    if (!nav || !hero || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { nav.classList.toggle("on-dark", e.isIntersecting); });
    }, { rootMargin: "-58px 0px -100% 0px" }).observe(hero);
  })();

  // ================================================================ scroll reveal
  var rv = document.querySelectorAll("section .kicker, section h2, .method-notes, .circuit, #suppResults, .demo, .tabs");
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(rv, function (n) { n.classList.add("reveal"); io.observe(n); });
  }

  // ================================================================ active nav link
  var links = document.querySelectorAll(".topnav a.navlink");
  if ("IntersectionObserver" in window && links.length) {
    var map = {};
    Array.prototype.forEach.call(links, function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) map[s.id] = a; });
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Array.prototype.forEach.call(links, function (a) { a.removeAttribute("aria-current"); });
        if (map[e.target.id]) map[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { nio.observe(document.getElementById(id)); });
  }
})();
