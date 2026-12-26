// ==========================================
// DATA KATAKANA LENGKAP (104 HURUF)
// ==========================================
const KATAKANA_GROUPS = [
  {
    id: "seion",
    title: "Katakana Dasar (Seion - 46 Huruf)",
    rows: [
      { id: "a",  label: "Baris A",  chars: [["ア","a"], ["イ","i"], ["ウ","u"], ["エ","e"], ["オ","o"]] },
      { id: "ka", label: "Baris Ka", chars: [["カ","ka"], ["キ","ki"], ["ク","ku"], ["ケ","ke"], ["コ","ko"]] },
      { id: "sa", label: "Baris Sa", chars: [["サ","sa"], ["シ","shi",["si"]], ["ス","su"], ["セ","se"], ["ソ","so"]] },
      { id: "ta", label: "Baris Ta", chars: [["タ","ta"], ["チ","chi",["ti"]], ["ツ","tsu",["tu"]], ["テ","te"], ["ト","to"]] },
      { id: "na", label: "Baris Na", chars: [["ナ","na"], ["ニ","ni"], ["ヌ","nu"], ["ネ","ne"], ["ノ","no"]] },
      { id: "ha", label: "Baris Ha", chars: [["ハ","ha"], ["ヒ","hi"], ["フ","fu",["hu"]], ["ヘ","he"], ["ホ","ho"]] },
      { id: "ma", label: "Baris Ma", chars: [["マ","ma"], ["ミ","mi"], ["ム","mu"], ["メ","me"], ["モ","mo"]] },
      { id: "ya", label: "Baris Ya", chars: [["ヤ","ya"], ["ユ","yu"], ["ヨ","yo"]] },
      { id: "ra", label: "Baris Ra", chars: [["ラ","ra"], ["リ","ri"], ["ル","ru"], ["レ","re"], ["ロ","ro"]] },
      { id: "wa", label: "Baris Wa / N", chars: [["ワ","wa"], ["ヲ","wo",["o"]], ["ン","n",["nn","n'","xn"]]] }
    ]
  },
  {
    id: "dakuten",
    title: "Dakuten & Handakuten (25 Huruf)",
    rows: [
      { id: "ga", label: "Baris Ga", chars: [["ガ","ga"], ["ギ","gi"], ["グ","gu"], ["ゲ","ge"], ["ゴ","go"]] },
      { id: "za", label: "Baris Za", chars: [["ザ","za"], ["ジ","ji",["zi"]], ["ズ","zu"], ["ゼ","ze"], ["ゾ","zo"]] },
      { id: "da", label: "Baris Da", chars: [["ダ","da"], ["ヂ","ji",["di","zi","dji"]], ["ヅ","zu",["du","dzu"]], ["デ","de"], ["ド","do"]] },
      { id: "ba", label: "Baris Ba", chars: [["バ","ba"], ["ビ","bi"], ["ブ","bu"], ["ベ","be"], ["ボ","bo"]] },
      { id: "pa", label: "Baris Pa", chars: [["パ","pa"], ["ピ","pi"], ["プ","pu"], ["ペ","pe"], ["ポ","po"]] }
    ]
  },
  {
    id: "yoon",
    title: "Yoon / Kombinasi (33 Huruf)",
    rows: [
      { id: "kya", label: "Baris Kya", chars: [["キャ","kya"], ["キュ","kyu"], ["キョ","kyo"]] },
      { id: "sha", label: "Baris Sha", chars: [["シャ","sha",["sya","shya"]], ["シュ","shu",["syu","shyu"]], ["ショ","sho",["syo","shyo"]]] },
      { id: "cha", label: "Baris Cha", chars: [["チャ","cha",["tya","cya","chya"]], ["チュ","chu",["tyu","cyu","chyu"]], ["チョ","cho",["tyo","cyo","chyo"]]] },
      { id: "nya", label: "Baris Nya", chars: [["ニャ","nya"], ["ニュ","nyu"], ["ニョ","nyo"]] },
      { id: "hya", label: "Baris Hya", chars: [["ヒャ","hya"], ["ヒュ","hyu"], ["ヒョ","hyo"]] },
      { id: "mya", label: "Baris Mya", chars: [["ミャ","mya"], ["ミュ","myu"], ["ミョ","myo"]] },
      { id: "rya", label: "Baris Rya", chars: [["リャ","rya"], ["リュ","ryu"], ["リョ","ryo"]] },
      { id: "gya", label: "Baris Gya", chars: [["ギャ","gya"], ["ギュ","gyu"], ["ギョ","gyo"]] },
      { id: "ja",  label: "Baris Ja",  chars: [["ジャ","ja",["zya","jya"]], ["ジュ","ju",["zyu","jyu"]], ["ジョ","jo",["zyo","jyo"]]] },
      { id: "bya", label: "Baris Bya", chars: [["ビャ","bya"], ["ビュ","byu"], ["ビョ","byo"]] },
      { id: "pya", label: "Baris Pya", chars: [["ピャ","pya"], ["ピュ","pyu"], ["ピョ","pyo"]] }
    ]
  }
];

// ==========================================
// KONVERSI ROMAJI -> KATAKANA LANGSUNG
// ==========================================
const EXTRA_KATAKANA_MAP = [
  ["-", "ー"],
  ["fa", "ファ"], ["fi", "フィ"], ["fe", "フェ"], ["fo", "フォ"],
  ["va", "ヴァ"], ["vi", "ヴィ"], ["vu", "ヴ"], ["ve", "ヴェ"], ["vo", "ヴォ"],
  ["wi", "ウィ"], ["we", "ウェ"],
  ["she", "シェ"], ["je", "ジェ"], ["che", "チェ"],
  ["thi", "ティ"], ["dhi", "ディ"], ["twu", "トゥ"], ["dwu", "ドゥ"]
];

