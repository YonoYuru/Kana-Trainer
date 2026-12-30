(function () {
  "use strict";

  const MAX_HP = 10;
  const MAX_ACTIVE_TILES = 5;
  const MAX_WAVE_SPAWN = 3;
  const CLEAR_PAUSE_MS = 2050;

  const PARTICLE_DASAR_KANA = new Set([
    "は", "が", "を", "に", "で", "へ", "と", "も", "の", "か",
    "ね", "よ", "な", "わ", "や", "ぞ", "さ", "ば",
    "から", "まで", "より", "だけ", "しか", "ほど", "くらい", "ぐらい",
    "こそ", "さえ", "すら", "とか", "って", "ても", "ながら",
  ]);

  let allWords = [];
  let kanaCounts = new Map();
  let categories = [];
  let selectedCats = new Set();
  let scriptFilter = "all"; // all | hiragana | katakana | h+k
  let inputMode = "romaji"; // romaji | kana (untuk Falling Tiles)
  let fallingKanaScript = "hira"; // "hira" | "kata" (toggle saat inputMode kana di Falling Tiles)
  let showKanji = true;
  let includeSmallKana = false; // default false: filter huruf kecil / sokuon
  let includeParticles = false; // default false: sembunyikan partikel / konjungsi
  let includeLongVowels = true; // sertakan chōonpu / vokal panjang (ー)
  const VOCAB_LIST_STORAGE_KEY = "kana_vocab_wl_bl_v1";
  const CUSTOM_VOCAB_STORAGE_KEY = "kana_custom_vocab_v1";
  const CUSTOM_THEMES_STORAGE_KEY = "kana_custom_themes_v1";
  const VOCAB_OVERRIDES_STORAGE_KEY = "kana_vocab_overrides_v1";
  let baseWords = [];
  let customWords = [];
  let customThemes = [];
  let vocabOverrides = {}; // { baseKey: updatedWordObj }
  let vcEditingTarget = null; // null | { type: "custom", idx } | { type: "base", baseKey }
  let vcListSearchQuery = "";
  let vcListFilterSource = "custom"; // "custom" | "edited" | "base" | "all"
  let whitelistKeys = new Set();
  let blacklistKeys = new Set();
  let wlDisabledKeys = new Set();
  let blDisabledKeys = new Set();
  let listViewMode = "wl"; // "wl" | "bl" | "both"
  let activeSetupTab = "themes"; // "themes" | "lists" | "custom"
  let listSearchQuery = "";

  // Preview modal state
  let previewCategory = null;
  let previewSearchQuery = "";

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
  let lastStatsMode = "falling"; // falling | quiz

  // Flashcard state
  let flashOrder = "random";
  let flashShowDetail = true;
  let flashPool = [];
  let flashIndex = 0;

  // Kuis Ketik Booster & Cooldown config (referensi scriptM)
  const VQ_BOOST_MAX_APPEAR = 10;
  const VQ_BOOST_WEIGHT = 5;
  const VQ_COOLDOWN_STEPS = 10;

  // Kuis Ketik state
  const vq = {
    mode: "echo",          // "echo" | "meaning" | "reverse"
    echoPrompt: "kana",    // "kana" | "audio" | "mixed"
    echoInput: "romaji",   // "romaji" | "kana"
    echoShowMeaning: false,
    meanPrompt: "kana",    // "kana" | "romaji" | "mixed" | "audio"
    meanLang: "id",        // "id" | "en"
    revLang: "both",       // "both" | "id" | "en"
    revInput: "romaji",    // "romaji" | "kana"
    onlyKanji: false,
    kanaScript: "hira",    // "hira" | "kata" (toggle saat inputMode kana)
    pool: [],
    current: null,
    currentPromptKind: "kana", // "kana" | "audio" | "romaji" | "reverse"
    history: [],
    boostMap: {},          // key -> sisa muncul dengan bobot tinggi
    boostPool: [],         // daftar word yang sedang di-boost
    lastSeenAt: {},        // key -> nomor soal terakhir kali word ini muncul
    questionIndex: 0,      // penghitung nomor soal berjalan
    lastPickWasBoost: false,
    questionStartTime: 0,
    active: false,
    locked: false,
    lastAudio: null,
  };

  // IME Candidate Picker untuk Falling Tiles & Kuis Ketik
  const AMBIGUOUS_ROMAJI_MAP = {
    ji: { hira: ["じ", "ぢ"], kata: ["ジ", "ヂ"] },
    zi: { hira: ["じ", "ぢ"], kata: ["ジ", "ヂ"] },
    zu: { hira: ["ず", "づ"], kata: ["ズ", "ヅ"] },
    tsu: { hira: ["つ", "っ"], kata: ["ツ", "ッ"] },
  };
  let activeVqPicker = null; // { inputEl, el, romaji, options, charIndex, onPick }

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function isMobileViewport() {
    return window.innerWidth <= 640;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function updateMobileViewportHeight() {
    const playView = $("view-vocab-play");
    if (!playView || !playView.classList.contains("active")) return;

    const vv = window.visualViewport;
    if (vv) {
      const topOffset = 14;
      const availableHeight = Math.max(260, Math.floor(vv.height - topOffset));
      playView.style.height = `${availableHeight}px`;
    } else {
      playView.style.height = "";
    }
  }

  function showView(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = $(viewId);
    if (target) target.classList.add("active");
    if (viewId === "view-vocab-play") {
      updateMobileViewportHeight();
    } else {
      const playView = $("view-vocab-play");
      if (playView) playView.style.height = "";
    }
    vq.active = viewId === "view-vocab-quiz";
    if (!vq.active) hideVqPicker();
  }

  function speakJa(text) {
    if (!text) return;
    if (vq.lastAudio) {
      vq.lastAudio.pause();
      vq.lastAudio.currentTime = 0;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=ja&client=tw-ob`;
    const audio = new Audio(url);
    vq.lastAudio = audio;
    audio.play().catch(() => {
      if ("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "ja-JP";
        utter.rate = 0.92;
        window.speechSynthesis.speak(utter);
      }
    });
  }

  function normalizeText(str) {
    return (str || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function normalizeMeaning(str) {
    return (str || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function katakanaToHiragana(str) {
    return (str || "").replace(/[\u30a1-\u30f6]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0x60)
    );
  }

  function hiraganaToKatakana(str) {
    return (str || "").replace(/[\u3041-\u3096]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) + 0x60)
    );
  }

  function isUpperRomaji(str) {
    return /[A-Z]/.test(str) && str === str.toUpperCase();
  }

  const SMALL_KANA_REGEX = /[っッぁぃぅぇぉァィゥェォ]/;
  function hasSmallKana(kana) {
    return SMALL_KANA_REGEX.test(kana || "");
  }

  function hasLongVowel(kana) {
    return (kana || "").includes("ー");
  }

  function detectParticle({ kategori, kana, romaji, id, en }) {
    const cat = (kategori || "").toLowerCase();
    const k = (kana || "").trim();
    const r = (romaji || "").trim();
    const meanings = `${id || ""} ${en || ""}`.toLowerCase();

    if (/\b(partikel|particle|penanda|marker)\b/.test(meanings)) return true;
    if (cat === "partikel") return true;
    if (cat === "dasar" && PARTICLE_DASAR_KANA.has(k)) return true;
    if (/\s/.test(r) && cat === "dasar") return true;
    return false;
  }

  function rebuildHomonymMetadata() {
    const counts = new Map();
    for (const w of allWords) {
      const key = katakanaToHiragana(w.kana);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    kanaCounts = counts;
    for (const w of allWords) {
      const key = katakanaToHiragana(w.kana);
      const count = counts.get(key) || 1;
      w.homonymCount = count;
      w.isHomonym = count > 1;
    }
  }

  function detectJenis(kana, rawJenis) {
    const cleanRaw = (rawJenis || "").trim().toLowerCase();
    const hasH = /[\u3041-\u3096\u309d-\u309f]/.test(kana || "");
    const hasK = /[\u30a1-\u30f6\u30fd-\u30ff]/.test(kana || "");

    if (cleanRaw === "h+k" || cleanRaw === "hk" || cleanRaw === "campuran" || (hasH && hasK)) {
      return "h+k";
    }
    if (cleanRaw === "katakana" || (hasK && !hasH)) {
      return "katakana";
    }
    return "hiragana";
  }

  function formatJenisLabel(jenis) {
    if (jenis === "h+k") return "H+K";
    if (jenis === "katakana") return "K";
    return "H";
  }

  function jenisBadgeClass(jenis) {
    if (jenis === "h+k") return "is-hk";
    if (jenis === "katakana") return "is-katakana";
    return "is-hiragana";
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
    nn:"ん", "n'":"ん", xn:"ん", "-": "ー",
    dji:"ぢ", dzu:"づ",
    xa:"ぁ", xi:"ぃ", xu:"ぅ", xe:"ぇ", xo:"ぉ",
    la:"ぁ", li:"ぃ", lu:"ぅ", le:"ぇ", lo:"ぉ",
    xtsu:"っ", ltsu:"っ", xtu:"っ", ltu:"っ",
    shya:"しゃ", shyu:"しゅ", shyo:"しょ",
    chya:"ちゃ", chyu:"ちゅ", chyo:"ちょ",
    zya:"じゃ", zyu:"じゅ", zyo:"じょ",
  };

  const ROMAJI_ENTRIES_SORTED = Object.entries(ROMAJI_MAP)
    .sort((a, b) => b[0].length - a[0].length);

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

      if (ch === "n" && (!next || !/[aeiouyn']/.test(next))) {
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

  function convertRomajiToKana(raw, defaultScript = "hira") {
    let out = "";
    let i = 0;

    while (i < raw.length) {
      const ch = raw[i];
      const next = raw[i + 1];

      if (!/[a-zA-Z'-]/.test(ch)) {
        out += ch;
        i += 1;
        continue;
      }

      const chLower = ch.toLowerCase();
      const nextLower = next ? next.toLowerCase() : "";

      if (next && chLower === nextLower && /[bcdfghjklmpqrstvwxz]/.test(chLower)) {
        const useKata = (ch === ch.toUpperCase() && /[A-Z]/.test(ch)) || defaultScript === "kata";
        out += useKata ? "ッ" : "っ";
        i += 1;
        continue;
      }

      const restLower = raw.slice(i).toLowerCase();
      let matched = false;

      for (const [romaji, kana] of ROMAJI_ENTRIES_SORTED) {
        if (restLower.startsWith(romaji)) {
          const rawSlice = raw.slice(i, i + romaji.length);
          const useKata = isUpperRomaji(rawSlice) || defaultScript === "kata";
          out += useKata ? hiraganaToKatakana(kana) : kana;
          i += romaji.length;
          matched = true;
          break;
        }
      }

      if (!matched) {
        if (chLower === "n" && next && !/[aeiouyn']/.test(nextLower)) {
          const useKata = (ch === ch.toUpperCase() && /[A-Z]/.test(ch)) || defaultScript === "kata";
          out += useKata ? "ン" : "ん";
        } else {
          out += ch;
        }
        i += 1;
      }
    }
    return out;
  }

  // ==========================================
  // IME CANDIDATE PICKER (ji/zi, zu) UNTUK KUIS
  // ==========================================
  function ensureVqPickerUI(inputEl) {
    if (!inputEl) return null;
    let wrap = inputEl.parentElement;
    if (!wrap.classList.contains("quiz-input-wrap")) {
      wrap = document.createElement("div");
      wrap.className = "quiz-input-wrap";
      inputEl.parentNode.insertBefore(wrap, inputEl);
      wrap.appendChild(inputEl);
    }

    let picker = wrap.querySelector(".kana-picker");
    if (!picker) {
      picker = document.createElement("div");
      picker.className = "kana-picker hidden";
      wrap.appendChild(picker);
    }
    return picker;
  }

  function hideVqPicker() {
    if (activeVqPicker && activeVqPicker.el) {
      activeVqPicker.el.classList.add("hidden");
    }
    activeVqPicker = null;
  }

  function showVqPicker(inputEl, romajiKey, options, charIndex, onPick = null) {
    const pickerEl = ensureVqPickerUI(inputEl);
    if (!pickerEl) return;

    pickerEl.innerHTML =
      options
        .map(
          (ch, idx) => `
        <button type="button" class="kana-picker-btn ${idx === 0 ? "active" : ""}" data-pick-idx="${idx}">
          <span class="kana-picker-key">${idx + 1}</span>
          <span>${ch}</span>
        </button>
      `
        )
        .join("") + `<span class="kana-picker-hint">(${romajiKey})</span>`;

    pickerEl.classList.remove("hidden");
    activeVqPicker = { inputEl, el: pickerEl, romaji: romajiKey, options, charIndex, onPick };

    pickerEl.querySelectorAll(".kana-picker-btn").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        applyVqPickerChoice(Number(btn.dataset.pickIdx));
      });
      btn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        applyVqPickerChoice(Number(btn.dataset.pickIdx));
      }, { passive: false });
    });
  }

  function applyVqPickerChoice(idx) {
    if (!activeVqPicker) return false;
    const { inputEl, options, charIndex, onPick } = activeVqPicker;
    const chosen = options[idx];
    if (!chosen) return false;

    const val = inputEl.value;
    if (charIndex >= 0 && charIndex < val.length) {
      inputEl.value = val.slice(0, charIndex) + chosen + val.slice(charIndex + 1);
    }
    hideVqPicker();
    inputEl.focus();
    if (typeof onPick === "function") onPick(inputEl.value);
    return true;
  }

  function detectAmbiguousTail(lowerBefore) {
    if (lowerBefore.endsWith("tsu") && !lowerBefore.endsWith("xtsu") && !lowerBefore.endsWith("ltsu")) {
      return "tsu";
    }
    if (lowerBefore.endsWith("ji") && !lowerBefore.endsWith("dji")) return "ji";
    if (lowerBefore.endsWith("zi") && !lowerBefore.endsWith("dzi")) return "zi";
    if (lowerBefore.endsWith("zu") && !lowerBefore.endsWith("dzu")) return "zu";
    return null;
  }

  function isVqKanaInputActive() {
    if (vq.mode === "echo") return vq.echoInput === "kana";
    if (vq.mode === "reverse") return vq.revInput === "kana";
    return false;
  }

  function handleLiveVqInput() {
    if (!isVqKanaInputActive()) {
      hideVqPicker();
      return;
    }

    const inputEl = $("vq-input");
    const beforeRaw = inputEl.value;
    const matchedAmbiguous = detectAmbiguousTail(beforeRaw.toLowerCase());

    const converted = convertRomajiToKana(beforeRaw, vq.kanaScript);
    if (converted !== beforeRaw) {
      inputEl.value = converted;
    }

    if (matchedAmbiguous && AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous]) {
      const tailSlice = beforeRaw.slice(-matchedAmbiguous.length);
      const useKata = vq.kanaScript === "kata" || isUpperRomaji(tailSlice);
      const options = useKata
        ? AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous].kata
        : AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous].hira;
      const charIndex = inputEl.value.length - 1;
      showVqPicker(inputEl, matchedAmbiguous, options, charIndex);
    } else if (activeVqPicker && activeVqPicker.inputEl === inputEl) {
      hideVqPicker();
    }
  }

  function handleLiveFallingInput() {
    const inputEl = $("vocab-input");
    if (!inputEl) return;

    if (inputMode !== "kana") {
      hideVqPicker();
      checkAutoAnswer(inputEl.value);
      return;
    }

    const beforeRaw = inputEl.value;
    const matchedAmbiguous = detectAmbiguousTail(beforeRaw.toLowerCase());

    const converted = convertRomajiToKana(beforeRaw, fallingKanaScript);
    if (converted !== beforeRaw) {
      inputEl.value = converted;
    }

    if (matchedAmbiguous && AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous]) {
      const tailSlice = beforeRaw.slice(-matchedAmbiguous.length);
      const useKata = fallingKanaScript === "kata" || isUpperRomaji(tailSlice);
      const options = useKata
        ? AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous].kata
        : AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous].hira;
      const charIndex = inputEl.value.length - 1;
      showVqPicker(inputEl, matchedAmbiguous, options, charIndex, (newVal) => {
        checkAutoAnswer(newVal);
      });
    } else if (activeVqPicker && activeVqPicker.inputEl === inputEl) {
      hideVqPicker();
    }

    checkAutoAnswer(inputEl.value);
  }

  function insertChoonpu(targetInput, afterFn) {
    if (!targetInput) return;
    targetInput.value += "ー";
    targetInput.focus();
    if (typeof afterFn === "function") afterFn(targetInput.value);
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
      const katLower = kategori.toLowerCase();
      const romLower = romaji.toLowerCase();
      const idClean = id || "-";
      const enClean = en || "-";
      parsed.push({
        kategori: katLower,
        jenis: detectJenis(kana, jenis),
        kana,
        kanji: kanji === "-" ? "" : kanji,
        romaji: romLower,
        id: idClean,
        en: enClean,
        isParticle: detectParticle({
          kategori: katLower,
          kana,
          romaji: romLower,
          id: idClean,
          en: enClean,
        }),
        isHomonym: false,
        homonymCount: 1,
      });
    }
    return parsed;
  }

  function getWordKey(w) {
    return `${w.kategori}|${w.kana}|${w.romaji}|${w.id}`;
  }

  function loadWordLists() {
    try {
      const raw = JSON.parse(localStorage.getItem(VOCAB_LIST_STORAGE_KEY) || "{}");
      whitelistKeys = new Set(Array.isArray(raw.whitelist) ? raw.whitelist : []);
      blacklistKeys = new Set(Array.isArray(raw.blacklist) ? raw.blacklist : []);
      wlDisabledKeys = new Set(Array.isArray(raw.wlDisabled) ? raw.wlDisabled : []);
      blDisabledKeys = new Set(Array.isArray(raw.blDisabled) ? raw.blDisabled : []);
    } catch {
      whitelistKeys = new Set();
      blacklistKeys = new Set();
      wlDisabledKeys = new Set();
      blDisabledKeys = new Set();
    }
  }

  function saveWordLists() {
    localStorage.setItem(
      VOCAB_LIST_STORAGE_KEY,
      JSON.stringify({
        whitelist: [...whitelistKeys],
        blacklist: [...blacklistKeys],
        wlDisabled: [...wlDisabledKeys],
        blDisabled: [...blDisabledKeys],
      })
    );
  }

  function matchesActiveFilters(word) {
    if (scriptFilter !== "all" && word.jenis !== scriptFilter) return false;
    if (!includeSmallKana && hasSmallKana(word.kana)) return false;
    if (!includeLongVowels && hasLongVowel(word.kana)) return false;
    if (!includeParticles && word.isParticle) return false;
    return true;
  }

  function getFilteredWords() {
    return allWords.filter((w) => {
      const key = getWordKey(w);
      if (blacklistKeys.has(key) && !blDisabledKeys.has(key)) return false;
      if (whitelistKeys.has(key) && !wlDisabledKeys.has(key)) return true;
      return selectedCats.has(w.kategori) && matchesActiveFilters(w);
    });
  }

  function updateSetupSummary() {
    const filtered = getFilteredWords();
    $("vocab-selected-cats-count").textContent = selectedCats.size;
    $("vocab-filtered-count").textContent = filtered.length;
    const canStart = filtered.length > 0;
    $("btn-vocab-start-falling").disabled = !canStart;
    if ($("btn-vocab-start-quiz")) $("btn-vocab-start-quiz").disabled = !canStart;
    $("btn-vocab-start-flash").disabled = !canStart;
    if ($("btn-vocab-start-sentence")) $("btn-vocab-start-sentence").disabled = !canStart;
  }

  function syncSetupTabUI() {
    document.querySelectorAll("#vocab-setup-tabs .vocab-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.vocabTab === activeSetupTab);
    });
    $("vocab-tab-themes")?.classList.toggle("active", activeSetupTab === "themes");
    $("vocab-tab-lists")?.classList.toggle("active", activeSetupTab === "lists");
    $("vocab-tab-custom")?.classList.toggle("active", activeSetupTab === "custom");
  }

  // ==========================================
  // CUSTOM VOCAB, TEMA, DUPLIKAT & IMPORT/EXPORT
  // ==========================================
  function getBaseWordKey(w) {
    return `${w.kategori}|${w.kana}|${w.romaji}|${w.id}`;
  }

  function loadCustomData() {
    try {
      const savedWords = JSON.parse(localStorage.getItem(CUSTOM_VOCAB_STORAGE_KEY) || "[]");
      customWords = Array.isArray(savedWords) ? savedWords : [];
    } catch {
      customWords = [];
    }
    try {
      const savedThemes = JSON.parse(localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY) || "[]");
      customThemes = Array.isArray(savedThemes) ? savedThemes : [];
    } catch {
      customThemes = [];
    }
    try {
      const savedOverrides = JSON.parse(localStorage.getItem(VOCAB_OVERRIDES_STORAGE_KEY) || "{}");
      vocabOverrides = savedOverrides && typeof savedOverrides === "object" ? savedOverrides : {};
    } catch {
      vocabOverrides = {};
    }
  }

  function saveCustomData() {
    localStorage.setItem(CUSTOM_VOCAB_STORAGE_KEY, JSON.stringify(customWords));
    localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(customThemes));
    localStorage.setItem(VOCAB_OVERRIDES_STORAGE_KEY, JSON.stringify(vocabOverrides));
  }

  function rebuildAllWordsAndCategories(selectNewCat = null) {
    const mergedBase = baseWords.map((w) => {
      const baseKey = getBaseWordKey(w);
      if (vocabOverrides[baseKey]) {
        return { ...vocabOverrides[baseKey], _baseKey: baseKey, isEditedBase: true, isCustom: false };
      }
      return { ...w, _baseKey: baseKey, isEditedBase: false, isCustom: false };
    });
    allWords = [
      ...mergedBase,
      ...customWords.map((w, idx) => ({ ...w, _customIdx: idx, isCustom: true, isEditedBase: false })),
    ];
    rebuildHomonymMetadata();

    const prevSelected = new Set(selectedCats);
    categories = [...new Set([
      ...allWords.map((w) => w.kategori),
      ...customThemes.map((t) => t.toLowerCase()),
    ])];

    selectedCats = new Set();
    categories.forEach((c) => {
      if (prevSelected.has(c) || c === selectNewCat) selectedCats.add(c);
    });
    if (selectedCats.size === 0) {
      categories.forEach((c) => selectedCats.add(c));
    }

    renderCategoryGrid();
    updateSetupSummary();
    renderWordListTab();
    renderCustomVocabUI();
    updateVqSetupSummary();
  }

  function findDuplicates(kana, kanji) {
    const cleanKana = katakanaToHiragana((kana || "").trim());
    const cleanKanji = (kanji || "").trim();
    if (!cleanKana && !cleanKanji) return [];

    return allWords.filter((w) => {
      // Abaikan entri yang sedang diedit sendiri
      if (vcEditingTarget?.type === "custom" && w.isCustom && w._customIdx === vcEditingTarget.idx) {
        return false;
      }
      if (vcEditingTarget?.type === "base" && !w.isCustom && w._baseKey === vcEditingTarget.baseKey) {
        return false;
      }
      const wKana = katakanaToHiragana((w.kana || "").trim());
      const wKanji = (w.kanji || "").trim();
      const kanaMatch = cleanKana && wKana === cleanKana;
      const kanjiMatch = cleanKanji && cleanKanji !== "-" && wKanji && wKanji === cleanKanji;
      return kanaMatch || kanjiMatch;
    });
  }

  function checkCustomFormDuplicate() {
    const kana = $("vc-kana")?.value.trim() || "";
    const kanji = $("vc-kanji")?.value.trim() || "";
    const warnEl = $("vc-dup-warning");
    const listEl = $("vc-dup-list");
    const cbForce = $("vc-force-homonym");
    const saveBtn = $("vc-save-btn");
    if (!warnEl || !listEl || !cbForce || !saveBtn) return;

    const dups = findDuplicates(kana, kanji);
    if (dups.length === 0) {
      warnEl.style.display = "none";
      cbForce.checked = false;
      saveBtn.disabled = false;
      return;
    }

    warnEl.style.display = "block";
    listEl.innerHTML = dups
      .slice(0, 5)
      .map((d) => `• <strong>${escapeHtml(d.kana)}</strong>${d.kanji ? ` (${escapeHtml(d.kanji)})` : ""} — [${escapeHtml(d.kategori)}] ${escapeHtml(d.id)} / ${escapeHtml(d.en)}`)
      .join("<br />");
    saveBtn.disabled = !cbForce.checked;
  }

  function cancelVcEdit() {
    vcEditingTarget = null;
    const saveBtn = $("vc-save-btn");
    if (saveBtn) saveBtn.textContent = "Simpan Vocab";
    const resetBtn = $("vc-reset-btn");
    if (resetBtn) resetBtn.textContent = "Reset Form";
    checkCustomFormDuplicate();
  }

  function startVcEdit(word) {
    if (!word) return;
    if (word.isCustom) {
      vcEditingTarget = { type: "custom", idx: word._customIdx };
    } else {
      vcEditingTarget = { type: "base", baseKey: word._baseKey };
    }

    if ($("vc-kategori")) $("vc-kategori").value = word.kategori;
    if ($("vc-jenis")) $("vc-jenis").value = word.jenis || "auto";
    if ($("vc-kana")) $("vc-kana").value = word.kana || "";
    if ($("vc-kanji")) $("vc-kanji").value = word.kanji || "";
    if ($("vc-romaji")) $("vc-romaji").value = word.romaji || "";
    if ($("vc-id")) $("vc-id").value = word.id === "-" ? "" : (word.id || "");
    if ($("vc-en")) $("vc-en").value = word.en === "-" ? "" : (word.en || "");

    const saveBtn = $("vc-save-btn");
    if (saveBtn) saveBtn.textContent = "Simpan Perubahan";
    const resetBtn = $("vc-reset-btn");
    if (resetBtn) resetBtn.textContent = "Batal Edit";

    checkCustomFormDuplicate();
    $("vc-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
    showImportStatus(
      word.isCustom
        ? `Mengedit custom vocab: "${word.kana}". Klik "Simpan Perubahan" jika sudah selesai.`
        : `Mengedit vocab bawaan: "${word.kana}". Perubahan disimpan lokal (file asli tetap aman).`
    );
  }

  function renderCustomVocabUI() {
    const editedBaseCount = Object.keys(vocabOverrides).length;
    const badge = $("vocab-custom-badge");
    if (badge) badge.textContent = customWords.length + editedBaseCount;

    const sel = $("vc-kategori");
    if (sel) {
      const prevVal = sel.value;
      const catOptions = [...new Set([
        ...categories,
        ...customThemes.map((t) => t.toLowerCase()),
      ])];
      sel.innerHTML = catOptions
        .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
        .join("");
      if (prevVal && catOptions.includes(prevVal)) sel.value = prevVal;
    }

    const listEl = $("vc-custom-items");
    if (!listEl) return;

    const q = vcListSearchQuery.trim().toLowerCase();
    const filtered = allWords.filter((w) => {
      if (vcListFilterSource === "custom" && !w.isCustom) return false;
      if (vcListFilterSource === "edited" && !w.isEditedBase) return false;
      if (vcListFilterSource === "base" && w.isCustom) return false;
      if (!q) return true;
      return (
        (w.kana || "").toLowerCase().includes(q) ||
        (w.kanji || "").toLowerCase().includes(q) ||
        (w.romaji || "").toLowerCase().includes(q) ||
        (w.id || "").toLowerCase().includes(q) ||
        (w.en || "").toLowerCase().includes(q) ||
        (w.kategori || "").toLowerCase().includes(q)
      );
    });

    if ($("vc-total-count")) $("vc-total-count").textContent = filtered.length;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="vocab-list-empty" style="grid-column:1 / -1;">Tidak ada kosakata yang cocok pada filter ini.</div>`;
      return;
    }

    const maxRender = 120;
    const sliced = filtered.slice(0, maxRender);
    listEl.innerHTML = sliced
      .map((w) => {
        const refAttr = w.isCustom
          ? `data-vc-type="custom" data-vc-idx="${w._customIdx}"`
          : `data-vc-type="base" data-vc-basekey="${escapeHtml(w._baseKey)}"`;
        const srcBadge = w.isCustom
          ? `<span style="font-size:0.62rem; color:#93c5fd; background:rgba(59,130,246,0.16); padding:1px 5px; border-radius:4px;">Custom</span>`
          : w.isEditedBase
          ? `<span style="font-size:0.62rem; color:#fde68a; background:rgba(245,158,11,0.16); padding:1px 5px; border-radius:4px;">Diedit</span>`
          : "";
        const actionBtn = w.isCustom
          ? `<button type="button" class="btn-chip btn-danger" style="padding:2px 6px; font-size:0.72rem;" data-vc-del="${w._customIdx}" title="Hapus">&times;</button>`
          : w.isEditedBase
          ? `<button type="button" class="btn-chip" style="padding:2px 6px; font-size:0.7rem;" data-vc-restore="${escapeHtml(w._baseKey)}" title="Kembalikan ke bawaan asli">&#8634;</button>`
          : "";

        return `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; background:#0b1020; border:1px solid #2a3558; border-radius:8px; padding:6px 8px; min-width:0;">
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:0.84rem;">
                <strong>${escapeHtml(w.kana)}</strong>${w.kanji ? `<span style="color:#94a3b8; font-size:0.78rem;">(${escapeHtml(w.kanji)})</span>` : ""}
                <span style="color:#93c5fd; font-size:0.75rem;">${escapeHtml(w.romaji)}</span>
                ${srcBadge}
              </div>
              <div style="font-size:0.72rem; color:#9aa7c7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                [${escapeHtml(w.kategori)}] ${escapeHtml(w.id)} • ${escapeHtml(w.en)}
              </div>
            </div>
            <div style="display:flex; gap:4px; flex-shrink:0;">
              <button type="button" class="btn-chip" style="padding:2px 6px; font-size:0.72rem;" data-vc-edit="1" ${refAttr} title="Edit">&#9998;</button>
              ${actionBtn}
            </div>
          </div>
        `;
      })
      .join("") + (filtered.length > maxRender
        ? `<div class="vocab-list-empty" style="grid-column:1 / -1;">Menampilkan ${maxRender} dari ${filtered.length} kata. Gunakan kolom search untuk mempersempit hasil.</div>`
        : "");
  }

  function exportWordsToTSV(wordsArray, filename) {
    const header = "kategori\tjenis\tkana\tkanji\tromaji\tid\ten";
    const rows = wordsArray.map((w) => [
      w.kategori,
      w.jenis,
      w.kana,
      w.kanji ? w.kanji : "-",
      w.romaji,
      w.id || "-",
      w.en || "-",
    ].join("\t"));
    const content = [header, ...rows].join("\n");
    const blob = new Blob([content], { type: "text/tab-separated-values;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function kanaToRomaji(raw) {
    const hira = katakanaToHiragana(raw || "");
    const map = {
      きゃ:"kya", きゅ:"kyu", きょ:"kyo", しゃ:"sha", しゅ:"shu", しょ:"sho",
      ちゃ:"cha", ちゅ:"chu", ちょ:"cho", にゃ:"nya", にゅ:"nyu", にょ:"nyo",
      ひゃ:"hya", ひゅ:"hyu", ひょ:"hyo", みゃ:"mya", みゅ:"myu", みょ:"myo",
      りゃ:"rya", りゅ:"ryu", りょ:"ryo", ぎゃ:"gya", ぎゅ:"gyu", ぎょ:"gyo",
      じゃ:"ja",  じゅ:"ju",  じょ:"jo",  びゃ:"bya", びゅ:"byu", びょ:"byo",
      ぴゃ:"pya", ぴゅ:"pyu", ぴょ:"pyo",
      あ:"a", い:"i", う:"u", え:"e", お:"o",
      か:"ka", き:"ki", く:"ku", け:"ke", こ:"ko",
      さ:"sa", し:"shi", す:"su", せ:"se", そ:"so",
      た:"ta", ち:"chi", つ:"tsu", て:"te", と:"to",
      な:"na", に:"ni", ぬ:"nu", ね:"ne", の:"no",
      は:"ha", ひ:"hi", ふ:"fu", へ:"he", ほ:"ho",
      ま:"ma", み:"mi", む:"mu", め:"me", も:"mo",
      や:"ya", ゆ:"yu", よ:"yo",
      ら:"ra", り:"ri", る:"ru", れ:"re", ろ:"ro",
      わ:"wa", を:"o", ん:"n",
      が:"ga", ぎ:"gi", ぐ:"gu", げ:"ge", ご:"go",
      ざ:"za", じ:"ji", ず:"zu", ぜ:"ze", ぞ:"zo",
      だ:"da", ぢ:"ji", づ:"zu", で:"de", ど:"do",
      ば:"ba", び:"bi", ぶ:"bu", べ:"be", ぼ:"bo",
      ぱ:"pa", ぴ:"pi", ぷ:"pu", ぺ:"pe", ぽ:"po",
    };
    let out = "";
    for (let i = 0; i < hira.length; i++) {
      const ch = hira[i];
      if (ch === "ー") {
        const m = out.match(/[aeiou]$/);
        if (m) out += m[0];
        continue;
      }
      if (ch === "っ") {
        const next2 = map[hira.slice(i + 1, i + 3)] || map[hira[i + 1]] || "";
        if (next2) out += next2[0];
        continue;
      }
      const pair = hira.slice(i, i + 2);
      if (map[pair]) {
        out += map[pair];
        i++;
      } else if (map[ch]) {
        out += map[ch];
      } else {
        out += ch;
      }
    }
    return out;
  }

  function showLookupStatus(msg, isError = false) {
    const el = $("vc-lookup-status");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    el.style.color = isError ? "#fca5a5" : "#93c5fd";
  }

  async function lookupVocabOnline() {
    const q = ($("vc-lookup-input")?.value || "").trim();
    const btn = $("vc-lookup-btn");
    if (!q) {
      showLookupStatus("Ketik kata yang ingin dicari terlebih dahulu.", true);
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Mencari..."; }
    showLookupStatus("Mengambil data dari internet...");

        const gtxTranslate = async (text, sl, tl) => {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Translate gagal");
      const json = await res.json();
      const translated = (json?.[0] || [])
        .map((seg) => (seg?.[0] || ""))
        .join("")
        .trim();
      return { translated, raw: json };
    };

    try {
      const hasJapaneseChars = /[\u3040-\u30ff\u4e00-\u9faf]/.test(q);
      const selectedLang = hasJapaneseChars ? "ja" : ($("vc-lookup-lang")?.value || "id");

      let kana = "";
      let kanji = "";
      let romaji = "";
      let idText = "";
      let enText = "";

      if (selectedLang === "ja") {
        const [resId, resEn] = await Promise.all([
          gtxTranslate(q, "ja", "id"),
          gtxTranslate(q, "ja", "en"),
        ]);
        idText = resId.translated.toLowerCase();
        enText = resEn.translated.toLowerCase();

        const hasKanji = /[\u4e00-\u9faf]/.test(q);
        if (hasKanji) {
          kanji = q;
          const rmSeg = (resEn.raw?.[0] || []).find((s) => typeof s?.[3] === "string" && s[3].trim());
          romaji = (rmSeg?.[3] || "").toLowerCase().trim();
          kana = romaji ? romajiToHiragana(romaji) : "";
        } else {
          kana = q;
          romaji = kanaToRomaji(q);
        }
      } else {
        // Jika ID: terjemahkan ID -> EN dulu, lalu EN -> JA agar lebih akurat
        if (selectedLang === "id") {
          idText = q.toLowerCase();
          const resEn = await gtxTranslate(q, "id", "en");
          enText = resEn.translated.toLowerCase();
        } else {
          enText = q.toLowerCase();
          const resId = await gtxTranslate(q, "en", "id");
          idText = resId.translated.toLowerCase();
        }

        const resJa = await gtxTranslate(enText, "en", "ja");
        const jaWord = resJa.translated.trim();
        const rmSeg = (resJa.raw?.[0] || []).find((s) => typeof s?.[2] === "string" && s[2].trim());
        const jaRomaji = (rmSeg?.[2] || "").toLowerCase().trim();

        const hasKanji = /[\u4e00-\u9faf]/.test(jaWord);
        if (hasKanji) {
          kanji = jaWord;
          romaji = jaRomaji;
          kana = jaRomaji ? romajiToHiragana(jaRomaji) : "";
        } else {
          kana = jaWord;
          romaji = kanaToRomaji(jaWord) || jaRomaji;
        }
      }

      if ($("vc-kana")) $("vc-kana").value = kana;
      if ($("vc-kanji")) $("vc-kanji").value = kanji;
      if ($("vc-romaji")) $("vc-romaji").value = romaji;
      if ($("vc-en")) $("vc-en").value = enText;
      if ($("vc-id")) $("vc-id").value = idText;
      if ($("vc-jenis")) $("vc-jenis").value = detectJenis(kana || kanji, "");

      checkCustomFormDuplicate();
      showLookupStatus(`Berhasil diisi: ${kana || kanji}${kanji && kana ? ` (${kanji})` : ""}. Silakan periksa sebelum menyimpan.`);
    } catch {
      showLookupStatus("Gagal mengambil data dari internet. Silakan isi manual.", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Auto-isi"; }
    }
  }

  function showImportStatus(msg, isError = false) {
    const el = $("vc-import-status");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    el.style.color = isError ? "#fca5a5" : "#86efac";
  }

  function setWordListMode(key, mode) {
    whitelistKeys.delete(key);
    blacklistKeys.delete(key);
    wlDisabledKeys.delete(key);
    blDisabledKeys.delete(key);
    if (mode === "whitelist") whitelistKeys.add(key);
    if (mode === "blacklist") blacklistKeys.add(key);
    saveWordLists();
    renderWordListTab();
    renderCategoryGrid();
    updateSetupSummary();
    updateVqSetupSummary();
  }

  function syncListViewUI() {
    document.querySelectorAll("#vocab-list-view-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.listView === listViewMode);
    });
    const cols = $("vocab-list-columns");
    const wlBox = $("vocab-wl-box");
    const blBox = $("vocab-bl-box");
    if (!cols || !wlBox || !blBox) return;

    if (listViewMode === "wl") {
      cols.style.gridTemplateColumns = "1fr";
      wlBox.style.display = "block";
      blBox.style.display = "none";
    } else if (listViewMode === "bl") {
      cols.style.gridTemplateColumns = "1fr";
      wlBox.style.display = "none";
      blBox.style.display = "block";
    } else {
      cols.style.gridTemplateColumns = "repeat(auto-fit, minmax(280px, 1fr))";
      wlBox.style.display = "block";
      blBox.style.display = "block";
    }
  }

  function renderWordListTab() {
    const activeWl = [...whitelistKeys].filter((k) => !wlDisabledKeys.has(k)).length;
    const activeBl = [...blacklistKeys].filter((k) => !blDisabledKeys.has(k)).length;
    const badge = $("vocab-list-badge");
    if (badge) badge.textContent = `${activeWl}/${activeBl}`;
    if ($("vocab-wl-tab-count")) $("vocab-wl-tab-count").textContent = whitelistKeys.size;
    if ($("vocab-bl-tab-count")) $("vocab-bl-tab-count").textContent = blacklistKeys.size;
    if ($("vocab-wl-count")) $("vocab-wl-count").textContent = `${activeWl}/${whitelistKeys.size}`;
    if ($("vocab-bl-count")) $("vocab-bl-count").textContent = `${activeBl}/${blacklistKeys.size}`;

    const q = listSearchQuery.trim().toLowerCase();
    const resultsEl = $("vocab-list-search-results");
    if (resultsEl) {
      if (!q) {
        resultsEl.innerHTML = `<div class="vocab-list-empty">Ketik kata untuk menambah ke Whitelist atau Blacklist.</div>`;
      } else {
        const splitMeaningTokens = (str) =>
          (str || "")
            .toLowerCase()
            .replace(/\s*\([^)]*\)/g, "")
            .split(/[\/,;]+/)
            .map((s) => s.trim())
            .filter(Boolean);

        const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const qWordRegex = new RegExp(`\\b${escapeRegex(q)}`, "i");

        const scoreMatch = (w) => {
          const kana = w.kana.toLowerCase();
          const romaji = w.romaji.toLowerCase();
          const id = (w.id || "").toLowerCase();
          const en = (w.en || "").toLowerCase();

          // Prioritas 1: Exact match di kana, romaji, atau salah satu arti id/en
          const idTokens = splitMeaningTokens(id);
          const enTokens = splitMeaningTokens(en);
          if (kana === q || romaji === q || idTokens.includes(q) || enTokens.includes(q)) {
            return 100;
          }
          // Prioritas 2: StartsWith di kana/romaji atau awal kata di arti id/en
          if (
            kana.startsWith(q) ||
            romaji.startsWith(q) ||
            idTokens.some((t) => t.startsWith(q)) ||
            enTokens.some((t) => t.startsWith(q)) ||
            qWordRegex.test(id) ||
            qWordRegex.test(en)
          ) {
            return 50;
          }
          // Prioritas 3: Substring biasa (hanya kana, romaji, id, en — tanpa kategori/jenis)
          if (kana.includes(q) || romaji.includes(q) || id.includes(q) || en.includes(q)) {
            return 10;
          }
          return 0;
        };

        const matches = allWords
          .map((w) => {
            const key = getWordKey(w);
            if (whitelistKeys.has(key) || blacklistKeys.has(key)) return null;
            const s = scoreMatch(w);
            return s > 0 ? { w, s } : null;
          })
          .filter(Boolean)
          .sort((a, b) => b.s - a.s)
          .slice(0, 30)
          .map((item) => item.w);

        resultsEl.innerHTML = matches.length
          ? matches
              .map((w) => {
                const key = getWordKey(w);
                const isWl = whitelistKeys.has(key);
                const isBl = blacklistKeys.has(key);
                return `
                  <div class="vocab-list-row" data-key="${escapeHtml(key)}">
                    <div class="vocab-list-meta">
                      <strong>${escapeHtml(w.kana)}</strong>${w.kanji ? ` (${escapeHtml(w.kanji)})` : ""} · ${escapeHtml(w.romaji)}
                      <div class="vocab-list-sub">${escapeHtml(w.id)} • ${escapeHtml(w.en)}</div>
                    </div>
                    <div class="vocab-list-btns">
                      <button type="button" class="btn-chip ${isWl ? "is-wl active" : ""}" data-list-action="whitelist">WL</button>
                      <button type="button" class="btn-chip ${isBl ? "is-bl active" : ""}" data-list-action="blacklist">BL</button>
                    </div>
                  </div>
                `;
              })
              .join("")
          : `<div class="vocab-list-empty">Tidak ada kata yang cocok.</div>`;
      }
    }

    const byKey = new Map(allWords.map((w) => [getWordKey(w), w]));
    const renderChips = (keysSet, targetId, mode) => {
      const el = $(targetId);
      if (!el) return;
      if (keysSet.size === 0) {
        el.innerHTML = `<span class="vocab-list-empty">Kosong</span>`;
        return;
      }
      const disabledSet = mode === "whitelist" ? wlDisabledKeys : blDisabledKeys;
      el.innerHTML = [...keysSet]
        .map((key) => {
          const w = byKey.get(key);
          const isOff = disabledSet.has(key);
          const label = w ? `${w.kana} · ${w.romaji}` : key;
          const sub = w ? `${w.id}` : "";
          const title = w ? `${w.kana} (${w.romaji}) — ${w.id} • ${w.en} [${isOff ? "OFF" : "ON"}]` : key;
          const borderCol = isOff ? "#334155" : mode === "whitelist" ? "#16a34a" : "#dc2626";
          const bgCol = isOff
            ? "rgba(15,23,42,0.55)"
            : mode === "whitelist"
            ? "rgba(22,163,74,0.16)"
            : "rgba(220,38,38,0.16)";
          const textCol = isOff ? "#64748b" : "#eef2ff";
          const opacityStyle = isOff ? "opacity:0.65;" : "";

          return `
            <span
              data-key="${escapeHtml(key)}"
              data-toggle-mode="${mode}"
              title="${escapeHtml(title)}"
              style="display:inline-flex; align-items:center; gap:6px; max-width:260px; padding:4px 8px; border-radius:999px; border:1px solid ${borderCol}; background:${bgCol}; color:${textCol}; font-size:0.76rem; cursor:pointer; user-select:none; ${opacityStyle}"
            >
              <span style="width:7px; height:7px; border-radius:50%; background:${isOff ? "#475569" : mode === "whitelist" ? "#4ade80" : "#f87171"}; flex-shrink:0;"></span>
              <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; ${isOff ? "text-decoration:line-through;" : ""}">
                <strong>${escapeHtml(label)}</strong>${sub ? ` <span style="opacity:0.78;">— ${escapeHtml(sub)}</span>` : ""}
              </span>
              <button type="button" data-remove-list="1" aria-label="Hapus" style="background:none; border:none; color:inherit; opacity:0.75; cursor:pointer; font-size:0.88rem; line-height:1; padding:0 2px; flex-shrink:0;">&times;</button>
            </span>
          `;
        })
        .join("");
    };

    renderChips(whitelistKeys, "vocab-wl-items", "whitelist");
    renderChips(blacklistKeys, "vocab-bl-items", "blacklist");
  }

  function ensureSmallKanaControls() {
    const setupView = $("view-vocab-setup");
    const controlsBar = setupView?.querySelector(".controls-bar");
    const catSection = controlsBar?.querySelector(".vocab-tabs") || controlsBar?.querySelector(".vocab-cat-section");
    if (!controlsBar || $("vocab-small-kana-box")) return;

    const box = document.createElement("div");
    box.id = "vocab-small-kana-box";
    box.className = "vocab-small-kana-box";
    box.innerHTML = `
      <label class="vocab-small-kana-label">
        <input type="checkbox" id="vocab-include-small-kana" ${includeSmallKana ? "checked" : ""} />
        <span>Sertakan kata dengan huruf kecil / sokuon (っ ッ / ぁぃぅぇぉ ァィゥェォ)</span>
      </label>
      <label class="vocab-small-kana-label" style="margin-top: 6px;">
        <input type="checkbox" id="vocab-include-particles" ${includeParticles ? "checked" : ""} />
        <span>Sertakan partikel &amp; konjungsi (か, と, も, だけ, しか, まで, から, frasa partikel)</span>
      </label>
      <label class="vocab-small-kana-label" style="margin-top: 6px;">
        <input type="checkbox" id="vocab-include-long-vowels" ${includeLongVowels ? "checked" : ""} />
        <span>Sertakan kata dengan vokal panjang / chōonpu (ー, mis. コーヒー)</span>
      </label>
      <div class="vocab-small-kana-note">
        Huruf <strong>っ/ッ</strong> kecil menggandakan konsonan berikutnya. Homonim pendek (seperti <strong>は</strong> 葉/歯, <strong>ね</strong>, <strong>や</strong>, <strong>に</strong>) otomatis diberi konteks kategori/kanji agar tidak tertukar dengan partikel.
      </div>
    `;

    if (catSection) {
      controlsBar.insertBefore(box, catSection);
    } else {
      controlsBar.appendChild(box);
    }

    const cbSmall = box.querySelector("#vocab-include-small-kana");
    cbSmall.addEventListener("change", () => {
      includeSmallKana = cbSmall.checked;
      renderCategoryGrid();
      updateSetupSummary();
      if (previewCategory) renderCategoryPreviewList();
    });

    const cbParticle = box.querySelector("#vocab-include-particles");
    cbParticle.addEventListener("change", () => {
      includeParticles = cbParticle.checked;
      renderCategoryGrid();
      updateSetupSummary();
      if (previewCategory) renderCategoryPreviewList();
    });

    const cbLongVowel = box.querySelector("#vocab-include-long-vowels");
    cbLongVowel.addEventListener("change", () => {
      includeLongVowels = cbLongVowel.checked;
      renderCategoryGrid();
      updateSetupSummary();
      if (previewCategory) renderCategoryPreviewList();
    });
  }

  function ensureCategoryPreviewModal() {
    if ($("vocab-preview-modal")) return;

    const overlay = document.createElement("div");
    overlay.id = "vocab-preview-modal";
    overlay.className = "vocab-modal-overlay hidden";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="vocab-modal-dialog">
        <div class="vocab-modal-header">
          <div class="vocab-modal-title-wrap">
            <div class="vocab-modal-title" id="vocab-modal-title">Daftar Kosakata</div>
            <div class="vocab-modal-subtitle" id="vocab-modal-subtitle">0 kata</div>
          </div>
          <button type="button" class="vocab-modal-close" id="vocab-modal-close" aria-label="Tutup">&times;</button>
        </div>
        <div class="vocab-modal-toolbar">
          <input type="text" id="vocab-modal-search" class="vocab-modal-search" placeholder="Cari kana, romaji, kanji, atau arti..." autocomplete="off" />
        </div>
        <div class="vocab-modal-list" id="vocab-modal-list"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeCategoryPreview();
    });
    $("vocab-modal-close").addEventListener("click", closeCategoryPreview);
    $("vocab-modal-search").addEventListener("input", (e) => {
      previewSearchQuery = e.target.value;
      renderCategoryPreviewList();
    });
  }

  function openCategoryPreview(cat) {
    ensureCategoryPreviewModal();
    previewCategory = cat;
    previewSearchQuery = "";
    const searchInput = $("vocab-modal-search");
    if (searchInput) searchInput.value = "";
    $("vocab-preview-modal").classList.remove("hidden");
    renderCategoryPreviewList();
  }

  function closeCategoryPreview() {
    const modal = $("vocab-preview-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    previewCategory = null;
    previewSearchQuery = "";
  }

  function renderCategoryPreviewList() {
    if (!previewCategory) return;
    const listEl = $("vocab-modal-list");
    const titleEl = $("vocab-modal-title");
    const subtitleEl = $("vocab-modal-subtitle");

    const catWords = allWords.filter((w) => w.kategori === previewCategory && matchesActiveFilters(w));
    const totalInCat = allWords.filter((w) => w.kategori === previewCategory).length;
    const q = previewSearchQuery.trim().toLowerCase();

    const filtered = !q
      ? catWords
      : catWords.filter((w) =>
          w.kana.toLowerCase().includes(q) ||
          (w.kanji && w.kanji.toLowerCase().includes(q)) ||
          w.romaji.toLowerCase().includes(q) ||
          w.id.toLowerCase().includes(q) ||
          w.en.toLowerCase().includes(q)
        );

    titleEl.textContent = previewCategory;
    const filterInfo = catWords.length !== totalInCat ? ` dari ${totalInCat} total` : "";
    subtitleEl.textContent = `${filtered.length} kata ditampilkan (${catWords.length}${filterInfo})`;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-msg" style="grid-column: 1 / -1; padding: 18px;">Tidak ada kosakata yang cocok dengan filter saat ini.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((w) => {
        const kanjiLine = w.kanji ? `<div class="vocab-preview-kanji">${escapeHtml(w.kanji)}</div>` : "";
        const homonymBadge = w.isHomonym
          ? `<span class="vocab-homonym-badge" title="Homonim (${w.homonymCount} entri)">Homonim ×${w.homonymCount}</span>`
          : "";
        const particleBadge = w.isParticle
          ? `<span class="vocab-particle-badge">Partikel</span>`
          : "";
        const longVowelBadge = hasLongVowel(w.kana)
          ? `<span class="vocab-particle-badge">ー</span>`
          : "";
        return `
          <div class="vocab-preview-item">
            <div class="vocab-preview-head">
              <div class="vocab-preview-kana">${escapeHtml(w.kana)}</div>
              <div style="display:flex;gap:4px;align-items:center;">
                ${particleBadge}
                ${longVowelBadge}
                ${homonymBadge}
                <span class="vocab-jenis-badge ${jenisBadgeClass(w.jenis)}">${formatJenisLabel(w.jenis)}</span>
              </div>
            </div>
            ${kanjiLine}
            <div class="vocab-preview-romaji">${escapeHtml(w.romaji)}</div>
            <div class="vocab-preview-meaning">${escapeHtml(w.id)} • ${escapeHtml(w.en)}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderCategoryGrid() {
    const grid = $("vocab-cat-grid");
    if (!grid) return;
    grid.innerHTML = "";

    categories.forEach((cat) => {
      const count = allWords.filter((w) => w.kategori === cat && matchesActiveFilters(w)).length;

      const card = document.createElement("div");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.className = "vocab-cat-card" + (selectedCats.has(cat) ? " selected" : "");
      card.innerHTML = `
        <div class="vocab-cat-top">
          <div class="vocab-cat-name">${escapeHtml(cat)}</div>
          <button type="button" class="vocab-cat-preview-btn" title="Lihat daftar ${escapeHtml(cat)}" aria-label="Lihat daftar ${escapeHtml(cat)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
        <div class="vocab-cat-meta">${count} kata</div>
      `;

      const toggleSelect = () => {
        if (selectedCats.has(cat)) selectedCats.delete(cat);
        else selectedCats.add(cat);
        renderCategoryGrid();
        updateSetupSummary();
      };

      card.addEventListener("click", toggleSelect);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleSelect();
        }
      });

      const previewBtn = card.querySelector(".vocab-cat-preview-btn");
      previewBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openCategoryPreview(cat);
      });

      grid.appendChild(card);
    });
  }

  function setupMobileInputAttributes() {
    [$("vocab-input"), $("vq-input")].forEach((input) => {
      if (!input) return;
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocorrect", "off");
      input.setAttribute("autocapitalize", "none");
      input.setAttribute("spellcheck", "false");
      input.setAttribute("enterkeyhint", "send");
    });
  }

  function setFallingKanaScript(script) {
    fallingKanaScript = script === "kata" ? "kata" : "hira";
    document.querySelectorAll("[data-vocab-script]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.vocabScript === fallingKanaScript);
    });
    const input = $("vocab-input");
    if (input && inputMode === "kana") {
      input.placeholder =
        fallingKanaScript === "kata"
          ? "Mode Katakana (ア) — ketik romaji..."
          : "Mode Hiragana (あ) — ketik romaji...";
    }
  }

  function syncInputModeUI() {
    document.querySelectorAll(".vocab-input-toggle .seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.vocabInput === inputMode);
    });
    $("vocab-kana-script-bar")?.classList.toggle("hidden", inputMode !== "kana");
    if (inputMode === "kana") {
      setFallingKanaScript(fallingKanaScript);
    } else {
      hideVqPicker();
      const input = $("vocab-input");
      if (input) input.placeholder = "Ketik romaji...";
    }
  }

  // ==========================================
  // FALLING TILES
  // ==========================================
  function getDifficultyParams(currentScore, arenaH) {
    const travelTime = Math.max(8.5, 24.0 - currentScore * 0.06);
    const speed = arenaH / travelTime;
    const spawnInterval = Math.max(1.8, 4.3 - currentScore * 0.012) * (isMobileViewport() ? 1.12 : 1);

    let maxWave = 1;
    if (currentScore >= 35 && currentScore < 85) {
      maxWave = Math.random() < 0.35 ? 2 : 1;
    } else if (currentScore >= 85) {
      const r = Math.random();
      if (r < 0.2) maxWave = isMobileViewport() ? 2 : 3;
      else if (r < 0.55) maxWave = 2;
      else maxWave = 1;
    }
    return { speed, spawnInterval, maxWave: Math.min(MAX_WAVE_SPAWN, maxWave) };
  }

  function getCandidatePoolForScore(pool, currentScore) {
    if (currentScore < 12) {
      const shortWords = pool.filter((w) => Array.from(w.kana).length <= 4 && !w.kana.includes("ー"));
      if (shortWords.length > 0) return shortWords;
      const shortFallback = pool.filter((w) => Array.from(w.kana).length <= 5);
      if (shortFallback.length > 0) return shortFallback;
    } else if (currentScore < 25) {
      const mediumWords = pool.filter((w) => Array.from(w.kana).length <= 6);
      if (mediumWords.length > 0) return mediumWords;
    }
    return pool;
  }

  function pickRandomWord(pool) {
    const candidates = getCandidatePoolForScore(pool, score);
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function createTileElement(word) {
    const el = document.createElement("div");
    el.className = "vocab-tile";
    const isShortHomonym = word.isHomonym && Array.from(word.kana).length <= 2;
    const kanjiText = (showKanji || isShortHomonym) && word.kanji ? word.kanji : "";
    const kanjiHtml = kanjiText
      ? `<div class="vocab-tile-kanji">${escapeHtml(kanjiText)}</div>`
      : "";
    const ctxHtml = word.isHomonym
      ? `<div class="vocab-tile-ctx">${escapeHtml(word.kategori)}</div>`
      : "";
    el.innerHTML = `${ctxHtml}${kanjiHtml}<div class="vocab-tile-kana">${escapeHtml(word.kana)}</div>`;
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
        speedFactor: 0.94 + Math.random() * 0.12,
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
      <div class="vocab-tile-meaning-id">${escapeHtml(tile.word.id)}</div>
      <div class="vocab-tile-meaning-en">${escapeHtml(tile.word.en)}</div>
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
    if (hp <= 0) finishGame();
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

    closeCategoryPreview();
    playing = true;
    lastStatsMode = "falling";
    score = 0;
    hp = MAX_HP;
    activeTiles = [];
    history = [];
    nextTileId = 1;
    nextSpawnTimer = 0.25;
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

  // ==========================================
  // KUIS KETIK
  // ==========================================
  function getVqCandidatePool() {
    const base = getFilteredWords();
    return vq.onlyKanji ? base.filter((w) => !!w.kanji) : base;
  }

  function updateVqSetupSummary() {
    const count = getVqCandidatePool().length;
    const countEl = $("vq-pool-count");
    if (countEl) countEl.textContent = count;
    const beginBtn = $("btn-vq-begin");
    if (beginBtn) beginBtn.disabled = count === 0;
  }

  function syncVqSetupUI() {
    document.querySelectorAll("#vq-mode-toggle .vq-mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqMode === vq.mode);
    });
    $("vq-opts-echo")?.classList.toggle("hidden", vq.mode !== "echo");
    $("vq-opts-meaning")?.classList.toggle("hidden", vq.mode !== "meaning");
    $("vq-opts-reverse")?.classList.toggle("hidden", vq.mode !== "reverse");

    document.querySelectorAll("#vq-echo-prompt-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqEchoPrompt === vq.echoPrompt);
    });
    document.querySelectorAll("#vq-echo-input-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqEchoInput === vq.echoInput);
    });
    document.querySelectorAll("#vq-mean-prompt-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqMeanPrompt === vq.meanPrompt);
    });
    document.querySelectorAll("#vq-mean-lang-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqMeanLang === vq.meanLang);
    });
    document.querySelectorAll("#vq-rev-lang-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqRevLang === vq.revLang);
    });
    document.querySelectorAll("#vq-rev-input-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqRevInput === vq.revInput);
    });
    if ($("vq-only-kanji")) $("vq-only-kanji").checked = vq.onlyKanji;

    updateVqSetupSummary();
  }

  function syncVqLiveInputUI() {
    const canToggle = vq.mode === "echo" || vq.mode === "reverse";
    const activeInput = vq.mode === "reverse" ? vq.revInput : vq.echoInput;
    $("vq-live-input-toggle")?.classList.toggle("hidden", !canToggle);
    document.querySelectorAll("#vq-live-input-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vqLiveInput === activeInput);
    });
    const showScriptBar = canToggle && activeInput === "kana";
    $("vq-kana-script-bar")?.classList.toggle("hidden", !showScriptBar);
    if (!showScriptBar) hideVqPicker();
    if ($("vq-badge")) {
      if (vq.mode === "echo") {
        $("vq-badge").textContent = `Kuis Ketik — Ketik Ulang (${vq.echoInput === "kana" ? "Kana" : "Romaji"})`;
      } else if (vq.mode === "meaning") {
        $("vq-badge").textContent = `Kuis Ketik — Tebak Arti (${vq.meanLang === "id" ? "Indonesia" : "English"})`;
      } else {
        $("vq-badge").textContent = `Kuis Ketik — ID/EN → Jepang (${vq.revInput === "kana" ? "Kana" : "Romaji"})`;
      }
    }
    const inputEl = $("vq-input");
    if (inputEl && canToggle) {
      inputEl.placeholder =
        activeInput === "kana"
          ? vq.kanaScript === "kata"
            ? "Mode Katakana (ア) — ketik romaji..."
            : "Mode Hiragana (あ) — ketik romaji..."
          : "Ketik romaji...";
    }
  }

  function syncVqEchoMeaningUI() {
    document.querySelectorAll("#vq-echo-meaning-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", (b.dataset.vqEchoMeaning === "on") === vq.echoShowMeaning);
    });
    const btnLive = $("btn-vq-toggle-meaning");
    if (btnLive) {
      btnLive.classList.toggle("hidden", vq.mode !== "echo");
      btnLive.textContent = `Arti: ${vq.echoShowMeaning ? "ON" : "OFF"}`;
    }
    const meaningEl = $("vq-echo-meaning");
    if (meaningEl) {
      if (vq.mode === "echo" && vq.echoShowMeaning && vq.current) {
        meaningEl.textContent = `${vq.current.id} • ${vq.current.en}`;
        meaningEl.classList.remove("hidden");
      } else {
        meaningEl.classList.add("hidden");
      }
    }
  }

  function setVqKanaScript(script) {
    vq.kanaScript = script === "kata" ? "kata" : "hira";
    document.querySelectorAll("[data-vq-script]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.vqScript === vq.kanaScript);
    });
    if (isVqKanaInputActive()) {
      $("vq-input").placeholder =
        vq.kanaScript === "kata"
          ? "Mode Katakana (ア) — ketik romaji..."
          : "Mode Hiragana (あ) — ketik romaji...";
    }
  }

  function openVqSetup() {
    closeCategoryPreview();
    syncVqSetupUI();
    showView("view-vocab-quiz-setup");
  }

  function startVqQuiz() {
    const pool = getVqCandidatePool();
    if (pool.length === 0) return;

    vq.pool = pool;
    vq.history = [];
    vq.current = null;
    vq.boostMap = {};
    vq.boostPool = [];
    vq.lastSeenAt = {};
    vq.questionIndex = 0;
    vq.lastPickWasBoost = false;
    vq.locked = false;
    vq.kanaScript = "hira";
    lastStatsMode = "quiz";

    setVqKanaScript(vq.kanaScript);
    syncVqLiveInputUI();

    syncVqEchoMeaningUI();
    showView("view-vocab-quiz");
    nextVqQuestion();
  }

  function getVqEffectiveCooldown(poolLength) {
    if (poolLength <= 1) return 0;
    if (poolLength <= 2) return 1; // jangan ulang persis berturut-turut
    if (poolLength < VQ_COOLDOWN_STEPS) {
      // Adaptif untuk pool kecil (< 10): cukup adil agar semua dapat giliran tapi tetap terasa acak
      return Math.max(1, Math.floor(poolLength * 0.6));
    }
    return VQ_COOLDOWN_STEPS;
  }

  function updateVqBoostBadge(targetEl, isBoost, remaining = 0) {
    if (!targetEl || !targetEl.parentNode) return;
    const badgeId = `${targetEl.id}-boost-badge`;
    let badge = document.getElementById(badgeId);

    if (!badge) {
      badge = document.createElement("span");
      badge.id = badgeId;
      badge.style.cssText =
        "display:inline-flex; align-items:center; gap:4px; margin-left:8px; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:700; letter-spacing:0.2px; background:rgba(249,115,22,0.16); color:#f97316; border:1px solid rgba(249,115,22,0.4); vertical-align:middle;";
      targetEl.insertAdjacentElement("afterend", badge);
    }

    if (isBoost) {
      badge.textContent = `Ulang (${remaining}x)`;
      badge.style.display = "inline-flex";
    } else {
      badge.style.display = "none";
    }
  }

  function recordVqBoostResult(word, isCorrect) {
    if (!word) return;
    const key = getWordKey(word);
    if (!isCorrect) {
      vq.boostMap[key] = VQ_BOOST_MAX_APPEAR;
      if (!vq.boostPool.some((w) => getWordKey(w) === key)) {
        vq.boostPool.push(word);
      }
    }
  }

  function pickVqWordWithCooldown(prevKey, currentQIndex) {
    if (vq.pool.length <= 1) return vq.pool[0];
    const cooldown = getVqEffectiveCooldown(vq.pool.length);

    // Prioritas 1: belum muncul dalam batas cooldown & bukan soal persis sebelumnya
    let candidates = vq.pool.filter((w) => {
      const k = getWordKey(w);
      if (prevKey && k === prevKey) return false;
      const last = vq.lastSeenAt[k];
      return last === undefined || currentQIndex - last > cooldown;
    });

    // Fallback adil (least-recently-seen): jika pool kecil dan semua masih di dalam cooldown,
    // ambil kata-kata yang paling lama tidak muncul (bisa lebih dari 1 lalu diacak agar tidak kaku)
    if (candidates.length === 0) {
      const nonPrev = vq.pool.filter((w) => getWordKey(w) !== prevKey);
      const source = nonPrev.length > 0 ? nonPrev : vq.pool;
      let oldestLast = Infinity;
      for (const w of source) {
        const last = vq.lastSeenAt[getWordKey(w)] ?? -Infinity;
        if (last < oldestLast) oldestLast = last;
      }
      candidates = source.filter(
        (w) => (vq.lastSeenAt[getWordKey(w)] ?? -Infinity) === oldestLast
      );
    }

    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function pickVqWord(prevWord) {
    vq.lastPickWasBoost = false;
    const prevKey = prevWord ? getWordKey(prevWord) : null;

    // Bersihkan item boost yang sudah habis
    vq.boostPool = vq.boostPool.filter((w) => (vq.boostMap[getWordKey(w)] || 0) > 0);
    const activeBoosts = prevKey
      ? vq.boostPool.filter((w) => getWordKey(w) !== prevKey)
      : vq.boostPool;

    if (activeBoosts.length > 0) {
      const boostWeightTotal = activeBoosts.length * VQ_BOOST_WEIGHT;
      const randomWeight = Math.max(activeBoosts.length, 3);
      const roll = Math.random() * (boostWeightTotal + randomWeight);

      if (roll < boostWeightTotal) {
        const chosen = activeBoosts[Math.floor(Math.random() * activeBoosts.length)];
        const cKey = getWordKey(chosen);
        vq.lastPickWasBoost = true;
        vq.boostMap[cKey] -= 1;
        if (vq.boostMap[cKey] <= 0) {
          delete vq.boostMap[cKey];
          vq.boostPool = vq.boostPool.filter((w) => getWordKey(w) !== cKey);
        }
        return chosen;
      }
    }

    const currentQIndex = vq.questionIndex + 1;
    const chosen = pickVqWordWithCooldown(prevKey, currentQIndex);
    vq.questionIndex = currentQIndex;
    vq.lastSeenAt[getWordKey(chosen)] = currentQIndex;
    return chosen;
  }

  function nextVqQuestion() {
    vq.locked = false;
    hideVqPicker();
    const word = pickVqWord(vq.current);
    vq.current = word;

    if (vq.mode === "echo") {
      if (vq.echoPrompt === "mixed") {
        vq.currentPromptKind = Math.random() < 0.5 ? "kana" : "audio";
      } else {
        vq.currentPromptKind = vq.echoPrompt;
      }
    } else if (vq.mode === "reverse") {
      vq.currentPromptKind = "reverse";
    } else {
      if (vq.meanPrompt === "mixed") {
        const kinds = ["kana", "romaji", "audio"];
        vq.currentPromptKind = kinds[Math.floor(Math.random() * kinds.length)];
      } else {
        vq.currentPromptKind = vq.meanPrompt;
      }
    }

    $("vq-count").textContent = vq.history.length + 1;
    updateVqBoostBadge($("vq-count"), vq.lastPickWasBoost, vq.boostMap[getWordKey(word)] || 0);
    $("vq-cat").textContent = word.isHomonym
      ? `${word.kategori} • homonim ×${word.homonymCount}`
      : word.kategori;

    const kanjiSub = $("vq-kanji-sub");
    const mainPrompt = $("vq-prompt-main");
    const playBtn = $("btn-vq-play");
    const hintAudio = $("vq-hint-audio");
    const feedback = $("vq-feedback");

    feedback.classList.add("hidden");
    feedback.textContent = "";
    feedback.className = "vq-feedback hidden";

    kanjiSub.classList.add("hidden");
    kanjiSub.textContent = "";
    kanjiSub.classList.remove("vq-reverse-sub");
    mainPrompt.classList.remove("hidden", "is-romaji-prompt", "is-reverse-prompt");
    playBtn.classList.add("hidden");
    hintAudio.classList.add("hidden");

    if (vq.currentPromptKind === "reverse") {
      // Pastikan teks arti selalu utuh termasuk penjelasan dalam kurung (...)
      const idText = (word.id || "-").trim();
      const enText = (word.en || "-").trim();

      if (vq.revLang === "id") {
        mainPrompt.textContent = idText;
      } else if (vq.revLang === "en") {
        mainPrompt.textContent = enText;
      } else {
        mainPrompt.textContent = idText;
        kanjiSub.textContent = enText;
        kanjiSub.classList.add("vq-reverse-sub");
        kanjiSub.classList.remove("hidden");
      }
      mainPrompt.classList.add("is-reverse-prompt");
    } else if (vq.currentPromptKind === "audio") {
      mainPrompt.classList.add("hidden");
      playBtn.classList.remove("hidden");
      hintAudio.classList.remove("hidden");
      speakJa(word.kana);
    } else if (vq.currentPromptKind === "romaji") {
      if (showKanji && word.kanji) {
        kanjiSub.textContent = word.kanji;
        kanjiSub.classList.remove("hidden");
      }
      mainPrompt.textContent = word.romaji;
      mainPrompt.classList.add("is-romaji-prompt");
    } else {
      if (vq.onlyKanji && word.kanji) {
        mainPrompt.textContent = word.kanji;
      } else {
        const showSubKanji =
          (vq.mode === "meaning" && showKanji && word.kanji) ||
          (vq.mode === "echo" && word.isHomonym && word.kanji);
        if (showSubKanji) {
          kanjiSub.textContent = word.kanji;
          kanjiSub.classList.remove("hidden");
        }
        mainPrompt.textContent = word.kana;
      }
    }

    const inputEl = $("vq-input");
    inputEl.value = "";
    if (vq.mode === "echo" || vq.mode === "reverse") {
      const useKana = isVqKanaInputActive();
      inputEl.placeholder = useKana
        ? vq.kanaScript === "kata"
          ? "Mode Katakana (ア) — ketik romaji..."
          : "Mode Hiragana (あ) — ketik romaji..."
        : "Ketik romaji...";
    } else {
      inputEl.placeholder =
        vq.meanLang === "id"
          ? "Ketik arti dalam Bahasa Indonesia..."
          : "Type meaning in English...";
    }
    syncVqEchoMeaningUI();
    inputEl.focus();
    vq.questionStartTime = performance.now();
  }

  function evaluateVqAnswer(rawTyped, word) {
    const typed = (rawTyped || "").trim();
    if (!typed) return false;

    if (vq.mode === "echo" || vq.mode === "reverse") {
      const useKana = isVqKanaInputActive();
      if (useKana) {
        const normalizedInput = convertRomajiToKana(typed, vq.kanaScript);
        if (normalizedInput === word.kana) return true;
        const fallback = convertRomajiToKana(
          typed.replace(/n$/, "nn").replace(/N$/, "NN"),
          vq.kanaScript
        );
        return fallback === word.kana;
      }
      const cleanTyped = normalizeText(typed);
      if (cleanTyped === normalizeText(word.romaji)) return true;
      const typedHira = katakanaToHiragana(convertRomajiToKana(cleanTyped, "hira"));
      const targetHira = katakanaToHiragana(word.kana);
      return typedHira === targetHira;
    }

    const rawTarget = vq.meanLang === "id" ? word.id : word.en;
    const cleanTyped = normalizeMeaning(typed);
    const strippedTarget = rawTarget.replace(/\s*\([^)]*\)/g, "");

    const alternatives = new Set();
    [rawTarget, strippedTarget].forEach((source) => {
      source
        .split(/[\/,;]+/)
        .map((s) => normalizeMeaning(s))
        .filter(Boolean)
        .forEach((alt) => alternatives.add(alt));
    });

    return alternatives.has(cleanTyped);
  }

  function submitVqAnswer() {
    if (vq.locked || !vq.current) return;
    hideVqPicker();

    const inputEl = $("vq-input");
    const typed = inputEl.value.trim();
    if (!typed) return;

    const word = vq.current;
    const isCorrect = evaluateVqAnswer(typed, word);
    const durationSec = vq.questionStartTime > 0 ? (performance.now() - vq.questionStartTime) / 1000 : 0;

    recordVqBoostResult(word, isCorrect);
    vq.history.push({
      kana: word.kana,
      kanji: word.kanji,
      romaji: word.romaji,
      id: word.id,
      en: word.en,
      userAnswer: typed,
      correct: isCorrect,
      time: durationSec,
    });

    $("vq-feedback")?.classList.add("hidden");
    nextVqQuestion();
  }

  function finishVqQuiz() {
    vq.active = false;
    hideVqPicker();
    $("vq-input")?.blur();
    renderStats();
    showView("view-stats");
  }

  // ==========================================
  // STATS
  // ==========================================
  function computeWordSpeedScore(avgSec, mode, quizMode) {
    let idealSec = 4.5;
    let maxSec = 16.0;

    if (mode === "quiz") {
      if (quizMode === "meaning") {
        idealSec = 3.0;
        maxSec = 11.0;
      } else {
        idealSec = 2.2;
        maxSec = 9.0;
      }
    }

    if (avgSec <= idealSec) return 100;
    if (avgSec >= maxSec) return 0;
    return Math.round(((maxSec - avgSec) / (maxSec - idealSec)) * 100);
  }

  function evaluateWordGrade(acc, avgSec, mode, quizMode) {
    const speedScore = computeWordSpeedScore(avgSec, mode, quizMode);
    const accWeight = mode === "quiz" ? (quizMode === "meaning" ? 0.8 : 0.7) : 0.75;
    const speedWeight = 1 - accWeight;
    const composite = acc * accWeight + speedScore * speedWeight;

    let grade = "D";
    let label = "Perlu Latihan";
    const speedNote =
      speedScore >= 75 ? "tempo cepat" : speedScore >= 45 ? "tempo sedang" : "tempo lambat";

    if (composite >= 92 && acc >= 90) {
      grade = "S";
      label = "Luar Biasa!";
    } else if (composite >= 82 && acc >= 80) {
      grade = "A";
      label = "Sangat Bagus";
    } else if (composite >= 70 && acc >= 65) {
      grade = "B";
      label = "Bagus";
    } else if (composite >= 55 && acc >= 50) {
      grade = "C";
      label = "Cukup";
    }

    const motivation =
      grade === "S"
        ? `Akurasi dan ${speedNote} (rata-rata ${avgSec.toFixed(1)}d/kata).`
        : acc < 80
        ? `Fokus naikkan akurasi dulu (skor ${Math.round(composite)}/100, ${speedNote}).`
        : `Akurasi sudah oke, latih lagi kelancaran respon (${speedNote}, ${avgSec.toFixed(1)}d/kata).`;

    return { grade, label, motivation, speedScore, composite };
  }

  function renderStats() {
    const activeHistory =
      lastStatsMode === "quiz"
        ? vq.history
        : lastStatsMode === "sentence"
        ? vs.history
        : history;
    $("stats-title").textContent =
      lastStatsMode === "quiz"
        ? "Statistik Vocab — Kuis Ketik"
        : lastStatsMode === "sentence"
        ? "Statistik Kalimat — Partikel & SOV"
        : "Statistik Vocab — Falling Tiles";

    const total = activeHistory.length;
    const correct = activeHistory.filter((h) => h.correct).length;
    const wrong = total - correct;
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
    const avg = total > 0 ? activeHistory.reduce((s, h) => s + h.time, 0) / total : 0;

    $("stat-total").textContent = total;
    $("stat-correct").textContent = correct;
    $("stat-wrong").textContent = wrong;
    $("stat-accuracy").textContent = `${acc}%`;
    $("stat-avg-time").textContent = `${avg.toFixed(1)}d`;

    let grade = "-";
    let label = "Belum Ada Nilai";
    let motivation = "Jawab minimal 1 soal untuk melihat nilai dan evaluasi.";
    if (total > 0) {
      const evalRes = evaluateWordGrade(acc, avg, lastStatsMode, vq.mode);
      grade = evalRes.grade;
      label = evalRes.label;
      motivation = evalRes.motivation;
    }
    $("stat-grade").textContent = grade;
    $("stat-grade-label").textContent = label;
    $("stat-motivation").textContent = motivation;
    const gradeCard = $("stat-grade-card");
    if (gradeCard) {
      const gradeClassMap = {
        S: "grade-a",
        A: "grade-a",
        B: "grade-b",
        C: "grade-c",
        D: "grade-d",
        "-": "grade-none",
      };
      gradeCard.className = `stats-grade-card ${gradeClassMap[grade] || "grade-none"}`;
    }


    renderHistoryList();
  }

  function renderHistoryList() {
    const activeHistory =
      lastStatsMode === "quiz"
        ? vq.history
        : lastStatsMode === "sentence"
        ? vs.history
        : history;
    const list = $("history-list");
    list.innerHTML = "";
    const filtered = activeHistory.filter((h) => {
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
      const kanjiPart = h.kanji ? `${escapeHtml(h.kanji)} · ` : "";
      div.innerHTML = `
        <div>
          <div class="history-main">${kanjiPart}${escapeHtml(h.kana)} (${escapeHtml(h.romaji)})</div>
          <div class="history-sub">${escapeHtml(h.id)} • ${escapeHtml(h.en)}</div>
        </div>
        <div class="history-sub">${h.correct ? "Benar" : `Salah (${escapeHtml(h.userAnswer)})`} · ${h.time.toFixed(1)}d</div>
      `;
      list.appendChild(div);
    });
  }

  // ==========================================
  // FLASHCARD LOGIC
  // ==========================================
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
    $("vf-cat").textContent = word.isHomonym
      ? `${word.kategori} • homonim ×${word.homonymCount}`
      : word.kategori;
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
    closeCategoryPreview();
    renderFlashcard();
    showView("view-vocab-flashcard");
  }

  // ==========================================
  // EVENT BINDINGS
  // ==========================================
  function bindEvents() {
    setupMobileInputAttributes();
    ensureSmallKanaControls();
    ensureCategoryPreviewModal();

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
      if (previewCategory) renderCategoryPreviewList();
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

    $("vocab-setup-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".vocab-tab-btn");
      if (!btn) return;
      activeSetupTab = btn.dataset.vocabTab;
      syncSetupTabUI();
    });

    $("vocab-list-search")?.addEventListener("input", (e) => {
      listSearchQuery = e.target.value;
      renderWordListTab();
    });

    $("vocab-tab-lists")?.addEventListener("click", (e) => {
      const actBtn = e.target.closest("[data-list-action]");
      if (actBtn) {
        const key = actBtn.closest("[data-key]")?.dataset.key;
        const mode = actBtn.dataset.listAction;
        if (!key) return;
        const already =
          (mode === "whitelist" && whitelistKeys.has(key)) ||
          (mode === "blacklist" && blacklistKeys.has(key));
        setWordListMode(key, already ? null : mode);
        return;
      }
      const remBtn = e.target.closest("[data-remove-list]");
      if (remBtn) {
        e.stopPropagation();
        const key = remBtn.closest("[data-key]")?.dataset.key;
        if (key) setWordListMode(key, null);
        return;
      }

      const viewBtn = e.target.closest("[data-list-view]");
      if (viewBtn) {
        listViewMode = viewBtn.dataset.listView;
        syncListViewUI();
        return;
      }

      const bulkBtn = e.target.closest("[data-bulk-toggle]");
      if (bulkBtn) {
        const act = bulkBtn.dataset.bulkToggle;
        if (act === "wl-on") wlDisabledKeys.clear();
        else if (act === "wl-off") wlDisabledKeys = new Set(whitelistKeys);
        else if (act === "bl-on") blDisabledKeys.clear();
        else if (act === "bl-off") blDisabledKeys = new Set(blacklistKeys);
        saveWordLists();
        renderWordListTab();
        updateSetupSummary();
        updateVqSetupSummary();
        return;
      }

      const chipEl = e.target.closest("[data-toggle-mode]");
      if (chipEl) {
        const key = chipEl.dataset.key;
        const mode = chipEl.dataset.toggleMode;
        const targetSet = mode === "whitelist" ? wlDisabledKeys : blDisabledKeys;
        if (targetSet.has(key)) targetSet.delete(key);
        else targetSet.add(key);
        saveWordLists();
        renderWordListTab();
        updateSetupSummary();
        updateVqSetupSummary();
      }
    });

    // Event Custom Vocab & Tema
    $("vc-lookup-btn")?.addEventListener("click", lookupVocabOnline);
    $("vc-lookup-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        lookupVocabOnline();
      }
    });
    $("vc-add-theme-btn")?.addEventListener("click", () => {
      const input = $("vc-new-theme-input");
      const name = (input?.value || "").trim().toLowerCase();
      if (!name) return;
      if (!categories.includes(name) && !customThemes.includes(name)) {
        customThemes.push(name);
        saveCustomData();
      }
      input.value = "";
      rebuildAllWordsAndCategories(name);
      if ($("vc-kategori")) $("vc-kategori").value = name;
    });

    ["vc-kana", "vc-kanji"].forEach((id) => {
      $(id)?.addEventListener("input", checkCustomFormDuplicate);
    });
    $("vc-force-homonym")?.addEventListener("change", checkCustomFormDuplicate);

    $("vc-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const kategori = ($("vc-kategori")?.value || "").trim().toLowerCase();
      const kana = ($("vc-kana")?.value || "").trim();
      const kanjiRaw = ($("vc-kanji")?.value || "").trim();
      const romaji = ($("vc-romaji")?.value || "").trim().toLowerCase();
      const idText = ($("vc-id")?.value || "").trim();
      const enText = ($("vc-en")?.value || "").trim();
      const rawJenis = $("vc-jenis")?.value || "auto";

      if (!kategori || !kana || !romaji || !idText || !enText) return;

      const dups = findDuplicates(kana, kanjiRaw);
      if (dups.length > 0 && !$("vc-force-homonym")?.checked) {
        checkCustomFormDuplicate();
        return;
      }

      const jenis = rawJenis === "auto" ? detectJenis(kana, "") : rawJenis;
      const updatedEntry = {
        kategori,
        jenis,
        kana,
        kanji: kanjiRaw === "-" ? "" : kanjiRaw,
        romaji,
        id: idText,
        en: enText,
        isParticle: detectParticle({ kategori, kana, romaji, id: idText, en: enText }),
        isHomonym: false,
        homonymCount: 1,
      };

      let msg = `Berhasil menambahkan "${kana}" ke tema "${kategori}".`;
      if (vcEditingTarget?.type === "custom") {
        customWords[vcEditingTarget.idx] = { ...updatedEntry, isCustom: true };
        msg = `Berhasil memperbarui custom vocab "${kana}".`;
      } else if (vcEditingTarget?.type === "base") {
        vocabOverrides[vcEditingTarget.baseKey] = updatedEntry;
        msg = `Berhasil memperbarui vocab bawaan "${kana}" (tersimpan lokal).`;
      } else {
        customWords.push({ ...updatedEntry, isCustom: true });
      }

      saveCustomData();
      cancelVcEdit();
      rebuildAllWordsAndCategories(kategori);
      $("vc-form")?.reset();
      if ($("vc-kategori")) $("vc-kategori").value = kategori;
      checkCustomFormDuplicate();
      showImportStatus(msg);
    });

    $("vc-reset-btn")?.addEventListener("click", () => {
      cancelVcEdit();
      setTimeout(checkCustomFormDuplicate, 10);
    });

    $("vc-list-search")?.addEventListener("input", (e) => {
      vcListSearchQuery = e.target.value;
      renderCustomVocabUI();
    });

    $("vc-filter-source")?.addEventListener("change", (e) => {
      vcListFilterSource = e.target.value;
      renderCustomVocabUI();
    });

    $("vc-custom-items")?.addEventListener("click", (e) => {
      const editBtn = e.target.closest("[data-vc-edit]");
      if (editBtn) {
        if (editBtn.dataset.vcType === "custom") {
          const idx = Number(editBtn.dataset.vcIdx);
          const target = allWords.find((w) => w.isCustom && w._customIdx === idx);
          if (target) startVcEdit(target);
        } else {
          const baseKey = editBtn.dataset.vcBasekey;
          const target = allWords.find((w) => !w.isCustom && w._baseKey === baseKey);
          if (target) startVcEdit(target);
        }
        return;
      }

      const restoreBtn = e.target.closest("[data-vc-restore]");
      if (restoreBtn) {
        const baseKey = restoreBtn.dataset.vcRestore;
        if (baseKey && vocabOverrides[baseKey]) {
          delete vocabOverrides[baseKey];
          saveCustomData();
          rebuildAllWordsAndCategories();
          showImportStatus("Vocab bawaan dikembalikan ke versi asli.");
        }
        return;
      }

      const delBtn = e.target.closest("[data-vc-del]");
      if (!delBtn) return;
      const idx = Number(delBtn.dataset.vcDel);
      if (Number.isNaN(idx) || idx < 0 || idx >= customWords.length) return;
      customWords.splice(idx, 1);
      if (vcEditingTarget?.type === "custom" && vcEditingTarget.idx === idx) {
        cancelVcEdit();
      }
      saveCustomData();
      rebuildAllWordsAndCategories();
    });

    $("vc-import-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const imported = parseTSV(text);
        if (imported.length === 0) {
          showImportStatus("File tidak memiliki baris TSV 7 kolom yang valid.", true);
          e.target.value = "";
          return;
        }
        let added = 0;
        let skipped = 0;
        for (const w of imported) {
          const dups = findDuplicates(w.kana, w.kanji);
          if (dups.length > 0) {
            skipped++;
            continue;
          }
          customWords.push({ ...w, isCustom: true });
          added++;
          if (!categories.includes(w.kategori) && !customThemes.includes(w.kategori)) {
            customThemes.push(w.kategori);
          }
        }
        saveCustomData();
        rebuildAllWordsAndCategories();
        showImportStatus(`Import selesai: ${added} kata ditambahkan, ${skipped} duplikat dilewati.`);
      } catch {
        showImportStatus("Gagal membaca file .tsv.", true);
      }
      e.target.value = "";
    });

    $("vc-export-custom")?.addEventListener("click", () => {
      if (customWords.length === 0) {
        showImportStatus("Belum ada custom vocab untuk diexport.", true);
        return;
      }
      exportWordsToTSV(customWords, "custom_vocab.tsv");
    });

    $("vc-export-all")?.addEventListener("click", () => {
      exportWordsToTSV(allWords, "vocab_lengkap.tsv");
    });

    $("vc-clear-all")?.addEventListener("click", () => {
      if (customWords.length === 0 && customThemes.length === 0) return;
      customWords = [];
      customThemes = [];
      saveCustomData();
      rebuildAllWordsAndCategories();
      showImportStatus("Semua custom vocab & tema kustom telah dihapus.");
    });

    $("btn-vocab-clear-lists")?.addEventListener("click", () => {
      whitelistKeys.clear();
      blacklistKeys.clear();
      wlDisabledKeys.clear();
      blDisabledKeys.clear();
      saveWordLists();
      renderWordListTab();
      renderCategoryGrid();
      updateSetupSummary();
      updateVqSetupSummary();
    });

    $("btn-vocab-start-falling").addEventListener("click", startGame);
    $("btn-vocab-start-quiz")?.addEventListener("click", openVqSetup);
    $("btn-vocab-start-sentence")?.addEventListener("click", openVsSetup);
    $("btn-vocab-finish").addEventListener("click", finishGame);

    const vocabInput = $("vocab-input");
    let isComposing = false;

    vocabInput.addEventListener("compositionstart", () => { isComposing = true; });
    vocabInput.addEventListener("compositionend", () => {
      isComposing = false;
      handleLiveFallingInput();
    });
    vocabInput.addEventListener("input", (e) => {
      if (!isComposing && !e.isComposing) handleLiveFallingInput();
    });
    $("vocab-kana-script-bar")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vocab-script]");
      if (!btn) return;
      setFallingKanaScript(btn.dataset.vocabScript);
      $("vocab-input")?.focus();
    });
    $("btn-vocab-choonpu")?.addEventListener("click", () => {
      insertChoonpu($("vocab-input"), (v) => checkAutoAnswer(v));
    });
    $("vocab-form").addEventListener("submit", (e) => {
      e.preventDefault();
      checkAutoAnswer($("vocab-input").value);
    });

    $("btn-vq-setup-back")?.addEventListener("click", () => showView("view-vocab-setup"));
    $("vq-mode-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".vq-mode-btn");
      if (!btn) return;
      vq.mode = btn.dataset.vqMode;
      syncVqSetupUI();
    });
    $("vq-echo-prompt-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.echoPrompt = btn.dataset.vqEchoPrompt;
      syncVqSetupUI();
    });
    $("vq-echo-input-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.echoInput = btn.dataset.vqEchoInput;
      syncVqSetupUI();
    });
    $("vq-echo-meaning-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.echoShowMeaning = btn.dataset.vqEchoMeaning === "on";
      syncVqEchoMeaningUI();
    });
    $("btn-vq-toggle-meaning")?.addEventListener("click", () => {
      vq.echoShowMeaning = !vq.echoShowMeaning;
      syncVqEchoMeaningUI();
      $("vq-input")?.focus();
    });

    $("vq-mean-prompt-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.meanPrompt = btn.dataset.vqMeanPrompt;
      syncVqSetupUI();
    });
    $("vq-mean-lang-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.meanLang = btn.dataset.vqMeanLang;
      syncVqSetupUI();
    });
    $("vq-rev-lang-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.revLang = btn.dataset.vqRevLang;
      syncVqSetupUI();
    });
    $("vq-rev-input-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vq.revInput = btn.dataset.vqRevInput;
      syncVqSetupUI();
    });
    $("vq-live-input-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      const val = btn.dataset.vqLiveInput;
      if (vq.mode === "reverse") vq.revInput = val;
      else if (vq.mode === "echo") vq.echoInput = val;
      syncVqLiveInputUI();
      $("vq-input")?.focus();
    });
    $("btn-vq-choonpu")?.addEventListener("click", () => {
      insertChoonpu($("vq-input"));
    });
    $("vq-only-kanji")?.addEventListener("change", (e) => {
      vq.onlyKanji = e.target.checked;
      syncVqEchoMeaningUI();
      updateVqSetupSummary();
    });
    $("btn-vq-begin")?.addEventListener("click", startVqQuiz);

    $("btn-vq-finish")?.addEventListener("click", finishVqQuiz);
    $("btn-vq-play")?.addEventListener("click", () => {
      if (vq.current) speakJa(vq.current.kana);
      $("btn-vq-play").blur();
    });
    $("vq-kana-script-bar")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vq-script]");
      if (!btn) return;
      setVqKanaScript(btn.dataset.vqScript);
      $("vq-input")?.focus();
    });
    let isVqComposing = false;
    const vqInputEl = $("vq-input");
    if (vqInputEl) {
      vqInputEl.addEventListener("compositionstart", () => { isVqComposing = true; });
      vqInputEl.addEventListener("compositionend", () => {
        isVqComposing = false;
        handleLiveVqInput();
      });
      vqInputEl.addEventListener("input", (e) => {
        if (!isVqComposing && !e.isComposing) handleLiveVqInput();
      });
    }
    $("vq-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      submitVqAnswer();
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
      if (e.key === "Escape" && previewCategory) {
        closeCategoryPreview();
        return;
      }
      if (playing) {
        if (activeVqPicker && document.activeElement === activeVqPicker.inputEl) {
          if (e.key === "1" || e.key === "2") {
            e.preventDefault();
            applyVqPickerChoice(Number(e.key) - 1);
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            hideVqPicker();
            return;
          }
          if (e.key === "Enter") {
            e.preventDefault();
            applyVqPickerChoice(0);
            return;
          }
        }
        if (e.key === "Tab" && inputMode === "kana") {
          e.preventDefault();
          setFallingKanaScript(fallingKanaScript === "hira" ? "kata" : "hira");
          $("vocab-input")?.focus();
          return;
        }
        if (e.key === "Escape") {
          finishGame();
          return;
        }
      }
      if ($("view-vocab-quiz-setup")?.classList.contains("active")) {
        if (e.key === "Escape") showView("view-vocab-setup");
        return;
      }
      if (vq.active) {
        if (activeVqPicker && document.activeElement === activeVqPicker.inputEl) {
          if (e.key === "1" || e.key === "2") {
            e.preventDefault();
            applyVqPickerChoice(Number(e.key) - 1);
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            hideVqPicker();
            return;
          }
          if (e.key === "Enter") {
            e.preventDefault();
            applyVqPickerChoice(0);
            return;
          }
        }
        if (e.key === "Tab" && isVqKanaInputActive()) {
          e.preventDefault();
          setVqKanaScript(vq.kanaScript === "hira" ? "kata" : "hira");
          $("vq-input")?.focus();
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          finishVqQuiz();
          return;
        }
        if (e.key === "2" && document.activeElement !== $("vq-input")) {
          if (vq.currentPromptKind === "audio" && vq.current) {
            e.preventDefault();
            speakJa(vq.current.kana);
          }
        }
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
      baseWords = parseTSV(text);
    } catch (err) {
      $("vocab-cat-grid").innerHTML = `<p style="color:#fca5a5;">Gagal memuat <strong>vocab/vocab.tsv</strong>. Pastikan dijalankan lewat Live Server / GitHub Pages.</p>`;
      return;
    }

    loadWordLists();
    loadCustomData();
    rebuildAllWordsAndCategories();
    syncSetupTabUI();
    syncListViewUI();
    syncInputModeUI();

  }

    // ==========================================
  // LATIHAN KALIMAT (SMART GENERATOR: PARTIKEL & SOV)
  // ==========================================
  const VS_PARTICLE_INFO = {
    "は": "Menandai topik atau subjek utama kalimat (dibaca 'wa').",
    "が": "Menandai subjek spesifik / objek kata suka (すき) & keberadaan (います / あります).",
    "を": "Menandai objek langsung dari kata kerja aksi (dibaca 'o').",
    "に": "Menandai waktu spesifik, lokasi keberadaan, atau tujuan pergi.",
    "で": "Menandai tempat terjadinya suatu aktivitas/aksi.",
    "へ": "Menandai arah tujuan pergerakan (dibaca 'e').",
    "の": "Menunjukkan kepemilikan atau hubungan antar kata benda (A の B = B milik A).",
    "か": "Penanda kalimat tanya di akhir kalimat.",
  };

  const VS_PARTICLE_OPTIONS = ["は", "が", "を", "に", "で", "へ", "の", "か"];

  const VS_CORE_GLUE = {
    subj: [
      { kana: "わたし", kanji: "私", romaji: "watashi", id: "saya" },
      { kana: "あなた", kanji: "", romaji: "anata", id: "kamu" },
    ],
    demo: [
      { kana: "これ", kanji: "", romaji: "kore", id: "ini" },
      { kana: "それ", kanji: "", romaji: "sore", id: "itu" },
    ],
    nounFallback: { kana: "ほん", kanji: "本", romaji: "hon", id: "buku" },
    foodFallback: { kana: "りんご", kanji: "", romaji: "ringo", id: "apel" },
    drinkFallback: { kana: "みず", kanji: "水", romaji: "mizu", id: "air" },
    animalFallback: { kana: "ねこ", kanji: "猫", romaji: "neko", id: "kucing" },
    placeFallback: { kana: "うち", kanji: "家", romaji: "uchi", id: "rumah" },
  };

  const vs = {
    mode: "particle",        // "particle" | "scramble" | "typing"
    particleStyle: "choice", // "choice" | "type"
    scriptMode: "kana",      // "kana" (default) | "kanji"
    useGlue: true,
    typingInput: "romaji",
    history: [],
    current: null,
    scramblePicked: [],
    scramblePool: [],
    answered: false,
    questionStartTime: 0,
  };

  function classifyWordRole(w) {
    const cat = (w.kategori || "").toLowerCase();
    const id = (w.id || "").toLowerCase();
    if (/makan|buah|sayur|food/.test(cat) || /apel|nasi|roti|daging|ikan|telur|sup|kue|mi|pisang/.test(id)) {
      return "food";
    }
    if (/minum|drink/.test(cat) || /air|teh|kopi|susu|jus/.test(id)) {
      return "drink";
    }
    if (/hewan|binatang|animal/.test(cat) || /kucing|anjing|burung|sapi|ayam|kelinci|singa|kuda/.test(id)) {
      return "animal";
    }
    if (/tempat|lokasi|bangunan|ruang|place/.test(cat) || /sekolah|rumah|kantor|toko|taman|stasiun|kamar|dapur/.test(id)) {
      return "place";
    }
    if (/orang|keluarga|profesi|people/.test(cat) || /saya|aku|kamu|ibu|ayah|kakak|adik|guru|dokter|teman/.test(id)) {
      return "person";
    }
    if (/waktu|hari|bulan|musim|time/.test(cat) || /besok|kemarin|hari ini|pagi|malam|senin|minggu/.test(id)) {
      return "time";
    }
    return "noun";
  }

  function cleanIdLabel(w) {
    return (w.id || "-").replace(/\s*\([^)]*\)/g, "").split(/[\/,;]+/)[0].trim();
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function tokenObj(word, isUser = false, isParticle = false) {
    const display = (vs.scriptMode === "kanji" && word.kanji) ? word.kanji : word.kana;
    return {
      text: display,
      kana: word.kana,
      romaji: word.romaji,
      isUser,
      isParticle,
    };
  }

  function particleTok(p) {
    return { text: p, kana: p, romaji: p === "は" ? "wa" : p === "を" ? "o" : p === "へ" ? "e" : p, isUser: false, isParticle: true };
  }

  function buildVsTemplates() {
    const userWords = getFilteredWords().filter((w) => !w.isParticle);
    if (userWords.length === 0) return [];

    const buckets = { food: [], drink: [], animal: [], place: [], person: [], time: [], noun: [] };
    userWords.forEach((w) => buckets[classifyWordRole(w)].push(w));

    const templates = [];
    const pickSubj = () => {
      if (buckets.person.length > 0 && (!vs.useGlue || Math.random() < 0.65)) {
        return { w: pickOne(buckets.person), isUser: true };
      }
      if (vs.useGlue) {
        return { w: pickOne(VS_CORE_GLUE.subj), isUser: false };
      }
      return null;
    };

    // Mode TANPA kata dasar otomatis: hanya pakai kosakata pilihan user
    if (!vs.useGlue) {
      const nonPerson = userWords.filter((w) => classifyWordRole(w) !== "person");
      if (buckets.person.length > 0 && nonPerson.length > 0) {
        templates.push(() => {
          const p = pickOne(buckets.person);
          const n = pickOne(nonPerson);
          return {
            pattern: "Kepemilikan / Hubungan (A の B)",
            meaning: `${cleanIdLabel(n)} milik ${cleanIdLabel(p)}.`,
            tokens: [tokenObj(p, true), particleTok("の"), tokenObj(n, true)],
            blankIndex: 1,
            explanation: "Partikel の menghubungkan dua kata benda (A の B = B milik A). Karena kata dasar otomatis OFF, hanya kata pilihanmu yang dipakai.",
          };
        });
      }
      if (nonPerson.length >= 2) {
        templates.push(() => {
          const shuffled = shuffle(nonPerson);
          const a = shuffled[0];
          const b = shuffled[1];
          return {
            pattern: "Hubungan Kata (A と B)",
            meaning: `${cleanIdLabel(a)} dan ${cleanIdLabel(b)}.`,
            tokens: [tokenObj(a, true), particleTok("と"), tokenObj(b, true)],
            blankIndex: 1,
            explanation: "Partikel と (to) digunakan untuk menggabungkan dua kata benda yang berarti 'dan'.",
          };
        });
      }
      return templates;
    }

    // 1. Selalu bisa jalan bahkan hanya dengan 1 kata apapun
    const anyW = pickOne(userWords);
    const anyRole = classifyWordRole(anyW);
    const anyId = cleanIdLabel(anyW);

    templates.push(() => {
      const demo = pickOne(VS_CORE_GLUE.demo);
      return {
        pattern: "Identifikasi (A は B です)",
        meaning: `${demo.id.charAt(0).toUpperCase() + demo.id.slice(1)} adalah ${anyId}.`,
        tokens: [
          tokenObj(demo, false),
          particleTok("は"),
          tokenObj(anyW, true),
          tokenObj({ kana: "です", kanji: "", romaji: "desu" }, false),
        ],
        blankIndex: 1,
        explanation: "Partikel は (wa) menandai topik utama kalimat sebelum keterangan/identitas di akhir.",
      };
    });

    templates.push(() => {
      const s = pickSubj();
      return {
        pattern: "Kesukaan (Subjek は Objek が すき です)",
        meaning: `${cleanIdLabel(s.w).replace(/^./, (c) => c.toUpperCase())} suka ${anyId}.`,
        tokens: [
          tokenObj(s.w, s.isUser),
          particleTok("は"),
          tokenObj(anyW, true),
          particleTok("が"),
          tokenObj({ kana: "すきです", kanji: "好きです", romaji: "sukidesu" }, false),
        ],
        blankIndex: 3,
        explanation: "Dalam pola すき です (suka), benda/orang yang disukai ditandai oleh partikel が (ga), bukan を.",
      };
    });

    templates.push(() => {
      const demo = pickOne(VS_CORE_GLUE.demo);
      return {
        pattern: "Kalimat Tanya (A は B です か)",
        meaning: `Apakah ${demo.id} ${anyId}?`,
        tokens: [
          tokenObj(demo, false),
          particleTok("は"),
          tokenObj(anyW, true),
          tokenObj({ kana: "です", kanji: "", romaji: "desu" }, false),
          particleTok("か"),
        ],
        blankIndex: 4,
        explanation: "Partikel か (ka) di akhir kalimat mengubah pernyataan menjadi kalimat tanya.",
      };
    });

    // 2. Pola khusus Makanan
    if (buckets.food.length > 0) {
      const food = pickOne(buckets.food);
      templates.push(() => {
        const s = pickSubj();
        return {
          pattern: "Aksi Makanan (S は O を たべます)",
          meaning: `${cleanIdLabel(s.w).replace(/^./, (c) => c.toUpperCase())} makan ${cleanIdLabel(food)}.`,
          tokens: [
            tokenObj(s.w, s.isUser),
            particleTok("は"),
            tokenObj(food, true),
            particleTok("を"),
            tokenObj({ kana: "たべます", kanji: "食べます", romaji: "tabemasu" }, false),
          ],
          blankIndex: 3,
          explanation: "Partikel を (o) menandai objek langsung yang dikenai kata kerja makan (たべます).",
        };
      });
    }

    // 3. Pola khusus Minuman
    if (buckets.drink.length > 0) {
      const drink = pickOne(buckets.drink);
      templates.push(() => {
        const s = pickSubj();
        return {
          pattern: "Aksi Minuman (S は O を のみます)",
          meaning: `${cleanIdLabel(s.w).replace(/^./, (c) => c.toUpperCase())} minum ${cleanIdLabel(drink)}.`,
          tokens: [
            tokenObj(s.w, s.isUser),
            particleTok("は"),
            tokenObj(drink, true),
            particleTok("を"),
            tokenObj({ kana: "のみます", kanji: "飲みます", romaji: "nomimasu" }, false),
          ],
          blankIndex: 3,
          explanation: "Partikel を (o) menandai objek langsung yang dikenai kata kerja minum (のみます).",
        };
      });
    }

    // 4. Pola khusus Hewan (pakai います / みます)
    if (buckets.animal.length > 0) {
      const animal = pickOne(buckets.animal);
      templates.push(() => ({
        pattern: "Keberadaan Makhluk Hidup (X が います)",
        meaning: `Ada ${cleanIdLabel(animal)}.`,
        tokens: [
          tokenObj(animal, true),
          particleTok("が"),
          tokenObj({ kana: "います", kanji: "", romaji: "imasu" }, false),
        ],
        blankIndex: 1,
        explanation: "Untuk makhluk hidup (hewan/orang), gunakan います dengan partikel が (ga).",
      }));
      templates.push(() => {
        const s = pickSubj();
        return {
          pattern: "Aksi Melihat (S は O を みます)",
          meaning: `${cleanIdLabel(s.w).replace(/^./, (c) => c.toUpperCase())} melihat ${cleanIdLabel(animal)}.`,
          tokens: [
            tokenObj(s.w, s.isUser),
            particleTok("は"),
            tokenObj(animal, true),
            particleTok("を"),
            tokenObj({ kana: "みます", kanji: "見ます", romaji: "mimasu" }, false),
          ],
          blankIndex: 3,
          explanation: "Partikel を (o) menandai objek yang dilihat oleh kata kerja みます.",
        };
      });
    }

    // 5. Pola khusus Tempat
    if (buckets.place.length > 0) {
      const place = pickOne(buckets.place);
      templates.push(() => {
        const s = pickSubj();
        return {
          pattern: "Tujuan Pergi (S は Tempat に いきます)",
          meaning: `${cleanIdLabel(s.w).replace(/^./, (c) => c.toUpperCase())} pergi ke ${cleanIdLabel(place)}.`,
          tokens: [
            tokenObj(s.w, s.isUser),
            particleTok("は"),
            tokenObj(place, true),
            particleTok("に"),
            tokenObj({ kana: "いきます", kanji: "行きます", romaji: "ikimasu" }, false),
          ],
          blankIndex: 3,
          explanation: "Partikel に (ni) atau へ (e) digunakan sebelum kata kerja pergi (いきます) untuk menunjukkan tujuan.",
        };
      });
    }

    // 6. Keberadaan benda mati jika bukan hewan/orang
    if (anyRole !== "animal" && anyRole !== "person" && anyRole !== "time") {
      templates.push(() => ({
        pattern: "Keberadaan Benda (X が あります)",
        meaning: `Ada ${anyId}.`,
        tokens: [
          tokenObj(anyW, true),
          particleTok("が"),
          tokenObj({ kana: "あります", kanji: "", romaji: "arimasu" }, false),
        ],
        blankIndex: 1,
        explanation: "Untuk benda mati, gunakan あります dengan partikel が (ga).",
      }));
    }

    return templates;
  }

  function generateSmartSentence() {
    const templates = buildVsTemplates();
    if (templates.length === 0) return null;
    return pickOne(templates)();
  }

  function updateVsPoolInfo() {
    const userWords = getFilteredWords().filter((w) => !w.isParticle);
    const tplCount = buildVsTemplates().length;
    const poolCountEl = $("vs-pool-count");
    const infoEl = $("vs-pool-info");
    const beginBtn = $("btn-vs-begin");
    if (poolCountEl) poolCountEl.textContent = userWords.length;

    if (tplCount === 0) {
      if (infoEl) {
        infoEl.innerHTML = vs.useGlue
          ? `Belum ada kosakata aktif. Pilih minimal 1 tema atau Whitelist.`
          : `<span style="color:#fca5a5;"><strong>Tidak cukup kata (${userWords.length} aktif)</strong> untuk merakit kalimat tanpa kata dasar. Tambahkan minimal 2 kata berbeda (mis. orang + benda), atau nyalakan <strong>Lengkapi Kata Dasar Otomatis</strong>.</span>`;
      }
      if (beginBtn) beginBtn.disabled = true;
    } else {
      if (infoEl) {
        infoEl.innerHTML = vs.useGlue
          ? `Siap merakit kalimat dari <strong>${userWords.length}</strong> kosakata pilihanmu (+ kata dasar otomatis, ${tplCount} pola aktif).`
          : `Siap merakit kalimat <strong>murni dari ${userWords.length} kosakata pilihanmu</strong> (tanpa kata dasar tambahan, ${tplCount} pola aktif).`;
      }
      if (beginBtn) beginBtn.disabled = false;
    }
  }

  function openVsSetup() {
    closeCategoryPreview();
    syncVsSetupUI();
    showView("view-sentence-setup");
  }

  function syncVsSetupUI() {
    document.querySelectorAll("#vs-mode-toggle .vq-mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vsMode === vs.mode);
    });
    document.querySelectorAll("#vs-script-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vsScript === vs.scriptMode);
    });
    document.querySelectorAll("#vs-particle-style-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vsPstyle === vs.particleStyle);
    });
    document.querySelectorAll("#vs-glue-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", (b.dataset.vsGlue === "on") === vs.useGlue);
    });
    document.querySelectorAll("#vs-input-toggle .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vsInput === vs.typingInput);
    });
    $("vs-particle-style-wrap")?.classList.toggle("hidden", vs.mode !== "particle");
    const showInputToggle = vs.mode === "typing" || (vs.mode === "particle" && vs.particleStyle === "type");
    $("vs-typing-input-wrap")?.classList.toggle("hidden", !showInputToggle);
    updateVsPoolInfo();
  }

  function startVsSession() {
    vs.history = [];
    vs.current = null;
    vs.answered = false;
    lastStatsMode = "sentence";
    const modeName =
      vs.mode === "particle" ? "Isi Partikel" : vs.mode === "scramble" ? "Susun Kalimat (SOV)" : "Ketik Kalimat";
    $("vs-badge").textContent = `Latihan Kalimat — ${modeName}`;
    showView("view-sentence-play");
    nextVsQuestion();
  }

  function speakCurrentVsSentence() {
    if (!vs.current) return;
    const text = vs.current.tokens.map((t) => t.kana).join("");
    speakJa(text);
  }

  function renderVsScrambleZones() {
    const ansZone = $("vs-scramble-answer");
    const poolZone = $("vs-scramble-pool");
    ansZone.innerHTML = vs.scramblePicked
      .map((item, idx) => `<button type="button" class="vs-word-chip ${item.isUser ? "is-user-word" : ""} ${item.isParticle ? "is-particle" : ""}" data-unpick="${idx}">${escapeHtml(item.text)}</button>`)
      .join("");
    poolZone.innerHTML = vs.scramblePool
      .map((item, idx) => `<button type="button" class="vs-word-chip ${item.isUser ? "is-user-word" : ""} ${item.isParticle ? "is-particle" : ""}" data-pick="${idx}">${escapeHtml(item.text)}</button>`)
      .join("");
    $("btn-vs-scramble-check").disabled = vs.scramblePool.length > 0 || vs.answered;
  }

  function nextVsQuestion() {
    const q = generateSmartSentence();
    if (!q) return;
    vs.current = q;
    vs.answered = false;
    vs.questionStartTime = performance.now();

    $("vs-count").textContent = vs.history.length + 1;
    $("vs-pattern-badge").textContent = q.pattern;
    $("vs-meaning-prompt").textContent = q.meaning;
    $("vs-romaji-hint").classList.add("hidden");
    $("vs-romaji-hint").textContent = q.tokens.map((t) => t.romaji).join(" ");
    $("vs-feedback").classList.add("hidden");
    $("vs-explanation").classList.add("hidden");
    $("btn-vs-next").classList.add("hidden");

    $("vs-particle-area").classList.toggle("hidden", vs.mode !== "particle");
    $("vs-scramble-area").classList.toggle("hidden", vs.mode !== "scramble");
    $("vs-typing-form").classList.toggle("hidden", vs.mode !== "typing");

    const displayEl = $("vs-sentence-display");
    if (vs.mode === "particle") {
      displayEl.innerHTML = q.tokens
        .map((t, i) =>
          i === q.blankIndex
            ? `<span class="vs-blank-slot" id="vs-blank-slot">?</span>`
            : `<span class="${t.isUser ? "vs-token-user" : ""}">${escapeHtml(t.text)}</span>`
        )
        .join("");
      const isType = vs.particleStyle === "type";
      $("vs-particle-choice-wrap")?.classList.toggle("hidden", isType);
      $("vs-particle-type-form")?.classList.toggle("hidden", !isType);
      if (isType) {
        const pInput = $("vs-particle-input");
        if (pInput) {
          pInput.value = "";
          pInput.focus();
        }
      } else {
        const correctP = q.tokens[q.blankIndex].text;
        const distractors = shuffle(VS_PARTICLE_OPTIONS.filter((p) => p !== correctP)).slice(0, 3);
        const choices = shuffle([correctP, ...distractors]);
        $("vs-particle-choices").innerHTML = choices
          .map((p) => `<button type="button" class="vs-choice-btn" data-p-choice="${p}">${p}</button>`)
          .join("");
      }
    }
      else if (vs.mode === "scramble") {
      displayEl.innerHTML = `<span style="font-size:0.95rem; color:var(--text-muted); font-weight:600;">Pola: ${escapeHtml(q.pattern)}</span>`;
      vs.scramblePicked = [];
      vs.scramblePool = shuffle(q.tokens.slice());
      renderVsScrambleZones();
    } else {
      displayEl.innerHTML = `<span style="font-size:0.95rem; color:var(--text-muted); font-weight:600;">Terjemahkan ke bahasa Jepang (${vs.typingInput === "kana" ? "Kana" : "Romaji"})</span>`;
      const input = $("vs-typing-input");
      input.value = "";
      input.focus();
    }
  }

  function showVsResult(isCorrect, userAnswerText) {
    vs.answered = true;
    const q = vs.current;
    const fullJa = q.tokens.map((t) => t.text).join(" ");
    const fullKana = q.tokens.map((t) => t.kana).join("");
    const fullRomaji = q.tokens.map((t) => t.romaji).join(" ");
    const elapsed = (performance.now() - vs.questionStartTime) / 1000;

    vs.history.push({
      kana: fullKana,
      kanji: "",
      romaji: fullRomaji,
      id: q.meaning,
      en: q.pattern,
      userAnswer: userAnswerText,
      correct: isCorrect,
      time: elapsed,
    });

    const fb = $("vs-feedback");
    fb.className = `vq-feedback ${isCorrect ? "is-correct" : "is-wrong"}`;
    fb.textContent = isCorrect
      ? `Benar! ${fullJa}`
      : `Kurang tepat. Jawaban benar: ${fullJa}`;
    fb.classList.remove("hidden");

    $("vs-romaji-hint").classList.remove("hidden");
    const exp = $("vs-explanation");
    exp.innerHTML = `<strong>Penjelasan:</strong> ${escapeHtml(q.explanation)}`;
    exp.classList.remove("hidden");

    $("btn-vs-next").classList.remove("hidden");
    speakCurrentVsSentence();
  }

  function bindSentenceEvents() {
    $("btn-vs-setup-back")?.addEventListener("click", () => showView("view-vocab-setup"));
    $("vs-mode-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".vq-mode-btn");
      if (!btn) return;
      vs.mode = btn.dataset.vsMode;
      syncVsSetupUI();
    });
    $("vs-script-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vs.scriptMode = btn.dataset.vsScript;
      syncVsSetupUI();
    });
    $("vs-particle-style-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vs.particleStyle = btn.dataset.vsPstyle;
      syncVsSetupUI();
    });
    $("vs-particle-type-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (vs.answered) {
        nextVsQuestion();
        return;
      }
      const raw = ($("vs-particle-input")?.value || "").trim().toLowerCase();
      if (!raw || !vs.current) return;
      const correctP = vs.current.tokens[vs.current.blankIndex].text;
      const aliasMap = { wa: "は", ha: "は", ga: "が", o: "を", wo: "を", ni: "に", de: "で", e: "へ", he: "へ", no: "の", ka: "か", to: "と" };
      const normalized = aliasMap[raw] || katakanaToHiragana(convertRomajiToKana(raw, "hira"));
      const slot = $("vs-blank-slot");
      if (slot) slot.textContent = normalized;
      showVsResult(normalized === correctP, raw);
    });
    $("vs-glue-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vs.useGlue = btn.dataset.vsGlue === "on";
      syncVsSetupUI();
    });
    $("vs-input-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      vs.typingInput = btn.dataset.vsInput;
      syncVsSetupUI();
    });
    $("btn-vs-begin")?.addEventListener("click", startVsSession);
    $("btn-vs-speak")?.addEventListener("click", speakCurrentVsSentence);
    $("btn-vs-finish")?.addEventListener("click", () => {
      renderStats();
      showView("view-stats");
    });
    $("btn-vs-next")?.addEventListener("click", nextVsQuestion);

    $("vs-particle-choices")?.addEventListener("click", (e) => {
      if (vs.answered) return;
      const btn = e.target.closest("[data-p-choice]");
      if (!btn) return;
      const picked = btn.dataset.pChoice;
      const correct = vs.current.tokens[vs.current.blankIndex].text;
      const isOk = picked === correct;
      const slot = $("vs-blank-slot");
      if (slot) slot.textContent = picked;
      $("vs-particle-choices").querySelectorAll(".vs-choice-btn").forEach((b) => {
        b.disabled = true;
        if (b.dataset.pChoice === correct) b.classList.add("is-correct");
        else if (b === btn && !isOk) b.classList.add("is-wrong");
      });
      showVsResult(isOk, picked);
    });

    $("vs-scramble-pool")?.addEventListener("click", (e) => {
      if (vs.answered) return;
      const btn = e.target.closest("[data-pick]");
      if (!btn) return;
      const idx = Number(btn.dataset.pick);
      const [item] = vs.scramblePool.splice(idx, 1);
      if (item) vs.scramblePicked.push(item);
      renderVsScrambleZones();
    });
    $("vs-scramble-answer")?.addEventListener("click", (e) => {
      if (vs.answered) return;
      const btn = e.target.closest("[data-unpick]");
      if (!btn) return;
      const idx = Number(btn.dataset.unpick);
      const [item] = vs.scramblePicked.splice(idx, 1);
      if (item) vs.scramblePool.push(item);
      renderVsScrambleZones();
    });
    $("btn-vs-scramble-reset")?.addEventListener("click", () => {
      if (vs.answered) return;
      vs.scramblePool = [...vs.scramblePool, ...vs.scramblePicked];
      vs.scramblePicked = [];
      renderVsScrambleZones();
    });
    $("btn-vs-scramble-check")?.addEventListener("click", () => {
      if (vs.answered || !vs.current) return;
      const userText = vs.scramblePicked.map((t) => t.kana).join("");
      const targetText = vs.current.tokens.map((t) => t.kana).join("");
      showVsResult(userText === targetText, vs.scramblePicked.map((t) => t.text).join(" "));
    });

    $("vs-typing-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (vs.answered) {
        nextVsQuestion();
        return;
      }
      const raw = ($("vs-typing-input")?.value || "").trim();
      if (!raw || !vs.current) return;
      const cleanUser = katakanaToHiragana(normalizeText(convertRomajiToKana(raw, "hira")));
      const cleanTarget = katakanaToHiragana(normalizeText(vs.current.tokens.map((t) => t.kana).join("")));
      showVsResult(cleanUser === cleanTarget, raw);
    });
  }
  bindSentenceEvents();

  init();
})();