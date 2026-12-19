(function () {
  "use strict";

  const MAX_HP = 10;
  const MAX_ACTIVE_TILES = 6;
  const MAX_WAVE_SPAWN = 3;
  const CLEAR_PAUSE_MS = 2050;

  let allWords = [];
  let categories = [];
  let selectedCats = new Set();
  let scriptFilter = "all"; // all | hiragana | katakana
  let inputMode = "romaji"; // romaji | kana
  let showKanji = true;

  // Game state (Falling Tiles)
  let playing = false;
  let score = 0;
  let hp = MAX_HP;
  let activeTiles = [];
  let history = [];
  let nextTileId = 1;
  let rafId = null;
  let lastFrameTime = 0;
  let nextSpawnTimer = 0;
  let gameStartTime = 0;
  let statsFilter = "all";

  // Flashcard state
  let flashOrder = "random";
  let flashShowDetail = true;
  let flashPool = [];
  let flashIndex = 0;

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function isMobileViewport() {
    return window.innerWidth <= 640;
  }

  // Sesuaikan tinggi view bermain saat keyboard virtual HP muncul
  function updateMobileViewportHeight() {
    const playView = $("view-vocab-play");
    if (!playView || !playView.classList.contains("active")) return;

    const vv = window.visualViewport;
    if (vv) {
      const topOffset = 14; // padding atas container mobile
      const availableHeight = Math.max(260, Math.floor(vv.height - topOffset));
      playView.style.height = `${availableHeight}px`;
    } else {
      playView.style.height = "";
    }
  }

  function showView(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    $(viewId).classList.add("active");
    if (viewId === "view-vocab-play") {
      updateMobileViewportHeight();
    } else {
      const playView = $("view-vocab-play");
      if (playView) playView.style.height = "";
    }
  }

  function speakJa(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }

  function normalizeText(str) {
    return (str || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function katakanaToHiragana(str) {
    return (str || "").replace(/[\u30a1-\u30f6]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0x60)
    );
  }

  const ROMAJI_MAP = {
    kya:"きゃ", kyu:"きゅ", kyo:"きょ",
    sha:"しゃ", shu:"しゅ", sho:"しょ", sya:"しゃ", syu:"しゅ", syo:"しょ",
    cha:"ちゃ", chu:"ちゅ", cho:"ちょ", tya:"ちゃ", tyu:"ちゅ", tyo:"ちょ",
    nya:"にゃ", nyu:"にゅ", nyo:"にょ",
    hya:"ひゃ", hyu:"ひゅ", hyo:"ひょ",
    mya:"みゃ", myu:"みゅ", myo:"みょ",
    rya:"りゃ", ryu:"りゅ", ryo:"りょ",
    gya:"ぎゃ", gyu:"ぎゅ", gyo:"ぎょ",
    ja:"じゃ", ju:"じゅ", jo:"じょ", jya:"じゃ", jyu:"じゅ", jyo:"じょ",
    bya:"びゃ", byu:"びゅ", byo:"びょ",
    pya:"ぴゃ", pyu:"ぴゅ", pyo:"ぴょ",
    shi:"し", chi:"ち", tsu:"つ", fu:"ふ",
    ka:"か", ki:"き", ku:"く", ke:"け", ko:"こ",
    sa:"さ", si:"し", su:"す", se:"せ", so:"そ",
    ta:"た", ti:"ち", tu:"つ", te:"て", to:"と",
    na:"な", ni:"に", nu:"ぬ", ne:"ね", no:"の",
    ha:"は", hi:"ひ", hu:"ふ", he:"へ", ho:"ほ",
    ma:"ま", mi:"み", mu:"む", me:"め", mo:"も",
    ya:"や", yu:"ゆ", yo:"よ",
    ra:"ら", ri:"り", ru:"る", re:"れ", ro:"ろ",
    wa:"わ", wo:"を",
    ga:"が", gi:"ぎ", gu:"ぐ", ge:"げ", go:"ご",
    za:"ざ", zi:"じ", ji:"じ", zu:"ず", ze:"ぜ", zo:"ぞ",
    da:"だ", di:"ぢ", du:"づ", de:"で", do:"ど",
    ba:"ば", bi:"び", bu:"ぶ", be:"べ", bo:"ぼ",
    pa:"ぱ", pi:"ぴ", pu:"ぷ", pe:"ぺ", po:"ぽ",
    a:"あ", i:"い", u:"う", e:"え", o:"お",
    nn:"ん", "n'":"ん", "-": "ー",
  };

  function romajiToHiragana(raw) {
    const s = (raw || "").toLowerCase();
    let out = "";
    let i = 0;

    while (i < s.length) {
      const ch = s[i];
      const next = s[i + 1] || "";

      if (ch === next && /[bcdfghjklmpqrstvwxyz]/.test(ch) && ch !== "n") {
        out += "っ";
        i += 1;
        continue;
      }

      const s3 = s.slice(i, i + 3);
      if (ROMAJI_MAP[s3]) {
        out += ROMAJI_MAP[s3];
        i += 3;
        continue;
      }

      const s2 = s.slice(i, i + 2);
      if (ROMAJI_MAP[s2]) {
        out += ROMAJI_MAP[s2];
        i += 2;
        continue;
      }

      if (ch === "n" && next && !/[aeiouyn']/.test(next)) {
        out += "ん";
        i += 1;
        continue;
      }

      if (ROMAJI_MAP[ch]) {
        out += ROMAJI_MAP[ch];
        i += 1;
        continue;
      }

      out += ch;
      i += 1;
    }

    return out;
  }

  function parseTSV(tsvText) {
    const cleaned = tsvText.replace(/^\uFEFF/, "").replace(/\r/g, "");
    const lines = cleaned.split("\n").filter((l) => l.trim() !== "");
    if (lines.length === 0) return [];

    const parsed = [];

    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split("\t");
      if (cols.length < 7) continue;
      const [kategori, jenis, kana, kanji, romaji, id, en] = cols.map((c) => c.trim());
      if (kategori.toLowerCase() === "kategori" || kana.toLowerCase() === "kana") continue;
      if (!kategori || !kana || !romaji) continue;
      parsed.push({
        kategori: kategori.toLowerCase(),
        jenis: (jenis || "hiragana").toLowerCase(),
        kana,
        kanji: kanji === "-" ? "" : kanji,
        romaji: romaji.toLowerCase(),
        id: id || "-",
        en: en || "-",
      });
    }
    return parsed;
  }

  function getFilteredWords() {
    return allWords.filter((w) => {
      if (scriptFilter !== "all" && w.jenis !== scriptFilter) return false;
      return selectedCats.has(w.kategori);
    });
  }

  function updateSetupSummary() {
    const filtered = getFilteredWords();
    $("vocab-selected-cats-count").textContent = selectedCats.size;
    $("vocab-filtered-count").textContent = filtered.length;
    const canStart = filtered.length > 0;
    $("btn-vocab-start-falling").disabled = !canStart;
    $("btn-vocab-start-flash").disabled = !canStart;
  }

  function renderCategoryGrid() {
    const grid = $("vocab-cat-grid");
    grid.innerHTML = "";

    categories.forEach((cat) => {
      const count = allWords.filter(
        (w) => w.kategori === cat && (scriptFilter === "all" || w.jenis === scriptFilter)
      ).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vocab-cat-card" + (selectedCats.has(cat) ? " selected" : "");
      btn.innerHTML = `
        <div class="vocab-cat-name">${cat}</div>
        <div class="vocab-cat-meta">${count} kata</div>
      `;
      btn.addEventListener("click", () => {
        if (selectedCats.has(cat)) {
          selectedCats.delete(cat);
        } else {
          selectedCats.add(cat);
        }
        renderCategoryGrid();
        updateSetupSummary();
      });
      grid.appendChild(btn);
    });
  }

  function setupMobileInputAttributes() {
    const input = $("vocab-input");
    if (!input) return;
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("autocapitalize", "none");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("enterkeyhint", "send");
  }

  function syncInputModeUI() {
    document.querySelectorAll(".vocab-input-toggle .seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.vocabInput === inputMode);
    });
    const input = $("vocab-input");
    if (input) {
      input.placeholder = inputMode === "romaji" ? "Ketik romaji..." : "Ketik kana...";
    }
  }

  // Kecepatan otomatis mengikuti tinggi arena (jarak jalur) agar durasi jatuh selalu adil
  function getDifficultyParams(currentScore, arenaH) {
    const travelTime = Math.max(5.0, 18.0 - currentScore * 0.08); // detik dari atas ke bawah
    const speed = arenaH / travelTime;
    const spawnInterval = Math.max(1.35, 3.6 - currentScore * 0.014) * (isMobileViewport() ? 1.1 : 1);

    let maxWave = 1;
    if (currentScore >= 25 && currentScore < 65) {
      maxWave = Math.random() < 0.45 ? 2 : 1;
    } else if (currentScore >= 65) {
      const r = Math.random();
      if (r < 0.25) maxWave = isMobileViewport() ? 2 : 3;
      else if (r < 0.65) maxWave = 2;
      else maxWave = 1;
    }
    return { speed, spawnInterval, maxWave: Math.min(MAX_WAVE_SPAWN, maxWave) };
  }

  function pickRandomWord(pool) {
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function createTileElement(word) {
    const el = document.createElement("div");
    el.className = "vocab-tile";
    const kanjiHtml =
      showKanji && word.kanji ? `<div class="vocab-tile-kanji">${word.kanji}</div>` : "";
    el.innerHTML = `${kanjiHtml}<div class="vocab-tile-kana">${word.kana}</div>`;
    return el;
  }

  function updateHud() {
    $("vocab-score").textContent = score;
    $("vocab-hp").textContent = hp;
    const aliveCount = activeTiles.filter((t) => t.status === "falling").length;
    $("vocab-active-count").textContent = aliveCount;
  }

  function spawnWave(pool, maxWave) {
    const arena = $("vocab-arena");
    const layer = $("vocab-tiles-layer");
    const arenaW = arena.clientWidth || 320;

    const currentFalling = activeTiles.filter((t) => t.status === "falling").length;
    const availableSlots = MAX_ACTIVE_TILES - currentFalling;
    if (availableSlots <= 0) return;

    const count = Math.min(maxWave, availableSlots);
    const usedXs = [];

    for (let i = 0; i < count; i++) {
      const word = pickRandomWord(pool);
      const el = createTileElement(word);
      layer.appendChild(el);

      const tileW = el.offsetWidth || (isMobileViewport() ? 104 : 128);
      const tileH = el.offsetHeight || 58;
      const pad = isMobileViewport() ? 8 : 12;
      const maxX = Math.max(pad, arenaW - tileW - pad);

      let x = pad + Math.random() * (maxX - pad);
      for (let attempt = 0; attempt < 8; attempt++) {
        const candidate = pad + Math.random() * (maxX - pad);
        if (usedXs.every((ux) => Math.abs(ux - candidate) > tileW * 0.72)) {
          x = candidate;
          break;
        }
      }
      usedXs.push(x);

      const y = -tileH - i * (tileH + 14) - Math.random() * 20;
      const tile = {
        id: nextTileId++,
        word,
        el,
        x,
        y,
        w: tileW,
        h: tileH,
        speedFactor: 0.92 + Math.random() * 0.16,
        status: "falling",
        spawnedAt: performance.now(),
      };
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      activeTiles.push(tile);
    }
    updateHud();
  }

  function fireLaser(tile) {
    const svg = $("vocab-laser-layer");
    const arena = $("vocab-arena");
    const startX = arena.clientWidth / 2;
    const startY = arena.clientHeight - 4;
    const endX = tile.x + tile.w / 2;
    const endY = tile.y + tile.h / 2;

    const ns = "http://www.w3.org/2000/svg";
    const glow = document.createElementNS(ns, "line");
    glow.setAttribute("x1", startX);
    glow.setAttribute("y1", startY);
    glow.setAttribute("x2", endX);
    glow.setAttribute("y2", endY);
    glow.setAttribute("class", "vocab-laser-beam");

    const core = document.createElementNS(ns, "line");
    core.setAttribute("x1", startX);
    core.setAttribute("y1", startY);
    core.setAttribute("x2", endX);
    core.setAttribute("y2", endY);
    core.setAttribute("class", "vocab-laser-core");

    svg.appendChild(glow);
    svg.appendChild(core);
    setTimeout(() => {
      glow.remove();
      core.remove();
    }, 300);
  }

  function clearTile(tile, userAnswer) {
    tile.status = "cleared";
    score += 1;
    const elapsedSec = (performance.now() - tile.spawnedAt) / 1000;

    history.push({
      kana: tile.word.kana,
      kanji: tile.word.kanji,
      romaji: tile.word.romaji,
      id: tile.word.id,
      en: tile.word.en,
      userAnswer,
      correct: true,
      time: elapsedSec,
    });

    fireLaser(tile);
    tile.el.classList.remove("targeted");
    tile.el.classList.add("cleared");
    tile.el.innerHTML = `
      <div class="vocab-tile-meaning-id">${tile.word.id}</div>
      <div class="vocab-tile-meaning-en">${tile.word.en}</div>
    `;

    updateHud();

    setTimeout(() => {
      tile.el.classList.add("fading");
      setTimeout(() => {
        tile.el.remove();
        activeTiles = activeTiles.filter((t) => t.id !== tile.id);
      }, 360);
    }, CLEAR_PAUSE_MS);
  }

  function missTile(tile) {
    tile.status = "missed";
    hp = Math.max(0, hp - 1);
    const elapsedSec = (performance.now() - tile.spawnedAt) / 1000;

    history.push({
      kana: tile.word.kana,
      kanji: tile.word.kanji,
      romaji: tile.word.romaji,
      id: tile.word.id,
      en: tile.word.en,
      userAnswer: "(terlewat)",
      correct: false,
      time: elapsedSec,
    });

    tile.el.classList.add("missed");
    setTimeout(() => {
      tile.el.remove();
      activeTiles = activeTiles.filter((t) => t.id !== tile.id);
    }, 260);

    updateHud();
    if (hp <= 0) {
      finishGame();
    }
  }

  function normalizeKanaInput(raw) {
    return katakanaToHiragana(normalizeText(romajiToHiragana(raw)));
  }

  function updateTargetHighlights(typed) {
    const clean =
      inputMode === "kana"
        ? normalizeKanaInput(typed)
        : normalizeText(typed);

    activeTiles.forEach((tile) => {
      if (tile.status !== "falling") return;
      const target =
        inputMode === "romaji"
          ? normalizeText(tile.word.romaji)
          : katakanaToHiragana(normalizeText(tile.word.kana));
      const isMatch = clean.length > 0 && target.startsWith(clean);
      tile.el.classList.toggle("targeted", isMatch);
    });
  }

  function checkAutoAnswer(rawValue) {
    if (!playing) return;
    const clean =
      inputMode === "kana"
        ? normalizeKanaInput(rawValue)
        : normalizeText(rawValue);

    if (!clean) {
      updateTargetHighlights("");
      return;
    }

    const matches = activeTiles
      .filter((t) => {
        if (t.status !== "falling") return false;
        const target =
          inputMode === "romaji"
            ? normalizeText(t.word.romaji)
            : katakanaToHiragana(normalizeText(t.word.kana));
        return target === clean;
      })
      .sort((a, b) => b.y - a.y);

    if (matches.length > 0) {
      clearTile(matches[0], rawValue.trim());
      $("vocab-input").value = "";
      updateTargetHighlights("");
    } else {
      updateTargetHighlights(clean);
    }
  }

  function gameLoop(now) {
    if (!playing) return;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    const pool = getFilteredWords();
    const arenaH = $("vocab-arena").clientHeight || 360;
    const { speed, spawnInterval, maxWave } = getDifficultyParams(score, arenaH);

    nextSpawnTimer -= dt;
    if (nextSpawnTimer <= 0) {
      spawnWave(pool, maxWave);
      nextSpawnTimer = spawnInterval;
    }

    for (let i = activeTiles.length - 1; i >= 0; i--) {
      const tile = activeTiles[i];
      if (tile.status !== "falling") continue;
      tile.y += speed * tile.speedFactor * dt;
      tile.el.style.transform = `translate3d(${tile.x}px, ${tile.y}px, 0)`;

      if (tile.y + tile.h >= arenaH - 2) {
        missTile(tile);
      }
    }

    if (playing) {
      rafId = requestAnimationFrame(gameLoop);
    }
  }

  function startGame() {
    const pool = getFilteredWords();
    if (pool.length === 0) return;

    playing = true;
    score = 0;
    hp = MAX_HP;
    activeTiles = [];
    history = [];
    nextTileId = 1;
    nextSpawnTimer = 0.2;
    gameStartTime = performance.now();
    lastFrameTime = gameStartTime;

    $("vocab-tiles-layer").innerHTML = "";
    $("vocab-laser-layer").innerHTML = "";
    $("vocab-input").value = "";
    updateHud();
    syncInputModeUI();

    showView("view-vocab-play");
    setTimeout(() => {
      $("vocab-input").focus();
      updateMobileViewportHeight();
    }, 80);
    rafId = requestAnimationFrame(gameLoop);
  }

  function finishGame() {
    if (!playing) return;
    playing = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    $("vocab-input").blur();
    renderStats();
    showView("view-stats");
  }

  function renderStats() {
    $("stats-title").textContent = "Statistik Vocab — Falling Tiles";
    const total = history.length;
    const correct = history.filter((h) => h.correct).length;
    const wrong = total - correct;
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
    const avg = total > 0 ? history.reduce((s, h) => s + h.time, 0) / total : 0;

    $("stat-total").textContent = total;
    $("stat-correct").textContent = correct;
    $("stat-wrong").textContent = wrong;
    $("stat-accuracy").textContent = `${acc}%`;
    $("stat-avg-time").textContent = `${avg.toFixed(1)}d`;

    let grade = "-";
    let label = "Belum Ada Nilai";
    let motivation = "Jawab minimal 1 soal untuk melihat nilai dan evaluasi.";
    if (total > 0) {
      if (acc >= 95) { grade = "S"; label = "Luar Biasa!"; motivation = "Refleks dan kosakatamu sangat tajam."; }
      else if (acc >= 85) { grade = "A"; label = "Sangat Bagus"; motivation = "Sedikit lagi sempurna, pertahankan tempo!"; }
      else if (acc >= 70) { grade = "B"; label = "Bagus"; motivation = "Fondasi sudah kuat, ulangi kata yang terlewat."; }
      else if (acc >= 50) { grade = "C"; label = "Cukup"; motivation = "Coba mode Flashcard sebentar lalu main lagi."; }
      else { grade = "D"; label = "Perlu Latihan"; motivation = "Mulai dari 1–2 tema dulu agar lebih fokus."; }
    }
    $("stat-grade").textContent = grade;
    $("stat-grade-label").textContent = label;
    $("stat-motivation").textContent = motivation;

    renderHistoryList();
  }

  function renderHistoryList() {
    const list = $("history-list");
    list.innerHTML = "";
    const filtered = history.filter((h) => {
      if (statsFilter === "correct") return h.correct;
      if (statsFilter === "wrong") return !h.correct;
      return true;
    });

    if (filtered.length === 0) {
      list.innerHTML = `<div class="history-item"><span class="history-sub">Belum ada data pada filter ini.</span></div>`;
      return;
    }

    filtered.forEach((h) => {
      const div = document.createElement("div");
      div.className = `history-item ${h.correct ? "correct" : "wrong"}`;
      const kanjiPart = h.kanji ? `${h.kanji} · ` : "";
      div.innerHTML = `
        <div>
          <div class="history-main">${kanjiPart}${h.kana} (${h.romaji})</div>
          <div class="history-sub">${h.id} • ${h.en}</div>
        </div>
        <div class="history-sub">${h.correct ? "Benar" : "Terlewat"} · ${h.time.toFixed(1)}d</div>
      `;
      list.appendChild(div);
    });
  }

  // Flashcard logic
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildFlashPool() {
    const base = getFilteredWords();
    flashPool = flashOrder === "random" ? shuffle(base) : base.slice();
    flashIndex = 0;
  }

  function renderFlashcard() {
    if (flashPool.length === 0) return;
    const word = flashPool[flashIndex];
    $("vf-cat").textContent = word.kategori;
    $("vf-kanji").textContent = showKanji && word.kanji ? word.kanji : "";
    $("vf-kana").textContent = word.kana;
    $("vf-romaji").textContent = word.romaji;
    $("vf-id").textContent = word.id;
    $("vf-en").textContent = word.en;
    $("vf-detail").classList.toggle("hidden", !flashShowDetail);
    $("btn-vf-meaning").textContent = `Arti & Romaji: ${flashShowDetail ? "ON" : "OFF"} (1)`;
    $("vf-counter").textContent = `${flashIndex + 1} / ${flashPool.length}`;
  }

  function nextFlashcard() {
    if (flashPool.length === 0) return;
    flashIndex += 1;
    if (flashIndex >= flashPool.length) {
      if (flashOrder === "random") flashPool = shuffle(flashPool);
      flashIndex = 0;
    }
    renderFlashcard();
  }

  function startFlashcard() {
    buildFlashPool();
    if (flashPool.length === 0) return;
    renderFlashcard();
    showView("view-vocab-flashcard");
  }

  // Event bindings
  function bindEvents() {
    setupMobileInputAttributes();

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", updateMobileViewportHeight);
      window.visualViewport.addEventListener("scroll", updateMobileViewportHeight);
    }
    window.addEventListener("resize", updateMobileViewportHeight);

    $("vocab-script-toggle").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      scriptFilter = btn.dataset.script;
      $("vocab-script-toggle").querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCategoryGrid();
      updateSetupSummary();
    });

    document.querySelectorAll(".vocab-input-toggle").forEach((group) => {
      group.addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        inputMode = btn.dataset.vocabInput;
        syncInputModeUI();
        if (playing) $("vocab-input").focus();
      });
    });

    $("vocab-kanji-toggle").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      showKanji = btn.dataset.kanji === "on";
      $("vocab-kanji-toggle").querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });

    $("btn-vocab-cat-all").addEventListener("click", () => {
      categories.forEach((c) => selectedCats.add(c));
      renderCategoryGrid();
      updateSetupSummary();
    });

    $("btn-vocab-cat-clear").addEventListener("click", () => {
      selectedCats.clear();
      renderCategoryGrid();
      updateSetupSummary();
    });

    $("btn-vocab-start-falling").addEventListener("click", startGame);
    $("btn-vocab-start-flash").addEventListener("click", startFlashcard);
    $("btn-vocab-finish").addEventListener("click", finishGame);

    const vocabInput = $("vocab-input");
    let isComposing = false;

    vocabInput.addEventListener("compositionstart", () => {
      isComposing = true;
    });

    vocabInput.addEventListener("compositionend", (e) => {
      isComposing = false;
      if (inputMode === "kana") {
        const converted = romajiToHiragana(e.target.value);
        if (converted !== e.target.value) {
          e.target.value = converted;
        }
      }
      checkAutoAnswer(e.target.value);
    });

    vocabInput.addEventListener("input", (e) => {
      if (inputMode === "kana" && !isComposing && !e.isComposing) {
        const converted = romajiToHiragana(e.target.value);
        if (converted !== e.target.value) {
          e.target.value = converted;
        }
      }
      checkAutoAnswer(e.target.value);
    });

    $("vocab-form").addEventListener("submit", (e) => {
      e.preventDefault();
      checkAutoAnswer($("vocab-input").value);
    });

    $("vocab-flash-order-toggle").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      flashOrder = btn.dataset.mode;
      $("vocab-flash-order-toggle").querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      buildFlashPool();
      renderFlashcard();
    });

    $("btn-vf-meaning").addEventListener("click", () => {
      flashShowDetail = !flashShowDetail;
      renderFlashcard();
    });

    $("btn-vf-speak").addEventListener("click", () => {
      const word = flashPool[flashIndex];
      if (word) speakJa(word.kana);
    });

    $("btn-vf-exit").addEventListener("click", () => showView("view-vocab-setup"));
    $("btn-vf-next").addEventListener("click", (e) => {
      e.stopPropagation();
      nextFlashcard();
    });
    $("vf-stage").addEventListener("click", nextFlashcard);

    $("btn-stats-home").addEventListener("click", () => showView("view-vocab-setup"));
    $("stats-filter").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      statsFilter = btn.dataset.filter;
      $("stats-filter").querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderHistoryList();
    });

    document.addEventListener("keydown", (e) => {
      if (playing && e.key === "Escape") {
        finishGame();
        return;
      }
      if ($("view-vocab-flashcard").classList.contains("active")) {
        if (e.key === "Escape") showView("view-vocab-setup");
        else if (e.key === "Enter") { e.preventDefault(); nextFlashcard(); }
        else if (e.key === "1") { flashShowDetail = !flashShowDetail; renderFlashcard(); }
        else if (e.key === "2") {
          const word = flashPool[flashIndex];
          if (word) speakJa(word.kana);
        }
        return;
      }
      if ($("view-stats").classList.contains("active") && e.key === "Escape") {
        showView("view-vocab-setup");
      }
    });
  }

  async function init() {
    bindEvents();
    const ver = typeof _versions !== "undefined" ? _versions.tsvV : "0.0.0";
    try {
      const res = await fetch(`vocab/vocab.tsv?v=${ver}`);
      if (!res.ok) throw new Error("Gagal memuat vocab/vocab.tsv");
      const text = await res.text();
      allWords = parseTSV(text);
    } catch (err) {
      $("vocab-cat-grid").innerHTML = `<p style="color:#fca5a5;">Gagal memuat <strong>vocab/vocab.tsv</strong>. Pastikan dijalankan lewat Live Server / GitHub Pages.</p>`;
      return;
    }

    categories = [...new Set(allWords.map((w) => w.kategori))];
    categories.forEach((c) => selectedCats.add(c));
    renderCategoryGrid();
    updateSetupSummary();
    syncInputModeUI();
  }

  init();
})();