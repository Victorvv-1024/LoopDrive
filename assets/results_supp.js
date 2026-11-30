// Animated results for the supplementary edition (scripts/build_supp.py keeps it only there).
// A short auto-playing sequence over the paper's three main tables, plus the efficiency comparison with DrivoR.
// Every number is transcribed from the paper: Tab. 1(a)/(b) NAVSIM-v1, Tab. 2 HUGSIM, Tab. 3 NAVSIM-v2, Tab. 4.
(function () {
  "use strict";
  var root = document.getElementById("suppResults");
  if (!root) return;

  // ================================================================ data
  // id: stable key, so a method present in several tables flies from one chart to the next
  // p = params (M), g = GFLOPs per sample, extra = trained with extra data
  var M = {
    LoopDrive: { n: "LoopDrive", p: 21, g: 292, who: "loop" },
    DrivoR: { n: "DrivoR", p: 41, g: 350, who: "drivor" },
    UniAD: { n: "UniAD", p: 112, g: 8193 }, LTF: { n: "LTF", p: 56, g: 27 }, MeanFuser: { n: "MeanFuser", p: 55, g: 27 },
    ReCogDrive: { n: "ReCogDrive", p: 2100, g: 7168 }, HydraMDP: { n: "Hydra-MDP++", p: 83, g: 202 }, iPad: { n: "iPad", p: 29, g: 107 },
    SimWAM: { n: "SimWAM", p: 6700, g: 2425 }, SparseDriveV2: { n: "SparseDriveV2", p: 50, g: 66 },
    DriveSuprim: { n: "DriveSuprim", p: 345, g: 374 }, DriveJEPA: { n: "Drive-JEPA", p: 311, g: 158 },
    RAP: { n: "RAP-DINO", p: 888, g: 4760, extra: "10× training data" },
    GTRSD: { n: "GTRS-D", p: 81, g: 404 }, GTRSA: { n: "GTRS-A", p: 171, g: 439 }, ZTRS: { n: "ZTRS", p: 81, g: 840 },
    SimScale: { n: "SimScale", p: 81, g: 404, extra: "+185k SimScale" },
    DrivoR65: { n: "DrivoR +65k", p: 41, g: 350, who: "drivor", extra: "+65k SimScale" },
    Loop65: { n: "LoopDrive +65k", p: 21, g: 292, who: "loop", extra: "+65k SimScale" },
    DrivoR134: { n: "DrivoR +134k", p: 41, g: 350, who: "drivor", extra: "+134k SimScale" },
    Loop134: { n: "LoopDrive +134k", p: 21, g: 292, who: "loop", extra: "+134k SimScale" },
    VAD: { n: "VAD", p: null, g: null }
  };
  var V1 = { UniAD: 83.4, LTF: 83.8, MeanFuser: 89.0, ReCogDrive: 90.8, HydraMDP: 91.0, iPad: 91.7, SimWAM: 91.9, SparseDriveV2: 92.0,
             DriveSuprim: 93.5, DriveJEPA: 93.7, RAP: 93.8, DrivoR: 93.7, LoopDrive: 93.8 };             // Tab. 1(a) PDMS
  var V2 = { LTF: 25.1, GTRSD: 45.0, GTRSA: 45.4, ZTRS: 48.1, DrivoR: 48.3, LoopDrive: 48.6,                // Tab. 3 EPDMS
             RAP: 39.6, SimScale: 53.2, DrivoR65: 52.3, Loop65: 52.8, DrivoR134: 54.6, Loop134: 54.0 };
  var HG = { VAD: [31.4, 13.4], LTF: [38.9, 23.7], UniAD: [45.9, 32.7], DrivoR: [49.8, 35.7], LoopDrive: [51.3, 37.3] };  // Tab. 2 [RC, HD]

  // ================================================================ scenes
  var logx = function (lo, hi) { return { kind: "log", lo: lo, hi: hi }; };
  var linx = function (lo, hi) { return { kind: "lin", lo: lo, hi: hi }; };
  // label placement per scene: [dx, dy, anchor]
  var L = function (dx, dy, a) { return [dx, dy, a || "start"]; };
  var SCENES = [
    { tab: 0, follow: true,  // the zoom step below plays after this one even when autoplay is paused
      title: "NAVSIM-v1 · navtest", head: "Top PDMS among methods without extra data",
      sub: "Each bubble is a method from Tab. 1(a); bubble area = GFLOPs per sample.",
      x: logx(10, 10000), xl: "Parameters (log scale)", y: linx(82, 95.5), yl: "PDMS", yt: [84, 86, 88, 90, 92, 94],
      pts: Object.keys(V1).map(function (k) { return { id: k, x: M[k].p, y: V1[k] }; }),
      ref: { y: 94.8, t: "Human driver 94.8" }, band: [90, 95.5],
      lab: { LoopDrive: L(-12, -10, "end"), DrivoR: L(12, 16), DriveJEPA: L(10, -9), DriveSuprim: L(10, 14), UniAD: L(10, 4), LTF: L(-10, -9, "end") },
      call: { id: "LoopDrive", t: ["93.8 PDMS", "21M params · 292 GFLOPs"], at: [440, 236] } },
    { tab: 0, title: "NAVSIM-v1 · navtest", head: "…with the fewest parameters of any method above 90 PDMS",
      sub: "Zoomed to PDMS 90–95. Same bubbles; RAP-DINO† is trained on 10× more data.",
      x: logx(10, 10000), xl: "Parameters (log scale)", y: linx(90.4, 94.4), yl: "PDMS", yt: [91, 92, 93, 94],
      pts: Object.keys(V1).filter(function (k) { return V1[k] >= 90; }).map(function (k) { return { id: k, x: M[k].p, y: V1[k] }; }),
      lab: { DrivoR: L(12, 18), DriveJEPA: L(12, -12), DriveSuprim: L(12, 16), RAP: L(14, -10), LoopDrive: L(-14, -12, "end") },
      call: { id: "LoopDrive", t: ["21M parameters", "half of DrivoR (41M)"], at: [330, 168] } },
    { tab: 1, title: "NAVSIM-v2 · navhard two-stage", head: "Best EPDMS without extra data, at half DrivoR’s size",
      sub: "Tab. 3. Filled: no extra data. Hollow: trained with extra data (label says how much).",
      x: logx(10, 10000), xl: "Parameters (log scale)", y: linx(22, 57), yl: "EPDMS", yt: [25, 30, 35, 40, 45, 50, 55],
      pts: Object.keys(V2).map(function (k) { return { id: k, x: M[k].p, y: V2[k] }; }),
      lab: { LoopDrive: L(-14, 5, "end"), Loop65: L(-14, 5, "end"), Loop134: L(-14, 5, "end"), DrivoR: L(14, 12), DrivoR65: L(14, 5), DrivoR134: L(14, 5),
             ZTRS: L(14, 14), GTRSD: L(-12, 16, "end"), GTRSA: L(12, -10), SimScale: L(12, -8) },
      short: { Loop65: "+65k", Loop134: "+134k", DrivoR65: "+65k", DrivoR134: "+134k", LoopDrive: "LoopDrive", DrivoR: "DrivoR" },
      call: { id: "LoopDrive", t: ["LoopDrive: 48.6 EPDMS", "best without extra data"], at: [440, 268] } },
    { tab: 2, title: "HUGSIM · closed loop, zero-shot", head: "Highest route completion and HD-Score",
      sub: "Tab. 2, average over 345 scenarios. Bubble area = GFLOPs (VAD: not reported).",
      x: linx(28, 55), xl: "Route completion (%)", xt: [30, 35, 40, 45, 50, 55], y: linx(10, 40), yl: "HD-Score", yt: [10, 15, 20, 25, 30, 35, 40],
      pts: Object.keys(HG).map(function (k) { return { id: k, x: HG[k][0], y: HG[k][1] }; }),
      lab: { LoopDrive: L(-14, -12, "end"), DrivoR: L(14, 16), UniAD: L(14, 5), LTF: L(14, 5), VAD: L(14, 5) },
      call: { id: "LoopDrive", t: ["RC 51.3 · HD 37.3", "+1.5 / +1.6 over DrivoR"], at: [600, 290] } },
    { tab: 3, title: "LoopDrive vs. DrivoR", cost: true, head: "Half the parameters and less compute, driving on par",
      sub: "Left: Tab. 4 (fp32, batch size one, one accelerator); each grey track is DrivoR, the green hatch is what LoopDrive saves. Right: every training setting in Tab. 1(b) and Tab. 3." }
  ];
  var TABS = ["NAVSIM-v1", "NAVSIM-v2", "HUGSIM", "Size & compute"];
  var DWELL = [5200, 5200, 6400, 6000, 7500];  // ms per scene in autoplay

  // ================================================================ dom helpers
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, a, kids) {
    var n = document.createElement(tag);
    Object.keys(a || {}).forEach(function (k) { if (k === "text") n.textContent = a[k]; else if (k === "class") n.className = a[k]; else n.setAttribute(k, a[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function sv(tag, a, txt) { var n = document.createElementNS(NS, tag); Object.keys(a || {}).forEach(function (k) { n.setAttribute(k, a[k]); }); if (txt != null) n.textContent = txt; return n; }
  function fmtP(p) { return p == null ? "n/a" : p >= 1000 ? (p / 1000) + "B" : p + "M"; }
  var tip = el("div", { class: "sr-tip", role: "tooltip", hidden: "" });
  document.body.appendChild(tip);
  function showTip(e, html) {
    tip.innerHTML = html; tip.hidden = false;
    var r = tip.getBoundingClientRect(), x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { tip.hidden = true; }

  // ================================================================ stage
  var W = 900, H = 470, PAD = { l: 62, r: 26, t: 22, b: 52 };
  var head = el("div", { class: "sr-head" }, [el("div", { class: "sr-kicker" }), el("h3", { class: "sr-h" }), el("p", { class: "sr-sub" })]);
  var tabs = el("div", { class: "sr-tabs", role: "group", "aria-label": "Result" });
  var playBtn = el("button", { class: "btn sm sr-play", type: "button", "aria-label": "Pause animation", text: "Pause" });
  var bar = el("div", { class: "sr-progress" }, [el("span")]);
  var svg = sv("svg", { viewBox: "0 0 " + W + " " + H, class: "sr-chart", role: "img" });
  var gBack = sv("g"), gAxis = sv("g"), gPts = sv("g"), gCall = sv("g", { class: "sr-call" });
  svg.appendChild(gBack); svg.appendChild(gAxis); svg.appendChild(gPts); svg.appendChild(gCall);
  var cost = el("div", { class: "sr-costpane", hidden: "" });
  var legend = el("div", { class: "sr-legend" }, [
    el("span", { class: "k loop" }, ["LoopDrive"]), el("span", { class: "k drivor" }, ["DrivoR"]), el("span", { class: "k other" }, ["other methods"]),
    el("span", { class: "k hollow" }, ["extra training data"]), el("span", { class: "k size" }, ["bubble area = GFLOPs"])]);
  var stage = el("div", { class: "sr-stage" }, [svg, cost]);
  root.appendChild(el("div", { class: "sr-panel sr-story" }, [
    el("div", { class: "sr-top" }, [tabs, el("div", { class: "sr-ctl" }, [playBtn])]), bar, head, stage, legend]));

  TABS.forEach(function (t, i) {
    var b = el("button", { class: "sr-tab", type: "button", text: t, "aria-pressed": "false" });
    b.addEventListener("click", function () { stopAuto(); go(SCENES.findIndex(function (s) { return s.tab === i; })); });
    tabs.appendChild(b);
  });

  // one <g> per method, created once and moved between scenes
  var nodes = {};
  Object.keys(M).forEach(function (id) {
    var m = M[id];
    var g = sv("g", { class: "sr-pt " + (m.who || "other") + (m.extra ? " hollow" : ""), "data-id": id });
    var c = sv("circle", { r: 0, class: "sr-dot" });
    var t = sv("text", { class: "sr-lab" + (m.who ? " strong" : "") }, m.n);
    g.appendChild(sv("circle", { r: 16, class: "sr-hit" })); g.appendChild(c); g.appendChild(t);
    g.addEventListener("mousemove", function (e) {
      var s = SCENES[cur], pt = s.pts && s.pts.filter(function (q) { return q.id === id; })[0];
      if (!pt) return;
      var score = s.tab === 2 ? "RC " + pt.x.toFixed(1) + " · HD-Score " + pt.y.toFixed(1) : (s.yl + " " + pt.y.toFixed(1));
      showTip(e, "<b>" + m.n + "</b><br>" + fmtP(m.p) + " params · " + (m.g == null ? "n/a" : m.g) + " GFLOPs<br>" + score + (m.extra ? "<br>" + m.extra : ""));
    });
    g.addEventListener("mouseleave", hideTip);
    gPts.appendChild(g);
    nodes[id] = { g: g, c: c, t: t, on: false, x: 0, y: 0 };
  });
  // draw LoopDrive last so it sits on top
  gPts.appendChild(nodes.LoopDrive.g);

  function sx(s, v) { var a = s.x; var u = a.kind === "log" ? (Math.log10(v) - Math.log10(a.lo)) / (Math.log10(a.hi) - Math.log10(a.lo)) : (v - a.lo) / (a.hi - a.lo); return PAD.l + u * (W - PAD.l - PAD.r); }
  function sy(s, v) { return PAD.t + (s.y.hi - v) / (s.y.hi - s.y.lo) * (H - PAD.t - PAD.b); }
  function rad(m) { return m.g == null ? 6 : 3.5 + 27 * Math.sqrt(m.g / 8193); }

  function drawAxes(s) {
    var old = gAxis; gAxis = sv("g", { class: "sr-axis" });
    svg.insertBefore(gAxis, gPts);
    old.classList.add("out"); setTimeout(function () { old.remove(); }, 700);
    var oldB = gBack; gBack = sv("g", { class: "sr-axis" }); svg.insertBefore(gBack, gAxis);
    oldB.classList.add("out"); setTimeout(function () { oldB.remove(); }, 700);
    if (s.cost) return;
    if (s.band) gBack.appendChild(sv("rect", { x: PAD.l, y: sy(s, Math.min(s.band[1], s.y.hi)), width: W - PAD.l - PAD.r, height: sy(s, s.band[0]) - sy(s, Math.min(s.band[1], s.y.hi)), class: "sr-band" }));
    if (s.band) gBack.appendChild(sv("text", { x: W - PAD.r - 8, y: sy(s, s.band[0]) - 8, class: "sr-band-t", "text-anchor": "end" }, "above 90 PDMS"));
    var xt = s.xt || (s.x.kind === "log" ? [10, 100, 1000, 10000] : []);
    xt.forEach(function (v) {
      gAxis.appendChild(sv("line", { x1: sx(s, v), x2: sx(s, v), y1: PAD.t, y2: H - PAD.b, class: "sr-grid" }));
      gAxis.appendChild(sv("text", { x: sx(s, v), y: H - PAD.b + 20, class: "sr-tick", "text-anchor": "middle" }, s.x.kind === "log" ? fmtP(v) : v));
    });
    s.yt.forEach(function (v) {
      gAxis.appendChild(sv("line", { x1: PAD.l, x2: W - PAD.r, y1: sy(s, v), y2: sy(s, v), class: "sr-grid" }));
      gAxis.appendChild(sv("text", { x: PAD.l - 10, y: sy(s, v) + 4, class: "sr-tick", "text-anchor": "end" }, v));
    });
    gAxis.appendChild(sv("text", { x: (PAD.l + W - PAD.r) / 2, y: H - 8, class: "sr-axis-t", "text-anchor": "middle" }, s.xl));
    var my = (PAD.t + H - PAD.b) / 2;
    gAxis.appendChild(sv("text", { x: 16, y: my, class: "sr-axis-t", "text-anchor": "middle", transform: "rotate(-90 16 " + my + ")" }, s.yl));
    if (s.ref && s.ref.y <= s.y.hi) {
      gAxis.appendChild(sv("line", { x1: PAD.l, x2: W - PAD.r, y1: sy(s, s.ref.y), y2: sy(s, s.ref.y), class: "sr-ref" }));
      gAxis.appendChild(sv("text", { x: PAD.l + 8, y: sy(s, s.ref.y) - 6, class: "sr-ref-t" }, s.ref.t));
    }
  }

  function place(id, x, y, animate, delay) {
    var n = nodes[id], g = n.g;
    g.style.transitionDelay = animate ? (delay || 0) + "ms" : "0ms";
    if (!animate) g.style.transition = "none";
    g.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    if (!animate) { g.getBoundingClientRect(); g.style.transition = ""; }
    n.x = x; n.y = y;
  }

  var cur = -1, timer = 0, auto = !reduced, started = false;
  function go(i) {
    var s = SCENES[i], prev = cur >= 0 ? SCENES[cur] : null;
    cur = i;
    Array.prototype.forEach.call(tabs.children, function (b, k) { b.setAttribute("aria-pressed", String(k === s.tab)); });
    head.children[0].textContent = s.title; head.children[1].textContent = s.head; head.children[2].textContent = s.sub;
    head.classList.remove("in"); void head.offsetWidth; head.classList.add("in");
    svg.setAttribute("aria-label", s.title + ": " + s.head);
    drawAxes(s);
    gCall.classList.remove("on"); while (gCall.firstChild) gCall.removeChild(gCall.firstChild);
    stage.classList.toggle("is-cost", !!s.cost);
    legend.classList.toggle("muted", !!s.cost);
    if (s.cost) { Object.keys(nodes).forEach(function (id) { nodes[id].g.classList.remove("on"); nodes[id].on = false; }); showCost(); schedule(); return; }
    cost.hidden = true;
    var inScene = {};
    var order = s.pts.slice().sort(function (a, b) { return (a.id === "LoopDrive") - (b.id === "LoopDrive") || (a.id === "DrivoR") - (b.id === "DrivoR"); });
    order.forEach(function (pt, k) {
      var n = nodes[pt.id], m = M[pt.id];
      inScene[pt.id] = 1;
      var x = sx(s, pt.x), y = sy(s, pt.y);
      var lab = (s.lab && s.lab[pt.id]) || L(rad(m) + 6, 4);
      n.t.setAttribute("x", lab[0]); n.t.setAttribute("y", lab[1]); n.t.setAttribute("text-anchor", lab[2]);
      n.t.textContent = (s.short && s.short[pt.id]) || m.n + (pt.id === "RAP" && s.tab === 0 ? "†" : "");
      n.c.style.r = rad(m) + "px";
      if (!n.on) {  // enters: rise from the x-axis
        place(pt.id, x, H - PAD.b + 30, false);
        n.g.classList.add("on"); n.on = true;
        requestAnimationFrame(function () { place(pt.id, x, y, !reduced, reduced ? 0 : 120 + k * 90); });
      } else {
        place(pt.id, x, y, !reduced, reduced ? 0 : 60 + k * 35);  // already shown: fly to the new position
      }
    });
    Object.keys(nodes).forEach(function (id) { if (!inScene[id] && nodes[id].on) { nodes[id].g.classList.remove("on"); nodes[id].on = false; } });
    // LoopDrive pulse + callout once it has landed
    var lp = nodes.LoopDrive;
    lp.g.classList.remove("pulse");
    var land = reduced ? 0 : 900 + order.length * 90;
    setTimeout(function () {
      if (SCENES[cur] !== s) return;
      lp.g.classList.add("pulse");
      if (s.call) callout(s);
    }, land);
    schedule();
  }

  function callout(s) {
    // the box sits at a fixed empty spot of each chart (worked out from the point positions); a leader line joins it to LoopDrive
    var c = s.call, n = nodes[c.id];
    var w = 214, h = 46, bx = c.at[0], y = c.at[1];
    // attach to the nearest edge: top/bottom when the point is above/below the box, else the facing side
    var ax, ay;
    if (n.y < y || n.y > y + h) { ax = Math.max(bx + 16, Math.min(n.x, bx + w - 16)); ay = n.y < y ? y : y + h; }
    else { ax = n.x < bx ? bx : bx + w; ay = y + h / 2; }
    gCall.appendChild(sv("line", { x1: n.x, y1: n.y, x2: ax, y2: ay, class: "sr-call-line" }));
    gCall.appendChild(sv("rect", { x: bx, y: y, width: w, height: h, rx: 9, class: "sr-call-box" }));
    gCall.appendChild(sv("text", { x: bx + 12, y: y + 19, class: "sr-call-t1" }, c.t[0]));
    gCall.appendChild(sv("text", { x: bx + 12, y: y + 35, class: "sr-call-t2" }, c.t[1]));
    requestAnimationFrame(function () { gCall.classList.add("on"); });
  }

  // ---------------------------------------------------------------- last scene: cost vs DrivoR + every training setting
  // Each row: DrivoR's value is the full track (zero-based), LoopDrive's bar grows inside it, and the part LoopDrive
  // does not need is filled in as "saved". Saved amounts follow the paper (350.07 -> 292.4 GFLOPs); percentages are
  // whole numbers (user, 11-23): compute -16.5% is shown as -17%, as in the paper's NAVSIM-v2 text ("17% fewer GFLOPs").
  var COST = [
    { k: "Parameters", u: "M", d: 41, l: 21, saved: "−20M", delta: "−48%" },
    { k: "Compute", u: "GFLOPs per sample", d: 350, l: 292, saved: "−58 GFLOPs", delta: "−17%" },
    { k: "Peak memory", u: "MiB at inference", d: 480, l: 403, saved: "−77 MiB", delta: "−16%" }
  ];
  var SET = [
    { b: "NAVSIM-v1", t: "navtrain", d: 93.1, l: 93.0 }, { b: "NAVSIM-v1", t: "trainval", d: 93.7, l: 93.8 },
    { b: "NAVSIM-v1", t: "+65k SimScale", d: 94.0, l: 94.2 }, { b: "NAVSIM-v1", t: "+134k SimScale", d: 94.6, l: 94.4 },
    { b: "NAVSIM-v2", t: "no extra data", d: 48.3, l: 48.6 }, { b: "NAVSIM-v2", t: "+65k SimScale", d: 52.3, l: 52.8 },
    { b: "NAVSIM-v2", t: "+134k SimScale", d: 54.6, l: 54.0 }, { b: "HUGSIM", t: "HD-Score", d: 35.7, l: 37.3 }
  ];
  function sgn(x) { return (x > 0 ? "+" : x < 0 ? "−" : "±") + Math.abs(x).toFixed(1); }
  var costL = el("div", { class: "sr-cost" }), costR = el("div", { class: "sr-sets" });
  COST.forEach(function (c) {
    var frac = c.l / c.d * 100;
    var saved = el("span", { class: "sr-saved", style: "left:" + frac + "%;width:" + (100 - frac) + "%" }, [el("span", { text: c.saved })]);
    costL.appendChild(el("div", { class: "sr-cost-row" }, [
      el("div", { class: "sr-costtop" }, [
        el("span", { class: "sr-cost-k" }, [c.k, el("span", { class: "sr-unit", text: c.u })]),
        el("span", { class: "sr-delta", text: c.delta })]),
      el("div", { class: "sr-track" }, [
        el("span", { class: "sr-bar drivor", "data-w": "100" }),
        el("span", { class: "sr-bar loop", "data-w": String(frac) }),
        saved]),
      el("div", { class: "sr-cost-vals" }, [
        el("span", { class: "v loop", text: "LoopDrive " + c.l }), el("span", { class: "v drivor", text: "DrivoR " + c.d })])]));
  });
  costR.appendChild(el("div", { class: "sr-sets-h", text: "Score, LoopDrive minus DrivoR" }));
  SET.forEach(function (s) {
    var d = Math.round((s.l - s.d) * 10) / 10;
    costR.appendChild(el("div", { class: "sr-set" }, [
      el("div", { class: "sr-set-k" }, [s.b, el("span", { class: "sr-unit", text: s.t })]),
      el("div", { class: "sr-diff-axis" }, [el("span", { class: "sr-zero" }), el("span", { class: "sr-diff-bar " + (d >= 0 ? "pos" : "neg"), "data-w": String(Math.min(Math.abs(d), 2) / 2 * 50) })]),
      el("div", { class: "sr-diff-v", text: sgn(d) })]));
  });
  cost.appendChild(costL); cost.appendChild(costR);
  function showCost() {
    cost.hidden = false;
    Array.prototype.forEach.call(cost.querySelectorAll("[data-w]"), function (b) { b.style.transition = "none"; b.style.width = "0"; b.getBoundingClientRect(); b.style.transition = ""; });
    cost.classList.remove("on"); void cost.offsetWidth; cost.classList.add("on");
    // per row: DrivoR's track fills, then LoopDrive's bar grows, then the saved part lights up
    Array.prototype.forEach.call(costL.querySelectorAll(".sr-cost-row"), function (row, k) {
      var t0 = reduced ? 0 : 250 + k * 450, bars = row.querySelectorAll("[data-w]"), sv = row.querySelector(".sr-saved");
      sv.classList.remove("on");
      setTimeout(function () { bars[0].style.width = "100%"; }, t0);
      setTimeout(function () { bars[1].style.width = bars[1].getAttribute("data-w") + "%"; }, reduced ? 0 : t0 + 500);
      setTimeout(function () { sv.classList.add("on"); }, reduced ? 0 : t0 + 1300);
    });
    Array.prototype.forEach.call(costR.querySelectorAll("[data-w]"), function (b, k) { setTimeout(function () { b.style.width = b.getAttribute("data-w") + "%"; }, reduced ? 0 : 900 + k * 110); });
  }

  // ---------------------------------------------------------------- autoplay
  function schedule() {
    clearTimeout(timer);
    var fill = bar.firstChild;
    fill.style.transition = "none"; fill.style.width = "0"; fill.getBoundingClientRect();
    if (cur < 0) return;
    if (!auto) {
      if (SCENES[cur].follow) timer = setTimeout(function () { go(cur + 1); }, DWELL[cur]);
      return;
    }
    fill.style.transition = "width " + DWELL[cur] + "ms linear"; fill.style.width = "100%";
    timer = setTimeout(function () { go((cur + 1) % SCENES.length); }, DWELL[cur]);
  }
  function stopAuto() { auto = false; playBtn.textContent = "Play"; playBtn.setAttribute("aria-label", "Play animation"); schedule(); }
  playBtn.addEventListener("click", function () {
    if (auto) { stopAuto(); return; }
    auto = true; playBtn.textContent = "Pause"; playBtn.setAttribute("aria-label", "Pause animation");
    go((cur + 1) % SCENES.length);
  });
  if (reduced) stopAuto();
  function start() { if (started) return; started = true; if (cur < 0) go(0); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { threshold: 0.3 });
    io.observe(document.getElementById("results-h"));
  } else start();
})();
