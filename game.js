/* =====================================================================
   PIONEER MATCH — GAME LOGIC
   All content lives in data.js (CONFIG, PIONEERS).
   ===================================================================== */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const STORE_KEY = "pioneerMatch.v1";
  const RECENT_MEMORY = 20; // how many pioneers from the latest rounds to hold back
  const GROUPS = Object.keys(CONFIG.groups);
  const byId = Object.fromEntries(PIONEERS.map((p) => [p.id, p]));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------ storage */
  const store = (() => {
    let data = { met: [], best: {}, mode: null, seen: {}, recent: [] };
    try { Object.assign(data, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); } catch (e) { /* ignore */ }
    data.met = data.met.filter((id) => byId[id]);
    if (!data.seen || typeof data.seen !== "object") data.seen = {};
    data.recent = (Array.isArray(data.recent) ? data.recent : []).filter((id) => byId[id]);
    const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } };
    return {
      get met() { return data.met; },
      isMet: (id) => data.met.includes(id),
      meet(id) { if (!data.met.includes(id)) { data.met.push(id); save(); } },
      best: (mode) => data.best[mode] || null,
      setBest(mode, val) { data.best[mode] = val; save(); },
      seenCount: (id) => data.seen[id] || 0,
      wasRecent: (id) => data.recent.includes(id),
      // Remember who was on the board, so the next rounds can favour other pioneers.
      recordRound(ids) {
        ids.forEach((id) => { data.seen[id] = (data.seen[id] || 0) + 1; });
        data.recent = ids.concat(data.recent.filter((id) => !ids.includes(id))).slice(0, RECENT_MEMORY);
        save();
      },
      get mode() { return data.mode; },
      set mode(m) { data.mode = m; save(); },
    };
  })();

  /* ------------------------------------------------------------ helpers */
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtTime = (ms) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const initials = (name) => { const w = name.split(/\s+/).filter(Boolean); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };
  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion.matches ? 0 : ms));

  function photoEl(p, cls) {
    const box = document.createElement("div");
    if (cls) box.className = cls;
    const fallback = () => {
      box.innerHTML = "";
      const s = document.createElement("span");
      s.className = "initials";
      s.textContent = initials(p.name);
      box.appendChild(s);
    };
    if (p.photo) {
      const img = document.createElement("img");
      img.src = p.photo;
      img.alt = `Photo of ${p.name}`;
      img.loading = "lazy";
      img.decoding = "async";
      img.onerror = fallback;
      box.appendChild(img);
    } else fallback();
    return box;
  }

  /* ------------------------------------------------------------ screens */
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${id}`));
    const first = $(`#screen-${id}`).querySelector("button, a");
    if (first && id !== "game") first.focus({ preventScroll: true });
  }

  // fill static text from CONFIG
  document.querySelectorAll("[data-text]").forEach((el) => { el.textContent = CONFIG[el.dataset.text]; });
  document.querySelectorAll("[data-href]").forEach((el) => { el.href = CONFIG[el.dataset.href]; });
  document.title = CONFIG.title;

  /* ------------------------------------------------------------ modes */
  let mode = CONFIG.modes.find((m) => m.id === store.mode) || CONFIG.modes.find((m) => m.default) || CONFIG.modes[0];

  function renderModes() {
    const list = $("#mode-list");
    list.innerHTML = "";
    list.setAttribute("role", "radiogroup");
    CONFIG.modes.forEach((m) => {
      const b = document.createElement("button");
      b.className = "mode";
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(m.id === mode.id));
      b.innerHTML = `<b>${m.size}</b><small>${m.label}<br>${m.pairs} pairs</small>`;
      b.addEventListener("click", () => {
        mode = m;
        store.mode = m.id;
        renderModes();
        list.querySelector('[aria-checked="true"]').focus();
      });
      list.appendChild(b);
    });
  }

  function updateGalleryCount() {
    $("#gallery-count").textContent = store.met.length ? `${store.met.length}/${PIONEERS.length}` : "";
  }

  /* ------------------------------------------------------------ round setup */
  // How likely a pioneer is to be dealt: not met yet > seen rarely > seen often,
  // and anyone from the last couple of rounds is held back (but never ruled out).
  function weightFor(p) {
    let w = 1 / (1 + store.seenCount(p.id));
    if (!store.isMet(p.id)) w *= 4;
    if (store.wasRecent(p.id)) w *= 0.1;
    return w;
  }

  // Weighted random pick of k items without repeats.
  function weightedSample(pool, k) {
    const items = pool.map((p) => ({ p, w: weightFor(p) }));
    const out = [];
    while (out.length < k && items.length) {
      const total = items.reduce((sum, it) => sum + it.w, 0);
      let r = Math.random() * total;
      let i = 0;
      while (i < items.length - 1 && (r -= items[i].w) > 0) i++;
      out.push(items.splice(i, 1)[0].p);
    }
    return out;
  }

  // Spread pairs across all three groups as evenly as possible, then pick within each group by weight.
  function choosePioneers(n) {
    const pools = Object.fromEntries(GROUPS.map((g) => [g, PIONEERS.filter((p) => p.group === g)]));
    const counts = Object.fromEntries(GROUPS.map((g) => [g, 0]));
    const order = shuffle(GROUPS);
    for (let left = n, i = 0, guard = 0; left > 0 && guard < n * GROUPS.length * 2; i++, guard++) {
      const g = order[i % order.length];
      if (counts[g] < pools[g].length) { counts[g]++; left--; }
    }
    const chosen = GROUPS.flatMap((g) => weightedSample(pools[g], counts[g]));
    store.recordRound(chosen.map((p) => p.id));
    return shuffle(chosen);
  }

  const state = {
    cards: [], open: [], matched: 0, moves: 0,
    elapsed: 0, startedAt: 0, running: false, tick: null,
    busy: false, pendingMiss: null, over: false,
  };

  /* ------------------------------------------------------------ timer */
  function timerStart() {
    if (state.running || state.over) return;
    state.running = true;
    state.startedAt = performance.now();
    state.tick = setInterval(renderTimer, 250);
  }
  function timerPause() {
    if (!state.running) return;
    state.elapsed += performance.now() - state.startedAt;
    state.running = false;
    clearInterval(state.tick);
    renderTimer();
  }
  const timeNow = () => state.elapsed + (state.running ? performance.now() - state.startedAt : 0);
  function renderTimer() { $("#timer").textContent = fmtTime(timeNow()); }

  /* ------------------------------------------------------------ board */
  function newRound() {
    timerPause();
    Object.assign(state, {
      cards: [], open: [], matched: 0, moves: 0, elapsed: 0, running: false,
      busy: false, pendingMiss: null, over: false,
    });
    const pioneers = choosePioneers(mode.pairs);
    const deck = shuffle(pioneers.flatMap((p) => [
      { pid: p.id, kind: "name", text: p.name, group: p.group },
      { pid: p.id, kind: "clue", text: p.clue, group: p.group },
    ]));

    const board = $("#board");
    board.innerHTML = "";
    deck.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "card";
      b.dataset.kind = c.kind;
      b.dataset.group = c.group;
      b.innerHTML = `
        <span class="card-inner">
          <span class="face face-back" aria-hidden="true"><span class="mark">?</span></span>
          <span class="face face-front" aria-hidden="true">
            <span class="kind">${c.kind === "name" ? "Pioneer" : "Clue"}</span>
            <span class="txt"></span>
          </span>
        </span>`;
      b.querySelector(".txt").textContent = c.text;
      c.el = b;
      c.index = i;
      c.state = "down";
      setLabel(c);
      b.addEventListener("click", () => flip(c));
      board.appendChild(b);
    });
    state.cards = deck;
    renderHud();
    renderTimer();
    say(CONFIG.messages.start);
    show("game");
    layout();
  }

  function setLabel(c) {
    const n = `Card ${c.index + 1}`;
    const what = c.kind === "name" ? `pioneer: ${c.text}` : `clue: ${c.text}`;
    const label = c.state === "down" ? `${n}, face down`
      : c.state === "matched" ? `${n}, matched, ${what}` : `${n}, ${what}`;
    c.el.setAttribute("aria-label", label);
    c.el.setAttribute("aria-disabled", String(c.state === "matched"));
  }

  function renderHud() {
    $("#moves").textContent = state.moves;
    $("#pairs").textContent = `${state.matched}/${mode.pairs}`;
  }

  function say(text) { $("#message").textContent = text; }

  // Size cards so the whole board fits the space without scrolling.
  function layout() {
    const wrap = $("#board-wrap");
    const board = $("#board");
    if (!wrap.offsetParent) return;
    const cs = getComputedStyle(wrap);
    const W = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const H = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let cols = mode.cols, rows = mode.rows;
    if (W > H * 1.15) [cols, rows] = [Math.max(cols, rows), Math.min(cols, rows)];
    else [cols, rows] = [Math.min(cols, rows), Math.max(cols, rows)];
    const gap = Math.max(5, Math.min(12, Math.min(W, H) * 0.018));
    let cw = (W - gap * (cols - 1)) / cols;
    let ch = (H - gap * (rows - 1)) / rows;
    ch = Math.min(ch, cw * 1.45);       // not too tall
    cw = Math.min(cw, ch * 1.3, 190);   // not too wide
    ch = Math.min(ch, cw * 1.45);
    board.style.setProperty("--cols", cols);
    board.style.setProperty("--rows", rows);
    board.style.setProperty("--cw", `${Math.floor(cw)}px`);
    board.style.setProperty("--ch", `${Math.floor(ch)}px`);
    board.style.setProperty("--gap", `${gap}px`);
    const font = Math.max(9, Math.min(17, Math.min(cw * 0.135, ch * 0.11)));
    board.style.setProperty("--card-font", `${font.toFixed(1)}px`);
    fitText();
  }

  // Shrink any card text that would overflow (long words, long clues) instead of breaking words.
  function fitText() {
    document.querySelectorAll("#board .txt").forEach((t) => {
      const face = t.parentElement;
      const maxH = face.clientHeight * 0.92 - t.previousElementSibling.offsetHeight;
      t.style.fontSize = "";
      const start = parseFloat(getComputedStyle(t).fontSize);
      let px = start;
      while (px > start * 0.6 && (t.scrollWidth > t.clientWidth + 1 || t.offsetHeight > maxH)) {
        px *= 0.94;
        t.style.fontSize = `${px.toFixed(1)}px`;
      }
    });
  }
  window.addEventListener("resize", layout);

  /* ------------------------------------------------------------ play */
  function settleMiss() {
    if (!state.pendingMiss) return;
    clearTimeout(state.pendingMiss.timer);
    state.pendingMiss.cards.forEach((c) => {
      c.state = "down";
      c.el.classList.remove("flipped", "wrong");
      setLabel(c);
    });
    state.pendingMiss = null;
  }

  async function flip(c) {
    if (state.busy || state.over || c.state !== "down") return;
    if (state.pendingMiss) settleMiss(); // tapping on: hide the missed pair right away
    timerStart();

    c.state = "up";
    c.el.classList.add("flipped");
    setLabel(c);
    state.open.push(c);
    if (state.open.length < 2) return;

    const [a, b] = state.open;
    state.open = [];
    state.moves++;
    renderHud();

    if (a.pid === b.pid) {
      state.busy = true;
      [a, b].forEach((x) => { x.state = "matched"; x.el.classList.add("matched"); x.el.classList.remove("flipped"); setLabel(x); });
      state.matched++;
      renderHud();
      say(pick(CONFIG.messages.match));
      store.meet(a.pid);
      await wait(550);
      if (state.over) return;
      openBio(byId[a.pid], { fromGame: true });
    } else {
      [a, b].forEach((x) => x.el.classList.add("wrong"));
      say(pick(CONFIG.messages.mismatch));
      state.pendingMiss = { cards: [a, b], timer: setTimeout(settleMiss, reducedMotion.matches ? 1200 : 1100) };
    }
  }

  /* ------------------------------------------------------------ bio popup */
  const dlg = $("#bio");
  let bioFromGame = false;

  function openBio(p, { fromGame = false } = {}) {
    bioFromGame = fromGame;
    if (fromGame) timerPause();
    dlg.className = `bio ${p.group}`;
    const ph = $("#bio-photo");
    ph.replaceWith(Object.assign(photoEl(p, "bio-photo"), { id: "bio-photo" }));
    const tag = $("#bio-tag");
    tag.className = `tag ${p.group}`;
    tag.textContent = CONFIG.groups[p.group].label;
    $("#bio-name").textContent = p.name;
    $("#bio-role").textContent = [p.role, p.years].filter(Boolean).join(" · ");
    $("#bio-contribution").textContent = p.contribution;
    $("#bio-text").textContent = p.bio;
    $("#bio-fact").textContent = p.fact;
    $("#bio-credit").textContent = p.photo && p.credit ? `Photo: ${p.credit}` : "";
    $("#btn-continue").textContent = fromGame ? "Continue" : "Close";
    dlg.querySelector(".bio-body").scrollTop = 0;
    dlg.showModal();
    $("#btn-continue").focus();
  }

  function closeBio() {
    if (dlg.open) dlg.close();
  }

  dlg.addEventListener("close", () => {
    if (!bioFromGame) return;
    bioFromGame = false;
    state.busy = false;
    if (state.matched === mode.pairs) endRound();
    else { timerStart(); say("Keep going! Find the next pair."); }
  });
  $("#btn-continue").addEventListener("click", closeBio);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) closeBio(); }); // tap outside

  /* ------------------------------------------------------------ end */
  function endRound() {
    timerPause();
    state.over = true;
    const time = state.elapsed;
    const moves = state.moves;
    const n = mode.pairs;
    const stars = moves <= n * CONFIG.stars.three ? 3 : moves <= n * CONFIG.stars.two ? 2 : 1;

    const prev = store.best(mode.id);
    const isBest = !prev || moves < prev.moves || (moves === prev.moves && time < prev.time);
    if (isBest) store.setBest(mode.id, { moves, time, stars });
    const best = store.best(mode.id);

    const starsEl = $("#stars");
    starsEl.innerHTML = [1, 2, 3].map((i) => `<span class="${i <= stars ? "on" : "off"}">★</span>`).join("");
    starsEl.setAttribute("aria-label", `${stars} out of 3 stars`);
    $("#end-message").textContent = CONFIG.messages.end[stars];
    $("#end-moves").textContent = moves;
    $("#end-time").textContent = fmtTime(time);
    $("#end-best").textContent = `${best.moves} moves`;
    const nb = $("#new-best");
    nb.hidden = !(isBest && prev);
    nb.textContent = CONFIG.messages.newBest;
    $("#end-title").textContent = `${mode.size} board complete!`;
    updateGalleryCount();
    show("end");
  }

  /* ------------------------------------------------------------ gallery */
  let galleryFilter = "all";
  let galleryReturn = "start";

  function renderFilters() {
    const wrap = $("#filters");
    wrap.innerHTML = "";
    [["all", "All"], ...GROUPS.map((g) => [g, CONFIG.groups[g].label])].forEach(([g, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.group = g;
      b.textContent = label;
      b.setAttribute("aria-pressed", String(g === galleryFilter));
      b.addEventListener("click", () => { galleryFilter = g; renderFilters(); renderGallery(); });
      wrap.appendChild(b);
    });
  }

  function renderGallery() {
    const grid = $("#gallery-grid");
    grid.innerHTML = "";
    const list = PIONEERS.filter((p) => galleryFilter === "all" || p.group === galleryFilter);
    list.sort((a, b) => store.isMet(b.id) - store.isMet(a.id));
    list.forEach((p) => {
      const met = store.isMet(p.id);
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = `g-item${met ? "" : " locked"}`;
      b.dataset.group = p.group;
      if (met) {
        b.appendChild(photoEl(p, "g-photo"));
        b.setAttribute("aria-label", `${p.name}, ${CONFIG.groups[p.group].label}. Open bio`);
        b.addEventListener("click", () => openBio(p));
      } else {
        const ph = document.createElement("div");
        ph.className = "g-photo";
        b.appendChild(ph);
        b.setAttribute("aria-label", `Not met yet. ${CONFIG.messages.galleryEmpty}`);
        b.setAttribute("aria-disabled", "true");
      }
      const name = document.createElement("span");
      name.className = "g-name";
      name.textContent = met ? p.name : "Not met yet";
      b.appendChild(name);
      li.appendChild(b);
      grid.appendChild(li);
    });
    const metHere = list.filter((p) => store.isMet(p.id)).length;
    if (!metHere) {
      const li = document.createElement("li");
      li.className = "gallery-empty";
      li.textContent = CONFIG.messages.galleryEmpty;
      grid.prepend(li);
    }
    $("#gallery-progress").textContent = `${store.met.length}/${PIONEERS.length} met`;
  }

  function openGallery(from) {
    galleryReturn = from;
    renderFilters();
    renderGallery();
    show("gallery");
  }

  /* ------------------------------------------------------------ wiring */
  $("#btn-play").addEventListener("click", newRound);
  $("#btn-again").addEventListener("click", newRound);
  $("#btn-gallery").addEventListener("click", () => openGallery("start"));
  $("#btn-end-gallery").addEventListener("click", () => openGallery("end"));
  $("#btn-gallery-back").addEventListener("click", () => { updateGalleryCount(); show(galleryReturn); });
  $("#btn-end-menu").addEventListener("click", () => { renderModes(); show("start"); });
  $("#btn-quit").addEventListener("click", () => {
    timerPause();
    settleMiss();
    state.over = true;
    updateGalleryCount();
    show("start");
  });

  document.addEventListener("visibilitychange", () => {
    if (!$("#screen-game").classList.contains("active") || state.over) return;
    if (document.hidden) timerPause();
    else if (!dlg.open && state.moves + state.open.length > 0) timerStart();
  });

  renderModes();
  updateGalleryCount();
})();
