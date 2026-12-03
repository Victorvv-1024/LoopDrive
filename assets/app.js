(function () {
  "use strict";
  var CFG = window.LOOPDRIVE_CONFIG || {};
  var CASES = window.LOOPDRIVE_CASES || [];
  var BENCH = window.LOOPDRIVE_BENCHMARKS || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  };
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ---------- theme ----------
  var saved = store("ld-theme");
  if (saved === "light" || saved === "dark") document.documentElement.setAttribute("data-theme", saved);
  $("#themeBtn").addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme");
    if (!cur) cur = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store("ld-theme", next);
  });

  // ---------- release config ----------
  (function () {
    var L = CFG.links || {};
    var names = { paper: "Paper", pdf: "PDF", code: "Code", weights: "Weights", video: "Download video" };
    var icons = {
      code: '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>'
    };
    var row = $("#releaseLinks");
    Object.keys(names).forEach(function (k) {
      if (!L[k]) return;
      var a = el("a", { class: "btn sm", href: L[k], rel: "noopener", text: names[k] });
      if (icons[k]) a.insertAdjacentHTML("afterbegin", icons[k]);
      row.appendChild(a);
    });
    if (!row.children.length) row.remove();
    // Authors: assets/authors.js (public edition only); config.js stays as a fallback.
    var AU = window.LOOPDRIVE_AUTHORS || { authors: CFG.authors, affiliations: CFG.affiliations };
    var people = AU.authors || [], insts = (AU.affiliations || []).map(function (a) { return typeof a === "string" ? { name: a } : a; });
    if (people.length) {
      var ap = $("#authors"), multi = insts.length > 1;
      ap.textContent = "";
      people.forEach(function (a, i) {
        var span = el("span", { class: "author" });
        span.appendChild(a.url ? el("a", { href: a.url, rel: "noopener", text: a.name }) : document.createTextNode(a.name));
        var idx = [].concat(a.affiliations || a.affiliation || []);
        var nums = multi ? idx : [], marks = a.marks || [];
        if (nums.length || marks.length) {
          var sup = el("sup", { text: nums.join(",") });
          marks.forEach(function (m, j) {
            if (nums.length || j) sup.appendChild(document.createTextNode(","));
            sup.appendChild(el("span", { class: "mark", text: m }));
          });
          span.appendChild(sup);
        }
        ap.appendChild(span);
        if (i < people.length - 1) ap.appendChild(document.createTextNode(", "));
      });
      if (insts.length) {
        var fp = $("#affils");
        insts.forEach(function (inst, i) {
          var s = el("span", { class: "affil" });
          if (multi) s.appendChild(el("sup", { text: String(i + 1) }));
          s.appendChild(document.createTextNode(inst.name));
          fp.appendChild(s);
        });
        fp.hidden = false;
      }
      var notes = AU.notes || [], contacts = AU.contacts || [];
      if (notes.length || contacts.length) {
        var np = el("p", { class: "author-notes" });
        notes.forEach(function (n) {
          var s = el("span", { class: "note" });
          s.appendChild(el("sup", { text: n.mark }));
          s.appendChild(document.createTextNode(n.text));
          np.appendChild(s);
        });
        if (contacts.length) {
          var c = el("span", { class: "note contact" });
          c.appendChild(document.createTextNode("Contact: "));
          contacts.forEach(function (p, i) {
            if (i) c.appendChild(document.createTextNode(", "));
            c.appendChild(document.createTextNode(p.name + " ("));
            c.appendChild(el("a", { href: "mailto:" + p.email, text: p.email }));
            c.appendChild(document.createTextNode(")"));
          });
          np.appendChild(c);
        }
        var anchor = $("#affils") || ap;
        anchor.parentNode.insertBefore(np, anchor.nextSibling);
      }
      var logos = $("#affilLogos");
      if (logos && insts.some(function (x) { return x.logo; })) {
        var order = (AU.logoOrder || insts.map(function (_, i) { return i + 1; })).map(function (k) { return insts[k - 1]; });
        order.forEach(function (inst) {
          if (!inst || !inst.logo) return;
          var li = el("li");
          var img = el("img", { src: inst.logo, alt: inst.name, title: inst.name, decoding: "async", class: inst.emblem ? "emblem" : "" });
          if (inst.scale) img.style.setProperty("--s", inst.scale);
          li.appendChild(img);
          logos.appendChild(li);
        });
        $("#affilStrip").hidden = false;
      }
    }
    if (CFG.bibtex) { $("#bibtex").textContent = CFG.bibtex; $("#citeBlock").hidden = false; }
  })();

  // ---------- soundtrack (only when configured) ----------
  var soundtrack = null, demoVideo = null;
  if (CFG.soundtrack && CFG.soundtrack.src) {
    soundtrack = el("audio", { src: CFG.soundtrack.src, preload: "none" });
    var sbtn = el("button", { class: "btn sm soundtrack", type: "button", "aria-pressed": "false", text: "Play soundtrack" });
    sbtn.addEventListener("click", function () { if (soundtrack.paused) soundtrack.play(); else soundtrack.pause(); });
    soundtrack.addEventListener("play", function () { sbtn.setAttribute("aria-pressed", "true"); sbtn.textContent = "Pause soundtrack"; if (demoVideo && !demoVideo.paused) demoVideo.pause(); });
    soundtrack.addEventListener("pause", function () { sbtn.setAttribute("aria-pressed", "false"); sbtn.textContent = "Play soundtrack"; });
    $("#soundtrackSlot").appendChild(sbtn); $("#soundtrackSlot").appendChild(soundtrack);
  }

  // ---------- demo video ----------
  var DEMO_SRC = "media/loopdrive_demo.mp4", DEMO_VTT = "media/loopdrive_demo.en.vtt";
  var ccOn = true;
  function ensureDemo() {
    if (demoVideo) return demoVideo;
    var stage = $("#demoStage");
    demoVideo = el("video", { controls: "", preload: "metadata", playsinline: "", poster: "media/posters/hero_poster.jpg", "aria-label": "LoopDrive demo video" });
    demoVideo.appendChild(el("source", { src: DEMO_SRC, type: "video/mp4" }));
    demoVideo.appendChild(el("track", { kind: "captions", srclang: "en", label: "English", src: DEMO_VTT, default: "" }));
    stage.innerHTML = "";
    stage.appendChild(demoVideo);
    demoVideo.addEventListener("play", function () { if (soundtrack && !soundtrack.paused) soundtrack.pause(); });
    demoVideo.textTracks && demoVideo.textTracks.addEventListener && demoVideo.textTracks.addEventListener("addtrack", applyCC);
    setTimeout(applyCC, 0);
    return demoVideo;
  }
  function applyCC() {
    if (!demoVideo || !demoVideo.textTracks || !demoVideo.textTracks[0]) return;
    demoVideo.textTracks[0].mode = ccOn ? "showing" : "hidden";
  }
  function playDemoAt(t) {
    var v = ensureDemo();
    var go = function () { v.currentTime = t; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if (v.readyState >= 1) go(); else v.addEventListener("loadedmetadata", go, { once: true });
    v.focus();
  }
  if ($("#demoPlay")) $("#demoPlay").addEventListener("click", function () { playDemoAt(0); });  // absent in the supplementary edition
  if ($("#watchBtn")) $("#watchBtn").addEventListener("click", function (e) {
    e.preventDefault();
    $("#demo").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    $("#demoPlay") ? $("#demoPlay").focus({ preventScroll: true }) : null;
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-jump]"), function (b) {
    b.addEventListener("click", function () { playDemoAt(parseFloat(b.getAttribute("data-jump"))); });
  });
  if ($("#ccBtn")) $("#ccBtn").addEventListener("click", function () {
    ccOn = !ccOn; this.setAttribute("aria-pressed", String(ccOn)); applyCC();
  });
  // ---------- examples: tabs and cards ----------
  var tabs = $("#tabs"), panels = $("#tabpanels"), tabBtns = [], lastCard = null;
  var GROUPS = { demo: "From the video", selected: "More examples", mixed: "Both fail, LoopDrive does better", single: "LoopDrive only" };
  BENCH.forEach(function (b, idx) {
    var cs = CASES.filter(function (c) { return c.benchmark === b.id; });
    var btn = el("button", { class: "tab", role: "tab", type: "button", id: "tab-" + b.id, "aria-controls": "panel-" + b.id, "aria-selected": "false", tabindex: "-1" },
      [b.label, el("span", { class: "count", text: "(" + cs.length + ")" })]);
    tabs.appendChild(btn); tabBtns.push(btn);
    var panel = el("div", { class: "tabpanel", role: "tabpanel", id: "panel-" + b.id, "aria-labelledby": "tab-" + b.id, hidden: "" });
    panel.appendChild(el("p", { class: "blurb small muted", text: b.split }));
    if (b.emptyNote) panel.appendChild(el("div", { class: "note-box", text: b.emptyNote }));
    ["demo", "selected", "mixed", "single"].forEach(function (g) {
      var gc = cs.filter(function (c) { return c.group === g; });
      if (!gc.length) return;
      if (GROUPS[g] && !(g === "selected" && !cs.some(function (x) { return x.group === "demo"; }))) panel.appendChild(el("h3", { class: "group-title", text: GROUPS[g] }));
      var grid = el("div", { class: "grid-cards" + (gc.some(function (x) { return x.wide; }) ? " wide" : "") });
      gc.forEach(function (c) {
        var card = el("button", { class: "case-card" + (c.wide ? " wide" : ""), type: "button", "data-case": c.id, "aria-label": c.title + ". " + c.lookFor },
          [el("img", { src: c.poster, alt: "", loading: "lazy", width: c.wide ? "960" : "720", height: c.wide ? "291" : "405" }),
           el("div", { class: "body" }, [el("h4", { text: c.title }), el("div", { class: "meta", text: c.dataset + " · " + c.difficulty }), el("p", { text: c.short || "" })])]);
        card.addEventListener("click", function () { openCase(c, card); });
        grid.appendChild(card);
      });
      panel.appendChild(grid);
    });
    panels.appendChild(panel);
    btn.addEventListener("click", function () { selectTab(idx, false); });
    btn.addEventListener("keydown", function (e) {
      var n = tabBtns.length, j = null;
      if (e.key === "ArrowRight") j = (idx + 1) % n; else if (e.key === "ArrowLeft") j = (idx - 1 + n) % n; else if (e.key === "Home") j = 0; else if (e.key === "End") j = n - 1;
      if (j !== null) { e.preventDefault(); selectTab(j, true); }
    });
  });
  function selectTab(idx, focus) {
    tabBtns.forEach(function (b, k) {
      var on = k === idx;
      b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1;
      $("#" + b.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tabBtns[idx].focus();
  }
  selectTab(Math.max(0, BENCH.findIndex(function (b) { return b.id === "hugsim"; })), false);

  // ---------- comparison player ----------
  var P = { c: null, seg: null, video: null, canvases: [], raf: 0, lastEvent: -1 };
  var FRAME = 1 / 30;
  var player = $("#player");
  function fmt(x) { return (Math.max(0, x)).toFixed(2) + " s"; }

  function openCase(c, card, inPlayer) {
    // switching from inside the player: the card grid above changes height (other benchmark tab), so pin the player on screen
    var keepTop = inPlayer && !player.hidden ? player.getBoundingClientRect().top : null;
    if (lastCard) lastCard.removeAttribute("aria-current");
    lastCard = card || document.querySelector('[data-case="' + c.id + '"]');
    if (lastCard) lastCard.setAttribute("aria-current", "true");
    P.c = c;
    player.hidden = false;
    $("#playerTitle").textContent = c.title;
    $("#playerMeta").textContent = "HUGSIM" === benchLabel(c.benchmark) ? c.dataset + " · " + c.difficulty + " · " + c.scenario : benchLabel(c.benchmark) + " · " + c.dataset + " · " + c.scenario;
    $("#playerLook").textContent = c.lookFor ? "Look for: " + c.lookFor : "";
    markWatched(c.id); plBench = c.benchmark;
    renderPlaylist(); markCards(c);

    var mr = $("#modeRow"); mr.innerHTML = "";
    if (c.full) {
      ["clip", "full"].forEach(function (m) {
        var b = el("button", { class: "btn sm", type: "button", "aria-pressed": m === "clip" ? "true" : "false", text: m === "clip" ? "6 s clip" : "Full rollout" });
        b.addEventListener("click", function () { Array.prototype.forEach.call(mr.children, function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); loadSeg(m); });
        mr.appendChild(b);
      });
    }
    renderOutcome(c);
    
    $("#pNote").textContent = [c.caveat, c.note].filter(Boolean).join(" ");
    loadSeg("clip");
    try { history.replaceState(null, "", "#case=" + c.id); } catch (e) {}
    // switching from inside the player keeps the page where it is; only the first open scrolls down to the player
    if (!inPlayer) player.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    if (keepTop !== null) {
      var pin = function () { var d = player.getBoundingClientRect().top - keepTop; if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: "instant" }); };  // html has scroll-behavior: smooth
      pin(); requestAnimationFrame(pin); setTimeout(pin, 250);
    }
    player.focus({ preventScroll: true });
  }
  // ---------- playlist: every example, by benchmark, next to the player ----------
  // The reader switches benchmark and scene here without scrolling back to the cards; the playing item and
  // everything already watched are marked, here and on the cards.
  var GORDER = ["demo", "selected", "mixed", "single"];  // same order as the card grid
  function inBench(id) {
    return GORDER.reduce(function (acc, g) {
      return acc.concat(CASES.filter(function (x) { return x.benchmark === id && x.group === g; }));
    }, []);
  }
  var ORDER = BENCH.reduce(function (acc, b) { return acc.concat(inBench(b.id)); }, []);  // prev/next run across benchmarks
  var watched = {};
  try { watched = JSON.parse(localStorage.getItem("loopdrive.watched") || "{}") || {}; } catch (e) { watched = {}; }
  function markWatched(id) {
    watched[id] = 1;
    try { localStorage.setItem("loopdrive.watched", JSON.stringify(watched)); } catch (e) {}
  }
  var plBench = null;  // benchmark shown in the playlist (can differ from the playing one while browsing)
  function renderPlaylist() {
    var c = P.c, bar = $("#plBench"), list = $("#plList");
    bar.innerHTML = "";
    BENCH.forEach(function (b) {
      var n = inBench(b.id).length;
      if (!n) return;
      var playingHere = c && c.benchmark === b.id;
      var btn = el("button", { class: "pl-tab", type: "button", "aria-pressed": String(b.id === plBench) },
        [b.label, el("span", { class: "count", text: " " + n }), playingHere ? el("span", { class: "pl-dot", "aria-label": "playing", title: "Playing" }) : null].filter(Boolean));
      btn.addEventListener("click", function () { plBench = b.id; renderPlaylist(); });
      bar.appendChild(btn);
    });
    list.innerHTML = "";
    var items = inBench(plBench), curEl = null, lastGroup = null;
    items.forEach(function (x, k) {
      if (x.group !== lastGroup && GROUPS[x.group] && items.some(function (y) { return y.group !== x.group; })) {
        list.appendChild(el("li", { class: "pl-group", "aria-hidden": "true", text: GROUPS[x.group] }));
      }
      lastGroup = x.group;
      var now = c && x.id === c.id;
      var state = now ? el("span", { class: "pl-state now", text: "▶ Now playing" })
                      : (watched[x.id] ? el("span", { class: "pl-state seen", text: "✓ Watched" }) : null);
      var b = el("button", { class: "pl-item", type: "button", "aria-current": now ? "true" : "false",
                             "aria-label": (k + 1) + ". " + x.title + (now ? " (now playing)" : watched[x.id] ? " (watched)" : "") },
        [el("span", { class: "pl-num", text: String(k + 1) }),
         el("img", { src: x.poster, alt: "", loading: "lazy" }),
         el("span", { class: "pl-text" }, [el("span", { class: "pl-name", text: x.title }), el("span", { class: "pl-short", text: x.short || "" }), state].filter(Boolean))]);
      b.addEventListener("click", function () { openCase(x, null, true); });
      var li = el("li", null, [b]);
      list.appendChild(li);
      if (now) curEl = li;
    });
    var i = c ? ORDER.findIndex(function (x) { return x.id === c.id; }) : -1;
    $("#clipPrev").disabled = i <= 0; $("#clipNext").disabled = i < 0 || i >= ORDER.length - 1;
    if (curEl) requestAnimationFrame(function () {  // keep the playing item in view inside the list (not the page)
      var lr = list.getBoundingClientRect(), cr = curEl.getBoundingClientRect();
      if (cr.top < lr.top || cr.bottom > lr.bottom) list.scrollTop += (cr.top - lr.top) - (lr.height - cr.height) / 2;
    });
  }
  function markCards(c) {
    Array.prototype.forEach.call(document.querySelectorAll(".case-card"), function (card) {
      var id = card.getAttribute("data-case");
      card.classList.toggle("is-playing", id === c.id);
      card.classList.toggle("is-watched", !!watched[id] && id !== c.id);
    });
    var bi = BENCH.findIndex(function (b) { return b.id === c.benchmark; });
    if (bi >= 0) selectTab(bi, false);  // the cards below follow the playlist
  }
  function stepCase(d) {
    if (!P.c) return;
    var i = ORDER.findIndex(function (x) { return x.id === P.c.id; }) + d;
    if (i >= 0 && i < ORDER.length) openCase(ORDER[i], null, true);
  }
  $("#clipPrev").addEventListener("click", function () { stepCase(-1); });
  $("#clipNext").addEventListener("click", function () { stepCase(1); });
  function benchLabel(id) { var b = BENCH.find(function (x) { return x.id === id; }); return b ? b.label : id; }

  function renderOutcome(c) {
    var box = $("#pOutcome"); box.innerHTML = "";
    if (!c.outcome) return;
    var t = el("table", { class: "outcome" });
    if (c.outcome.cols) {
      t.appendChild(el("caption", { text: c.outcome.caption || "" }));
      t.appendChild(el("thead", null, [el("tr", null, c.outcome.cols.map(function (h) { return el("th", { text: h }); }))]));
      var body = el("tbody");
      [["DrivoR", "drivor", ""], ["LoopDrive", "loopdrive", "ours"]].forEach(function (r) {
        body.appendChild(el("tr", { class: r[2] }, [el("td", { text: r[0] })].concat(c.outcome.rows[r[1]].map(function (v) { return el("td", { text: v }); }))));
      });
      t.appendChild(body); box.appendChild(t); return;
    }
    t.appendChild(el("caption", { text: "Full rollout result (whole scenario, not just this clip)" }));
    t.appendChild(el("thead", null, [el("tr", null, [el("th", { text: "Planner" }), el("th", { text: "Route completion" }), el("th", { text: "HD-Score" }), el("th", { text: "Contact" })])]));
    var tb = el("tbody");
    [["DrivoR", c.outcome.drivor, ""], ["LoopDrive", c.outcome.loopdrive, "ours"]].forEach(function (r) {
      tb.appendChild(el("tr", { class: r[2] }, [el("td", { text: r[0] }), el("td", { text: r[1].rc.toFixed(1) + "%" }), el("td", { text: r[1].hd.toFixed(1) }), el("td", { text: r[1].contact })]));
    });
    t.appendChild(tb); box.appendChild(t);
  }

  function loadSeg(mode) {
    var c = P.c;
    var base = mode === "full" ? c.full : c.clip;
    P.seg = { src: base.src, start: base.start, end: base.end, simStart: base.simStart, rate: base.rate, crop: base.crop || c.crop, events: (mode === "full" ? c.full.events : c.events) || [] };
    if (P.video) { P.video.pause(); P.video.removeAttribute("src"); P.video.load(); }
    cancelAnimationFrame(P.raf);
    // The first screen shows the real <video>, cropped with CSS, so the browser keeps decoding and painting it;
    // the other screen is a canvas copied from that same video every animation frame (one decoder -> exact sync).
    var v = el("video", { muted: "", playsinline: "", preload: "auto", "aria-hidden": "true", tabindex: "-1", disablepictureinpicture: "" });
    v.muted = true;
    v.src = P.seg.src;
    P.video = v; P.lastEvent = -1;
    v.playbackRate = parseFloat($("#pRate").value);

    var screens = $("#screens"); screens.innerHTML = ""; P.canvases = [];
    var sides = c.layout === "single" ? ["loopdrive"] : ["drivor", "loopdrive"];
    screens.className = "screens" + (sides.length === 1 ? " single" : "");
    sides.forEach(function (side, i) {
      var r = P.seg.crop[side];
      var label = (side === "drivor" ? "DrivoR" : "LoopDrive") + " view";
      var inner;
      if (i === 0) {
        inner = el("div", { class: "vcrop", role: "img", "aria-label": label });
        inner.style.aspectRatio = r[2] + " / " + r[3];
        inner.appendChild(v);
        v.addEventListener("loadedmetadata", function () {
          if (isFinite(v.duration) && P.seg.end > v.duration - P.seg.start + P.seg.start) {
            P.seg.end = v.duration; $("#pScrub").max = (P.seg.end - P.seg.start).toFixed(2);
          }
          var W = v.videoWidth, H = v.videoHeight;
          v.style.width = (W / r[2] * 100) + "%";
          v.style.left = (-r[0] / r[2] * 100) + "%";
          v.style.top = (-r[1] / r[3] * 100) + "%";
        });
        P.canvases.push({ side: side, video: true, wrapper: null });
      } else {
        inner = el("canvas", { width: String(r[2]), height: String(r[3]), role: "img", "aria-label": label });
        P.canvases.push({ side: side, c: inner, ctx: inner.getContext("2d"), r: r });
      }
      var wrapper = el("div", { class: "screen" }, [inner, el("div", { class: "loading", text: "Loading video…" })]);
      P.canvases[P.canvases.length - 1].wrapper = wrapper;
      screens.appendChild(wrapper);
    });

    var dur = P.seg.end - P.seg.start;
    var scrub = $("#pScrub"); scrub.max = dur.toFixed(2); scrub.value = 0;
    var marks = $("#pMarks"); marks.innerHTML = "";
    var evl = $("#pEvents"); evl.innerHTML = "";
    P.seg.events.forEach(function (e, k) {
      var pct = (e.t / dur) * 100;
      var m = el("button", { class: "mark " + e.side, type: "button", title: e.label, "aria-label": "Jump to " + e.t.toFixed(2) + " s: " + e.label });
      m.style.left = pct + "%";
      m.addEventListener("click", function () { seekRel(e.t); });
      marks.appendChild(m);
      evl.appendChild(el("li", null, [el("button", { type: "button", class: e.side, "data-k": String(k), onclick: function () { seekRel(e.t); } }, [el("span", { class: "t", text: e.t.toFixed(2) + " s" }), el("span", { text: e.label })])]));
    });

    v.addEventListener("loadeddata", function () {
      P.canvases.forEach(function (x) { var l = x.wrapper.querySelector(".loading"); if (l) l.remove(); });
      v.currentTime = P.seg.start;
    }, { once: true });
    v.addEventListener("seeked", draw);
    v.addEventListener("timeupdate", function () { draw(); if (!v.paused && v.currentTime >= P.seg.end - 0.05) { v.pause(); } });
    v.addEventListener("play", function () { setPlayBtn(true); if (demoVideo && !demoVideo.paused) demoVideo.pause(); if (soundtrack && !soundtrack.paused) soundtrack.pause(); tick(); });
    v.addEventListener("pause", function () { setPlayBtn(false); draw(); });
    v.addEventListener("ended", function () { setPlayBtn(false); draw(); });
    v.addEventListener("error", function () { P.canvases.forEach(function (x) { var l = x.wrapper.querySelector(".loading"); if (l) l.textContent = "Video failed to load."; }); });
    setPlayBtn(false);
    updateTime(0);
    if (!reducedMotion) v.addEventListener("canplay", function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); }, { once: true });
  }

  function draw() {
    var v = P.video; if (!v || v.readyState < 2) return;
    P.canvases.forEach(function (x) { if (x.ctx) x.ctx.drawImage(v, x.r[0], x.r[1], x.r[2], x.r[3], 0, 0, x.r[2], x.r[3]); });
    var rel = v.currentTime - P.seg.start;
    updateTime(rel);
  }
  function tick() {
    var v = P.video; if (!v) return;
    if (v.currentTime >= P.seg.end - 0.005) { v.pause(); v.currentTime = P.seg.end - 0.001; draw(); return; }
    draw();
    var rel = v.currentTime - P.seg.start;
    P.seg.events.forEach(function (e, k) {
      if (k > P.lastEvent && rel >= e.t) { P.lastEvent = k; $("#pLive").textContent = e.label; }
    });
    if (!v.paused) P.raf = requestAnimationFrame(tick);
  }
  function updateTime(rel) {
    rel = Math.max(0, Math.min(rel, P.seg.end - P.seg.start));
    var s = "video " + fmt(rel);
    if (P.seg.simStart != null) s += " · sim " + fmt(P.seg.simStart + rel * P.seg.rate);
    $("#pTime").textContent = s;
    if (document.activeElement !== $("#pScrub")) $("#pScrub").value = rel.toFixed(2);
    Array.prototype.forEach.call($("#pEvents").querySelectorAll("button"), function (b) {
      var e = P.seg.events[+b.getAttribute("data-k")];
      b.classList.toggle("hit", e && Math.abs(rel - e.t) < 0.2);
    });
  }
  function seekRel(rel) {
    var v = P.video; if (!v) return;
    rel = Math.max(0, Math.min(rel, P.seg.end - P.seg.start - 0.001));
    P.lastEvent = -1;
    P.seg.events.forEach(function (e, k) { if (e.t <= rel) P.lastEvent = k; });
    v.currentTime = P.seg.start + rel;
    updateTime(rel);
  }
  function setPlayBtn(playing) { var b = $("#pPlay"); b.textContent = playing ? "Pause" : "Play"; b.setAttribute("aria-label", playing ? "Pause" : "Play"); }
  function togglePlay() {
    var v = P.video; if (!v) return;
    if (v.paused) {
      if (v.currentTime >= P.seg.end - 0.05) seekRel(0);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    } else v.pause();
  }
  function stepFrame(dir, big) { var v = P.video; if (!v) return; v.pause(); seekRel(v.currentTime - P.seg.start + dir * (big ? 1 : FRAME)); }

  $("#pPlay").addEventListener("click", togglePlay);
  $("#pBack").addEventListener("click", function () { stepFrame(-1); });
  $("#pFwd").addEventListener("click", function () { stepFrame(1); });
  $("#pRate").addEventListener("change", function () { if (P.video) P.video.playbackRate = parseFloat(this.value); });
  $("#pScrub").addEventListener("input", function () { if (P.video) { P.video.pause(); seekRel(parseFloat(this.value)); } });
  $("#playerClose").addEventListener("click", closePlayer);
  function closePlayer() {
    if (P.video) P.video.pause();
    player.hidden = true;
    try { history.replaceState(null, "", "#examples"); } catch (e) {}
    if (lastCard) { lastCard.removeAttribute("aria-current"); lastCard.focus(); }
  }
  player.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "Escape") { e.preventDefault(); closePlayer(); return; }
    if (tag === "select" || (tag === "input" && e.key !== " ")) return;
    if (e.key === " " && tag !== "button") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepFrame(-1, e.shiftKey); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepFrame(1, e.shiftKey); }
  });

  // deep link: #case=<id>
  var m = location.hash.match(/^#case=([\w-]+)/);
  if (m) {
    var c = CASES.find(function (x) { return x.id === m[1]; });
    if (c) {
      selectTab(BENCH.findIndex(function (b) { return b.id === c.benchmark; }), false);
      openCase(c, null);
    }
  }
})();