const ROMAJI_TO_KANA_ENTRIES = (() => {
  const map = new Map();
  for (const [romaji, kana] of EXTRA_KATAKANA_MAP) {
    map.set(romaji, kana);
  }
  for (const group of KATAKANA_GROUPS) {
    for (const row of group.rows) {
      for (const item of row.chars) {
        const kana = item[0];
        const primary = item[1];
        const aliases = item[2] || [];
        if (primary !== "n" && !map.has(primary)) {
          map.set(primary, kana);
        }
        for (const al of aliases) {
          if (al === "nn") {
            map.set("nn", "ン");
          } else if (al !== "o" && !map.has(al)) {
            map.set(al, kana);
          }
        }
      }
    }
  }
  return Array.from(map.entries()).sort((a, b) => b[0].length - a[0].length);
})();

function convertRomajiToKatakana(raw) {
  const s = raw.toLowerCase();
  let out = "";
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    const next = s[i + 1];

    // Konsonan ganda -> ッ (kecuali n)
    if (next && ch === next && /[bcdfghjklmpqrstvwxz]/.test(ch)) {
      out += "ッ";
      i += 1;
      continue;
    }

    const rest = s.slice(i);
    let matched = false;

    for (const [romaji, kana] of ROMAJI_TO_KANA_ENTRIES) {
      if (rest.startsWith(romaji)) {
        out += kana;
        i += romaji.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      if (ch === "n" && next && !/[aeiouyn]/.test(next)) {
        out += "ン";
      } else {
        out += ch;
      }
      i += 1;
    }
  }

  return out;
}

// ==========================================
// IME CANDIDATE PICKER (ji/zi, zu)
// ==========================================
const AMBIGUOUS_ROMAJI_MAP = {
  ji: ["ジ", "ヂ"],
  zi: ["ジ", "ヂ"],
  zu: ["ズ", "ヅ"]
};

let activePicker = null; // { inputEl, el, romaji, options, charIndex }

function ensurePickerUI(inputEl) {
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

function hideKanaPicker() {
  if (activePicker && activePicker.el) {
    activePicker.el.classList.add("hidden");
  }
  activePicker = null;
}

function showKanaPicker(inputEl, romajiKey, options, charIndex) {
  const pickerEl = ensurePickerUI(inputEl);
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
  activePicker = { inputEl, el: pickerEl, romaji: romajiKey, options, charIndex };

  pickerEl.querySelectorAll(".kana-picker-btn").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      applyKanaPickerChoice(Number(btn.dataset.pickIdx));
    });
  });
}

function applyKanaPickerChoice(idx) {
  if (!activePicker) return false;
  const { inputEl, options, charIndex } = activePicker;
  const chosen = options[idx];
  if (!chosen) return false;

  const val = inputEl.value;
  if (charIndex >= 0 && charIndex < val.length) {
    inputEl.value = val.slice(0, charIndex) + chosen + val.slice(charIndex + 1);
  }
  hideKanaPicker();
  inputEl.focus();
  return true;
}

function handleLiveKanaInput(inputEl, allowConvert = true) {
  const isKanaMode = state.inputMode === "hiragana" || state.inputMode === "katakana";
  if (!allowConvert || !isKanaMode) {
    hideKanaPicker();
    return;
  }

  const beforeRaw = inputEl.value;
  const lowerBefore = beforeRaw.toLowerCase();

  // Cek apakah akhir ketikan adalah romaji ambigu (ji/zi/zu) dan BUKAN dji/dzu
  let matchedAmbiguous = null;
  if (lowerBefore.endsWith("ji") && !lowerBefore.endsWith("dji")) matchedAmbiguous = "ji";
  else if (lowerBefore.endsWith("zi") && !lowerBefore.endsWith("dzi")) matchedAmbiguous = "zi";
  else if (lowerBefore.endsWith("zu") && !lowerBefore.endsWith("dzu")) matchedAmbiguous = "zu";

  const converted =
    state.inputMode === "katakana"
      ? convertRomajiToKatakana(beforeRaw)
      : convertRomajiToHiragana(beforeRaw);

  if (converted !== beforeRaw) {
    inputEl.value = converted;
  }

  if (matchedAmbiguous && AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous]) {
    const charIndex = inputEl.value.length - 1;
    showKanaPicker(inputEl, matchedAmbiguous, AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous], charIndex);
  } else if (activePicker && activePicker.inputEl === inputEl) {
    // Jika user lanjut mengetik huruf lain, tutup picker (pakai pilihan default)
    hideKanaPicker();
  }
}

// ==========================================
// GOOGLE VOICE (TTS) + FALLBACK WEB SPEECH
// ==========================================
let currentAudio = null;

function speakKana(kana) {
  if (!kana) return;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(kana)}&tl=ja&client=tw-ob`;
  const audio = new Audio(url);
  currentAudio = audio;

  audio.play().catch(() => {
    if ("speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(kana);
      utter.lang = "ja-JP";
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }
  });
}

// ==========================================
// STATE APLIKASI
// ==========================================
const state = {
  view: "home",
  selectedRowIds: new Set(["a"]),
  orderMode: "random",
  inputMode: "romaji",
  pool: [],

  // Test 1
  t1Index: 0,
  t1Current: null,
  t1ShowRomaji: true,
  t1StepCount: 0,

  // Test 2
  t2LenMode: "fixed", // "fixed" | "random"
  t2Length: 1,
  t2MinLen: 1,
  t2MaxLen: 3,
  t2CurrentLength: 1,
  t2Current: null,
  t2History: [],

  // Test 3
  t3Mode: "type",
  t3BoxCount: 4,
  t3Current: null,
  t3History: [],

  // Boost soal salah (maks 10x muncul dengan rate tinggi)
  boostMap: {},
  recentQueue: [],
  lastPickWasBoost: false,
  // Stats
  statsSource: "Test 2",
  activeHistory: [],
  statsFilter: "all",
  questionStartTime: 0
};

// ==========================================
// ELEMEN DOM
// ==========================================
const views = {
  home: document.getElementById("view-home"),
  test1: document.getElementById("view-test1"),
  test2: document.getElementById("view-test2"),
  test3: document.getElementById("view-test3"),
  stats: document.getElementById("view-stats")
};

const elGroups = document.getElementById("hiragana-groups");
const elSelectedRowsCount = document.getElementById("selected-rows-count");
const elSelectedCharsCount = document.getElementById("selected-chars-count");
const btnStartTest1 = document.getElementById("btn-start-test1");
const btnStartTest2 = document.getElementById("btn-start-test2");
const btnStartTest3 = document.getElementById("btn-start-test3");

const elHomeT3BoxSetting = document.getElementById("home-t3-box-setting");
const elHomeT3BoxCount = document.getElementById("home-t3-box-count");
const elTest3BoxCount = document.getElementById("test3-box-count");
const elHomeT2LenFixedSetting = document.getElementById("home-t2-len-fixed-setting");
const elHomeT2LenRangeSetting = document.getElementById("home-t2-len-range-setting");
const elHomeT2LenFixed = document.getElementById("home-t2-len-fixed");
const elHomeT2LenMin = document.getElementById("home-t2-len-min");
const elHomeT2LenMax = document.getElementById("home-t2-len-max");


// Test 1 DOM
const elT1Stage = document.getElementById("t1-stage");
const elT1Char = document.getElementById("t1-char");
const elT1Romaji = document.getElementById("t1-romaji");
const elT1Counter = document.getElementById("t1-counter");
const btnT1Romaji = document.getElementById("btn-t1-romaji");
const btnT1Speak = document.getElementById("btn-t1-speak");
const btnT1Next = document.getElementById("btn-t1-next");

// Test 2 DOM
const elT2Char = document.getElementById("t2-char");
const elT2Count = document.getElementById("t2-count");
const elT2Form = document.getElementById("t2-form");
const elT2Input = document.getElementById("t2-input");
const elT2ShortcutPanel = document.getElementById("t2-shortcut-panel");
const elT2ShortcutHint = document.getElementById("t2-shortcut-hint");
const elT2ShortcutKeys = document.getElementById("t2-shortcut-keys");
const elT2HintShortcuts = document.getElementById("t2-hint-shortcuts");

// Test 3 DOM
const elT3Count = document.getElementById("t3-count");
const btnT3Play = document.getElementById("btn-t3-play");
const elT3Form = document.getElementById("t3-form");
const elT3Input = document.getElementById("t3-input");
const elT3Boxes = document.getElementById("t3-boxes");
const elT3InputToggle = document.getElementById("test3-input-toggle");
const elT3HintMode = document.getElementById("t3-hint-mode");

// Stats DOM
const elStatsTitle = document.getElementById("stats-title");
const elStatTotal = document.getElementById("stat-total");
const elStatCorrect = document.getElementById("stat-correct");
const elStatWrong = document.getElementById("stat-wrong");
const elStatAccuracy = document.getElementById("stat-accuracy");
const elStatAvgTime = document.getElementById("stat-avg-time");
const elStatGradeCard = document.getElementById("stat-grade-card");
const elStatGrade = document.getElementById("stat-grade");
const elStatGradeLabel = document.getElementById("stat-grade-label");
const elStatMotivation = document.getElementById("stat-motivation");
const elHistoryList = document.getElementById("history-list");

// ==========================================
// HELPER & RENDER HOME
// ==========================================
function buildPool() {
  const result = [];
  for (const group of KATAKANA_GROUPS) {
    for (const row of group.rows) {
      if (state.selectedRowIds.has(row.id)) {
        for (const item of row.chars) {
          result.push({
            kana: item[0],
            romaji: item[1],
            aliases: item[2] || []
          });
        }
      }
    }
  }
  return result;
}

const BOOST_MAX_APPEAR = 10;
const BOOST_WEIGHT = 5; // 5x lebih sering muncul dibanding soal normal
const COOLDOWN_STEPS = 10; // Jarak minimal sebelum huruf yang sama boleh muncul lagi

function getBoostKey(item) {
  return `${item.kana}__${item.romaji}`;
}

function recordBoostResult(item, isCorrect) {
  if (!item) return;
  const key = getBoostKey(item);
  if (!isCorrect) {
    state.boostMap[key] = BOOST_MAX_APPEAR;
  }
}

function getEffectiveCooldown(poolLength) {
  if (poolLength <= 1) return 0;
  return Math.min(COOLDOWN_STEPS, poolLength - 1);
}

function updateBoostBadge(targetEl, isBoost, remaining = 0) {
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

function getRandomChar(pool, prevChar, useBoost = false) {
  state.lastPickWasBoost = false;
  if (pool.length === 1) return pool[0];

  const cooldownLen = getEffectiveCooldown(pool.length);
  const recentSet = new Set(state.recentQueue.slice(-cooldownLen));

  const list = pool.filter((item) => {
    const key = getBoostKey(item);
    // Tidak boleh persis sama dengan soal sebelumnya
    if (prevChar && item.kana === prevChar.kana) return false;
    // Pengecualian cooldown untuk soal boost
    if (useBoost && state.boostMap[key] > 0) return true;
    // Nonaktifkan peluang jika masih dalam masa cooldown 10 soal
    return !recentSet.has(key);
  });

  const candidates =
    list.length > 0
      ? list
      : prevChar
      ? pool.filter((item) => item.kana !== prevChar.kana)
      : pool;

  let chosen;
  if (!useBoost) {
    chosen = candidates[Math.floor(Math.random() * candidates.length)];
  } else {
    let totalWeight = 0;
    const weights = candidates.map((item) => {
      const key = getBoostKey(item);
      const w = state.boostMap[key] > 0 ? BOOST_WEIGHT : 1;
      totalWeight += w;
      return w;
    });

    let rand = Math.random() * totalWeight;
    chosen = candidates[candidates.length - 1];
    for (let i = 0; i < candidates.length; i++) {
      rand -= weights[i];
      if (rand <= 0) {
        chosen = candidates[i];
        break;
      }
    }

    const chosenKey = getBoostKey(chosen);
    if (state.boostMap[chosenKey] > 0) {
      state.lastPickWasBoost = true;
      state.boostMap[chosenKey] -= 1;
      if (state.boostMap[chosenKey] <= 0) {
        delete state.boostMap[chosenKey];
      }
    }
  }

  // Simpan ke antrean cooldown
  const chosenKey = getBoostKey(chosen);
  state.recentQueue.push(chosenKey);
  if (state.recentQueue.length > COOLDOWN_STEPS) {
    state.recentQueue.shift();
  }

  return chosen;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function switchView(name) {
  state.view = name;
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  window.scrollTo(0, 0);
}

function getMaxBoxCount() {
  const poolLen = buildPool().length;
  const maxByRows = state.selectedRowIds.size > 2 ? 10 : 5;
  return Math.max(2, Math.min(maxByRows, poolLen || maxByRows));
}

function syncBoxCountSelects() {
  const maxCount = getMaxBoxCount();
  if (state.t3BoxCount > maxCount) state.t3BoxCount = maxCount;
  if (state.t3BoxCount < 2) state.t3BoxCount = 2;

  [elHomeT3BoxCount, elTest3BoxCount].forEach((sel) => {
    sel.innerHTML = "";
    for (let i = 2; i <= maxCount; i++) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `${i} Kotak`;
      if (i === state.t3BoxCount) opt.selected = true;
      sel.appendChild(opt);
    }
  });
}

function renderGroups() {
  elGroups.innerHTML = "";

  for (const group of KATAKANA_GROUPS) {
    const block = document.createElement("div");
    block.className = "group-block";

    const title = document.createElement("div");
    title.className = "group-title";
    title.textContent = group.title;
    block.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "rows-grid";

    for (const row of group.rows) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "row-card" + (state.selectedRowIds.has(row.id) ? " selected" : "");
      card.dataset.rowId = row.id;

      const preview = row.chars.map((c) => c[0]).join(" ");
      card.innerHTML = `
        <div class="row-card-top">
          <span class="row-name">${row.label}</span>
          <span class="row-count">${row.chars.length}</span>
        </div>
        <div class="row-preview">${preview}</div>
      `;

      card.addEventListener("click", () => {
        if (state.selectedRowIds.has(row.id)) {
          state.selectedRowIds.delete(row.id);
          card.classList.remove("selected");
        } else {
          state.selectedRowIds.add(row.id);
          card.classList.add("selected");
        }
        updateSelectionSummary();
      });

      grid.appendChild(card);
    }

    block.appendChild(grid);
    elGroups.appendChild(block);
  }

  updateSelectionSummary();
}

function updateSelectionSummary() {
  const pool = buildPool();
  elSelectedRowsCount.textContent = state.selectedRowIds.size;
  elSelectedCharsCount.textContent = pool.length;

  const isDisabled = pool.length === 0;
  btnStartTest1.disabled = isDisabled;
  btnStartTest2.disabled = isDisabled;
  btnStartTest3.disabled = isDisabled;

  syncBoxCountSelects();
}

function applyPreset(preset) {
  state.selectedRowIds.clear();
  if (preset !== "clear") {
    for (const group of KATAKANA_GROUPS) {
      if (preset === "all" || group.id === preset) {
        for (const row of group.rows) {
          state.selectedRowIds.add(row.id);
        }
      }
    }
  }
  renderGroups();
}

function setOrderMode(mode) {
  state.orderMode = mode;
  document.querySelectorAll("#home-order-toggle .seg-btn, #test1-order-toggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
}

function setInputMode(mode) {
  state.inputMode = mode;
  document.querySelectorAll(".input-mode-toggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.inputMode === mode);
  });

  const placeholder = mode === "katakana" ? "Ketik romaji -> katakana (- = ー)..." : "Ketik romaji...";
  elT2Input.placeholder = placeholder;
  elT3Input.placeholder = placeholder;

  if (mode === "katakana") {
    handleLiveKanaInput(elT2Input, true);
    handleLiveKanaInput(elT3Input, true);
  }
}

function setT3Mode(mode) {
  state.t3Mode = mode;
  document.querySelectorAll(".t3-mode-toggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.t3Mode === mode);
  });

  const isBoxes = mode === "boxes";
  elHomeT3BoxSetting.classList.toggle("hidden", !isBoxes);
  elTest3BoxCount.classList.toggle("hidden", !isBoxes);
  elT3InputToggle.classList.toggle("hidden", isBoxes);
  elT3Form.classList.toggle("hidden", isBoxes);
  elT3Boxes.classList.toggle("hidden", !isBoxes);

  elT3HintMode.innerHTML = isBoxes
    ? `Klik kotak katakana yang benar`
    : `<kbd>Enter</kbd> Kirim &amp; lanjut`;

  if (state.view === "test3" && state.t3Current) {
    if (isBoxes) {
      renderTest3Boxes();
      if (document.activeElement) document.activeElement.blur();
    } else {
      elT3Input.focus();
    }
  }
}

const HOMOPHONE_KANA_MAP = {
  "ジ": ["ヂ"],
  "ヂ": ["ジ"],
  "ズ": ["ヅ"],
  "ヅ": ["ズ"]
};

const IME_HINT_MAP = {
  "ヂ": "di",
  "ヅ": "du",
  "ヲ": "wo"
};

function getExpectedDisplay(target) {
  if (state.inputMode === "katakana") {
    const imeHint = IME_HINT_MAP[target.kana];
    return imeHint
      ? `${target.kana} (ketik: ${imeHint})`
      : `${target.kana} (${target.romaji})`;
  }
  return target.romaji;
}

function evaluateTypedAnswer(typedRaw, target, allowHomophone = false) {
  const typed = typedRaw.trim().toLowerCase();

  if (state.inputMode === "katakana") {
    const normalized = convertRomajiToKatakana(typed);
    if (normalized === target.kana || typed === target.kana) return true;
    if (allowHomophone && HOMOPHONE_KANA_MAP[target.kana]) {
      return HOMOPHONE_KANA_MAP[target.kana].includes(normalized);
    }
    return false;
  }

  const accepted = [target.romaji, ...(target.aliases || [])];
  if (accepted.includes(typed)) return true;

  if (target.kana) {
    const typedAsKana = convertRomajiToKatakana(typed);
    if (typedAsKana === target.kana) return true;
    if (allowHomophone && HOMOPHONE_KANA_MAP[target.kana]) {
      return HOMOPHONE_KANA_MAP[target.kana].includes(typedAsKana);
    }
  }

  return false;
}

// ==========================================
// TEST 1: FLASHCARD 0ms
// ==========================================
function startTest1() {
  state.pool = buildPool();
  if (state.pool.length === 0) return;

  state.t1Index = 0;
  state.t1Current = null;
  state.t1ShowRomaji = true;
  state.t1StepCount = 0;
  state.recentQueue = [];

  updateRomajiUI();
  switchView("test1");
  nextTest1Char();

  if (document.activeElement) document.activeElement.blur();
}

function nextTest1Char() {
  if (state.orderMode === "random") {
    state.t1Current = getRandomChar(state.pool, state.t1Current);
  } else {
    state.t1Current = state.pool[state.t1Index % state.pool.length];
    state.t1Index = (state.t1Index + 1) % state.pool.length;
  }

  state.t1StepCount++;
  elT1Char.textContent = state.t1Current.kana;
  const aliases = state.t1Current.aliases || [];
  elT1Romaji.textContent = aliases.length > 0
    ? `${state.t1Current.romaji} (${aliases.join(" / ")})`
    : state.t1Current.romaji;
  elT1Counter.textContent = `Huruf ke-${state.t1StepCount}`;
}

function toggleTest1Romaji() {
  state.t1ShowRomaji = !state.t1ShowRomaji;
  updateRomajiUI();
}

function updateRomajiUI() {
  elT1Romaji.classList.toggle("hidden", !state.t1ShowRomaji);
  btnT1Romaji.textContent = `Romaji: ${state.t1ShowRomaji ? "ON" : "OFF"} (1)`;
}

// ==========================================
// TEST 2: KUIS KETIK LOOP (PANJANG 1-6) + SHORTCUT 1-5
// ==========================================
function buildTest2Sequence(length) {
  if (length <= 1) {
    return getRandomChar(state.pool, state.t2Current, true);
  }

  const displayRomajiMap = {
    "ぢ": "di",
    "づ": "du",
    "ヂ": "di",
    "ヅ": "du"
  };

  let kana = "";
  let romaji = "";
  let prevChar = null;

  for (let i = 0; i < length; i++) {
    const picked = getRandomChar(state.pool, prevChar, false);
    prevChar = picked;
    kana += picked.kana;
    romaji += displayRomajiMap[picked.kana] || picked.romaji;
  }

  state.lastPickWasBoost = false;
  return { kana, romaji, aliases: [] };
}


function getNextTest2Length() {
  if (state.t2LenMode === "random") {
    const min = Math.min(state.t2MinLen, state.t2MaxLen);
    const max = Math.max(state.t2MinLen, state.t2MaxLen);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  return state.t2Length;
}

function setT2LenMode(mode) {
  state.t2LenMode = mode;
  document.querySelectorAll("#home-t2-len-mode-toggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.t2LenMode === mode);
  });
  const isRandom = mode === "random";
  if (elHomeT2LenFixedSetting) elHomeT2LenFixedSetting.classList.toggle("hidden", isRandom);
  if (elHomeT2LenRangeSetting) elHomeT2LenRangeSetting.classList.toggle("hidden", !isRandom);
}

function startTest2() {
  state.pool = buildPool();
  if (state.pool.length === 0) return;

  state.t2History = [];
  state.t2Current = null;
  state.boostMap = {};
  state.recentQueue = [];

  updateTest2ShortcutUI();
  switchView("test2");
  nextTest2Char();
}

function updateTest2ShortcutUI() {
  const isFixedSingle = state.t2LenMode === "fixed" && state.t2Length === 1;
  const canUseShortcuts = isFixedSingle && state.selectedRowIds.size === 1 && state.pool.length <= 5;
  elT2ShortcutPanel.classList.toggle("hidden", !canUseShortcuts);
  elT2HintShortcuts.classList.toggle("hidden", !canUseShortcuts);

  if (!canUseShortcuts) return;

  elT2ShortcutHint.textContent = "Jawab cepat (ketuk tombol, atau tekan 1-5 di luar kolom input):";
  elT2ShortcutKeys.innerHTML = state.pool
    .map(
      (item, idx) => `
      <button type="button" class="shortcut-key-btn" data-shortcut-idx="${idx}">
        <span class="num-badge">${idx + 1}</span>
        <span>${item.romaji}</span>
      </button>
    `
    )
    .join("");

  elT2ShortcutKeys.querySelectorAll(".shortcut-key-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.shortcutIdx);
      submitTest2Shortcut(idx);
      btn.blur();
    });
  });
}

function nextTest2Char() {
  state.t2CurrentLength = getNextTest2Length();
  state.t2Current = buildTest2Sequence(state.t2CurrentLength);
  elT2Char.textContent = state.t2Current.kana;
  elT2Char.classList.toggle("multi-char", state.t2CurrentLength > 1);
  elT2Count.textContent = state.t2History.length + 1;

  if (state.t2CurrentLength === 1) {
    updateBoostBadge(elT2Count, state.lastPickWasBoost, state.boostMap[getBoostKey(state.t2Current)] || 0);
  } else {
    updateBoostBadge(elT2Count, false, 0);
  }

  hideKanaPicker();
  elT2Input.value = "";
  elT2Input.focus();
  state.questionStartTime = performance.now();
}

function submitTest2Answer() {
  const typed = elT2Input.value.trim();
  if (!typed) return;

  const isCorrect = evaluateTypedAnswer(typed, state.t2Current);
  const expectedDisplay = getExpectedDisplay(state.t2Current);
  const durationMs = state.questionStartTime > 0 ? Math.max(0, performance.now() - state.questionStartTime) : 0;

  if (state.t2CurrentLength === 1) {
    recordBoostResult(state.t2Current, isCorrect);
  }

  state.t2History.push({
    kana: state.t2Current.kana,
    expected: expectedDisplay,
    typed,
    isCorrect,
    durationMs
  });

  nextTest2Char();
}


function submitTest2Shortcut(idx) {
  if (state.t2Length !== 1 || state.selectedRowIds.size !== 1) return;
  const chosen = state.pool[idx];
  if (!chosen) return;

  const durationMs = state.questionStartTime > 0 ? Math.max(0, performance.now() - state.questionStartTime) : 0;
  const isCorrect = chosen.kana === state.t2Current.kana;
  recordBoostResult(state.t2Current, isCorrect);
  state.t2History.push({
    kana: state.t2Current.kana,
    expected: state.t2Current.romaji,
    typed: `[${idx + 1}] ${chosen.romaji}`,
    isCorrect,
    durationMs
  });

  nextTest2Char();
}

function finishTest2() {
  openStats("Test 2", state.t2History);
}

// ==========================================
// TEST 3: KUIS SUARA (MODE KETIK & KOTAK)
// ==========================================
function startTest3() {
  state.pool = buildPool();
  if (state.pool.length === 0) return;

  state.t3History = [];
  state.t3Current = null;
  state.boostMap = {};
  state.recentQueue = [];

  syncBoxCountSelects();
  setT3Mode(state.t3Mode);
  switchView("test3");
  nextTest3Char();
}

function nextTest3Char() {
  state.t3Current = getRandomChar(state.pool, state.t3Current, true);
  elT3Count.textContent = state.t3History.length + 1;
  updateBoostBadge(elT3Count, state.lastPickWasBoost, state.boostMap[getBoostKey(state.t3Current)] || 0);
  hideKanaPicker();
  elT3Input.value = "";

  if (state.t3Mode === "boxes") {
    renderTest3Boxes();
    if (document.activeElement) document.activeElement.blur();
  } else {
    elT3Input.focus();
  }

  speakKana(state.t3Current.kana);
  state.questionStartTime = performance.now();
}

function renderTest3Boxes() {
  const maxAllowed = Math.min(state.t3BoxCount, state.pool.length);
  const others = shuffleArray(state.pool.filter((item) => item.kana !== state.t3Current.kana));
  const options = shuffleArray([state.t3Current, ...others.slice(0, maxAllowed - 1)]);

  elT3Boxes.innerHTML = options
    .map(
      (item) => `
      <button type="button" class="choice-card" data-kana="${item.kana}">
        ${item.kana}
      </button>
    `
    )
    .join("");

  elT3Boxes.querySelectorAll(".choice-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      submitTest3BoxAnswer(btn.dataset.kana);
    });
  });
}

function submitTest3TypedAnswer() {
  const typed = elT3Input.value.trim();
  if (!typed) return;

  const isCorrect = evaluateTypedAnswer(typed, state.t3Current, true);
  const expectedDisplay = getExpectedDisplay(state.t3Current);

  const durationMs = state.questionStartTime > 0 ? Math.max(0, performance.now() - state.questionStartTime) : 0;

  recordBoostResult(state.t3Current, isCorrect);
  state.t3History.push({
    kana: state.t3Current.kana,
    expected: expectedDisplay,
    typed,
    isCorrect,
    durationMs
  });

  nextTest3Char();
}

function submitTest3BoxAnswer(chosenKana) {
  const durationMs = state.questionStartTime > 0 ? Math.max(0, performance.now() - state.questionStartTime) : 0;
  const isCorrect = chosenKana === state.t3Current.kana;

  recordBoostResult(state.t3Current, isCorrect);
  state.t3History.push({
    kana: state.t3Current.kana,
    expected: `${state.t3Current.kana} (${state.t3Current.romaji})`,
    typed: chosenKana,
    isCorrect,
    durationMs
  });

  nextTest3Char();
}

function finishTest3() {
  openStats("Test 3", state.t3History);
}

// ==========================================
// STATS VIEW (TEST 2 & TEST 3)
// ==========================================
function openStats(sourceLabel, historyArr) {
  state.statsSource = sourceLabel;
  state.activeHistory = historyArr;
  state.statsFilter = "all";

  elStatsTitle.textContent = `Statistik ${sourceLabel}`;
  document.querySelectorAll("#stats-filter .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === "all");
  });

  renderStats();
  switchView("stats");
  if (document.activeElement) document.activeElement.blur();
}

function getSpeedThresholds(sourceLabel) {
  if (sourceLabel === "Test 2") return { fast: 1.5, slow: 6.0 };
  if (sourceLabel === "Test 3") return { fast: 2.5, slow: 8.0 };
  return { fast: 2.0, slow: 7.0 };
}

function getSpeedScore(avgSec, sourceLabel) {
  const { fast, slow } = getSpeedThresholds(sourceLabel);
  if (avgSec <= fast) return 100;
  if (avgSec >= slow) return 0;
  return Math.round(((slow - avgSec) / (slow - fast)) * 100);
}

function getGradeInfo(accuracy, total, avgSec = null, sourceLabel = "") {
  if (total === 0) {
    return {
      grade: "-",
      label: "Belum Ada Nilai",
      cls: "grade-none",
      motivation: "Jawab minimal 1 soal untuk melihat nilai dan evaluasi."
    };
  }

  const hasTiming = typeof avgSec === "number" && Number.isFinite(avgSec);
  const speedScore = hasTiming ? getSpeedScore(avgSec, sourceLabel) : null;
  const finalScore = hasTiming
    ? Math.round(accuracy * 0.7 + speedScore * 0.3)
    : accuracy;

  let grade, label, cls, motivation;

  if (finalScore >= 90) {
    grade = "A";
    label = "Luar Biasa!";
    cls = "grade-a";
    motivation = "Akurasi dan kecepatanmu sama-sama mantap. Coba tambah baris baru!";
  } else if (finalScore >= 80) {
    grade = "B";
    label = "Bagus Sekali";
    cls = "grade-b";
    motivation = hasTiming && speedScore < 70 && accuracy >= 90
      ? "Akurasimu sudah tinggi! Tinggal latih refleks supaya lebih cepat."
      : "Sedikit lagi sempurna. Cek riwayat jawaban salah supaya makin mantap.";
  } else if (finalScore >= 70) {
    grade = "C";
    label = "Cukup Baik";
    cls = "grade-c";
    motivation = hasTiming && speedScore >= 80 && accuracy < 75
      ? "Kecepatanmu sudah bagus, tapi coba sedikit melambat agar lebih teliti."
      : "Sudah di jalur yang benar! Ulangi beberapa menit lagi biar makin refleks.";
  } else if (finalScore >= 60) {
    grade = "D";
    label = "Perlu Latihan Lagi";
    cls = "grade-d";
    motivation = "Jangan buru-buru. Fokus ke huruf yang sering tertukar di daftar bawah.";
  } else if (finalScore >= 40) {
    grade = "E";
    label = "Terus Semangat";
    cls = "grade-e";
    motivation = "Wajar masih keliru di awal. Coba kurangi jumlah baris atau pakai Flashcard dulu.";
  } else {
    grade = "F";
    label = "Ayo Mulai Pelan-pelan";
    cls = "grade-f";
    motivation = "Tidak masalah! Semua mulai dari sini. Latih 1 baris di Test 1 sampai hafal dulu.";
  }

  return { grade, label, cls, motivation, finalScore, speedScore };
}

function getSelectedRowNames(groups, selectedSet) {
  const names = [];
  for (const group of groups) {
    for (const row of group.rows) {
      if (selectedSet.has(row.id)) {
        names.push(row.label.replace(/^Baris\s+/i, ""));
      }
    }
  }
  return names;
}

function renderStatsRowsSummary() {
  let box = document.getElementById("stats-rows-summary");
  if (!box && elStatGradeCard && elStatGradeCard.parentNode) {
    box = document.createElement("div");
    box.id = "stats-rows-summary";
    box.className = "stats-rows-summary";
    elStatGradeCard.insertAdjacentElement("afterend", box);
  }
  if (!box) return;

  const rowNames = getSelectedRowNames(KATAKANA_GROUPS, state.selectedRowIds);
  const totalLabel = "Total huruf";
  const totalCount = state.pool.length;

  box.innerHTML = `
    <div class="srs-row">
      <span class="srs-tag srs-kata">Katakana (${rowNames.length})</span>
      <span class="srs-list">${rowNames.length ? rowNames.join(", ") : "-"}</span>
    </div>
    <div class="srs-meta">${totalLabel}: <strong>${totalCount}</strong></div>
  `;
}

function renderStats() {
  const total = state.activeHistory.length;
  const correct = state.activeHistory.filter((h) => h.isCorrect).length;
  const wrong = total - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  const timedItems = state.activeHistory.filter((h) => typeof h.durationMs === "number");
  const hasTiming = timedItems.length > 0;
  const avgSec = hasTiming
    ? timedItems.reduce((sum, h) => sum + h.durationMs, 0) / timedItems.length / 1000
    : null;

  elStatTotal.textContent = total;
  elStatCorrect.textContent = correct;
  elStatWrong.textContent = wrong;
  elStatAccuracy.textContent = `${accuracy}%`;
  elStatAvgTime.textContent = hasTiming ? `${avgSec.toFixed(1)}d` : "-";

  const info = getGradeInfo(accuracy, total, avgSec, state.statsSource);
  elStatGradeCard.className = `stats-grade-card ${info.cls}`;
  elStatGrade.textContent = info.grade;
  elStatGradeLabel.textContent = total > 0 ? `${info.label} (Skor ${info.finalScore})` : info.label;
  elStatMotivation.textContent = info.motivation;

  renderStatsRowsSummary();
  renderHistoryList();
}

function renderHistoryList() {
  const filtered = state.activeHistory
    .map((item, idx) => ({ ...item, num: idx + 1 }))
    .filter((item) => {
      if (state.statsFilter === "correct") return item.isCorrect;
      if (state.statsFilter === "wrong") return !item.isCorrect;
      return true;
    });

  if (filtered.length === 0) {
    elHistoryList.innerHTML = `<div class="empty-msg">Tidak ada data untuk filter ini.</div>`;
    return;
  }

  elHistoryList.innerHTML = filtered
    .map((item) => {
      const shortExpected = String(item.expected || "").replace(/.*\((?:ketik:\s*)?([^)]+)\).*/i, "$1");
      return `
      <div class="history-item ${item.isCorrect ? "correct" : "wrong"}">
        <span class="hist-num">#${item.num}</span>
        <span class="hist-kana">${item.kana}</span>
        <div class="hist-detail">
          <span class="hist-answer">${item.typed}</span>
          ${!item.isCorrect ? `<span class="hist-expected">&rarr; <strong>${shortExpected}</strong></span>` : ""}
        </div>
        <span class="hist-badge">${item.isCorrect ? "✓" : "✕"}</span>
      </div>
    `;
    })
    .join("");
}

// ==========================================
// EVENT LISTENERS
// ==========================================
document.querySelectorAll("#home-t2-len-mode-toggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setT2LenMode(btn.dataset.t2LenMode);
    btn.blur();
  });
});

if (elHomeT2LenFixed) {
  elHomeT2LenFixed.addEventListener("change", () => {
    state.t2Length = Number(elHomeT2LenFixed.value);
    elHomeT2LenFixed.blur();
  });
}

if (elHomeT2LenMin && elHomeT2LenMax) {
  elHomeT2LenMin.addEventListener("change", () => {
    state.t2MinLen = Number(elHomeT2LenMin.value);
    if (state.t2MinLen > state.t2MaxLen) {
      state.t2MaxLen = state.t2MinLen;
      elHomeT2LenMax.value = String(state.t2MaxLen);
    }
    elHomeT2LenMin.blur();
  });

  elHomeT2LenMax.addEventListener("change", () => {
    state.t2MaxLen = Number(elHomeT2LenMax.value);
    if (state.t2MaxLen < state.t2MinLen) {
      state.t2MinLen = state.t2MaxLen;
      elHomeT2LenMin.value = String(state.t2MinLen);
    }
    elHomeT2LenMax.blur();
  });
}


document.querySelectorAll(".quick-select .btn-chip").forEach((btn) => {
  btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
});

document.querySelectorAll("#home-order-toggle .seg-btn, #test1-order-toggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setOrderMode(btn.dataset.mode);
    btn.blur();
  });
});

document.querySelectorAll(".input-mode-toggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setInputMode(btn.dataset.inputMode);
    btn.blur();
    if (state.view === "test2") elT2Input.focus();
    if (state.view === "test3" && state.t3Mode === "type") elT3Input.focus();
  });
});

document.querySelectorAll(".t3-mode-toggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setT3Mode(btn.dataset.t3Mode);
    btn.blur();
  });
});

[elHomeT3BoxCount, elTest3BoxCount].forEach((sel) => {
  sel.addEventListener("change", () => {
    state.t3BoxCount = Number(sel.value);
    elHomeT3BoxCount.value = String(state.t3BoxCount);
    elTest3BoxCount.value = String(state.t3BoxCount);
    if (state.view === "test3" && state.t3Mode === "boxes" && state.t3Current) {
      renderTest3Boxes();
    }
    sel.blur();
  });
});

btnStartTest1.addEventListener("click", startTest1);
btnStartTest2.addEventListener("click", startTest2);
btnStartTest3.addEventListener("click", startTest3);

btnT1Romaji.addEventListener("click", () => {
  toggleTest1Romaji();
  btnT1Romaji.blur();
});

btnT1Speak.addEventListener("click", () => {
  speakKana(state.t1Current?.kana);
  btnT1Speak.blur();
});

// Tap stage atau tombol untuk lanjut di Test 1 (mobile-friendly)
elT1Stage.addEventListener("click", (e) => {
  if (e.target.closest("button")) return;
  nextTest1Char();
});

btnT1Next.addEventListener("click", () => {
  nextTest1Char();
  btnT1Next.blur();
});

btnT3Play.addEventListener("click", () => {
  speakKana(state.t3Current?.kana);
  btnT3Play.blur();
});

document.getElementById("btn-t1-exit").addEventListener("click", () => switchView("home"));
document.getElementById("btn-t2-finish").addEventListener("click", finishTest2);
document.getElementById("btn-t3-finish").addEventListener("click", finishTest3);
document.getElementById("btn-stats-home").addEventListener("click", () => switchView("home"));

// Form submits & live input
elT2Form.addEventListener("submit", (e) => {
  e.preventDefault();
  submitTest2Answer();
});

elT3Form.addEventListener("submit", (e) => {
  e.preventDefault();
  submitTest3TypedAnswer();
});

elT2Input.addEventListener("input", () => handleLiveKanaInput(elT2Input, true));
elT3Input.addEventListener("input", () => handleLiveKanaInput(elT3Input, true));

document.querySelectorAll("#stats-filter .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.statsFilter = btn.dataset.filter;
    document.querySelectorAll("#stats-filter .seg-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderHistoryList();
  });
});

// Keyboard Global
window.addEventListener("keydown", (e) => {
    if (activePicker && document.activeElement === activePicker.inputEl) {
    if (e.key === "1" || e.key === "2") {
      e.preventDefault();
      applyKanaPickerChoice(Number(e.key) - 1);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      hideKanaPicker();
      return;
    }
  }

  if (state.view === "test1") {
    if (e.key === "Enter") {
      e.preventDefault();
      nextTest1Char();
    } else if (e.key === "1") {
      e.preventDefault();
      toggleTest1Romaji();
    } else if (e.key === "2") {
      e.preventDefault();
      speakKana(state.t1Current?.kana);
    } else if (e.key === "Escape") {
      e.preventDefault();
      switchView("home");
    }
  } else if (state.view === "test2") {
    if (e.key === "Escape") {
      e.preventDefault();
      finishTest2();
      return;
    }

    const isInputFocused = document.activeElement === elT2Input;
    if (!isInputFocused && state.selectedRowIds.size === 1 && ["1", "2", "3", "4", "5"].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < state.pool.length) {
        e.preventDefault();
        submitTest2Shortcut(idx);
      }
    }
  } else if (state.view === "test3") {
    if (e.key === "Escape") {
      e.preventDefault();
      finishTest3();
      return;
    }
    if (e.key === "2" && document.activeElement !== elT3Input) {
      e.preventDefault();
      speakKana(state.t3Current?.kana);
    }
  } else if (state.view === "stats") {
    if (e.key === "Escape") {
      e.preventDefault();
      switchView("home");
    }
  }
});

// Inisialisasi
setT3Mode(state.t3Mode);
setInputMode(state.inputMode);
renderGroups();
setT2LenMode(state.t2LenMode);