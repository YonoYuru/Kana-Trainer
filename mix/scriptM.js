// ==========================================
// DATA GABUNGAN HIRAGANA (104) & KATAKANA (104)
// ==========================================
const HIRAGANA_GROUPS = [
  {
    id: "seion",
    title: "Hiragana Dasar (Seion - 46 Huruf)",
    rows: [
      { id: "a",  label: "Baris A",  chars: [["あ","a"], ["い","i"], ["う","u"], ["え","e"], ["お","o"]] },
      { id: "ka", label: "Baris Ka", chars: [["か","ka"], ["き","ki"], ["く","ku"], ["け","ke"], ["こ","ko"]] },
      { id: "sa", label: "Baris Sa", chars: [["さ","sa"], ["し","shi",["si"]], ["す","su"], ["せ","se"], ["そ","so"]] },
      { id: "ta", label: "Baris Ta", chars: [["た","ta"], ["ち","chi",["ti"]], ["つ","tsu",["tu"]], ["て","te"], ["と","to"]] },
      { id: "na", label: "Baris Na", chars: [["な","na"], ["に","ni"], ["ぬ","nu"], ["ね","ne"], ["の","no"]] },
      { id: "ha", label: "Baris Ha", chars: [["は","ha"], ["ひ","hi"], ["ふ","fu",["hu"]], ["へ","he"], ["ほ","ho"]] },
      { id: "ma", label: "Baris Ma", chars: [["ま","ma"], ["み","mi"], ["む","mu"], ["め","me"], ["も","mo"]] },
      { id: "ya", label: "Baris Ya", chars: [["や","ya"], ["ゆ","yu"], ["よ","yo"]] },
      { id: "ra", label: "Baris Ra", chars: [["ら","ra"], ["り","ri"], ["る","ru"], ["れ","re"], ["ろ","ro"]] },
      { id: "wa", label: "Baris Wa / N", chars: [["わ","wa"], ["を","wo",["o"]], ["ん","n",["nn","n'","xn"]]] }
    ]
  },
  {
    id: "dakuten",
    title: "Dakuten & Handakuten (25 Huruf)",
    rows: [
      { id: "ga", label: "Baris Ga", chars: [["が","ga"], ["ぎ","gi"], ["ぐ","gu"], ["げ","ge"], ["ご","go"]] },
      { id: "za", label: "Baris Za", chars: [["ざ","za"], ["じ","ji",["zi"]], ["ず","zu"], ["ぜ","ze"], ["ぞ","zo"]] },
      { id: "da", label: "Baris Da", chars: [["だ","da"], ["ぢ","ji",["di","zi","dji"]], ["づ","zu",["du","dzu"]], ["で","de"], ["ど","do"]] },
      { id: "ba", label: "Baris Ba", chars: [["ば","ba"], ["び","bi"], ["ぶ","bu"], ["べ","be"], ["ぼ","bo"]] },
      { id: "pa", label: "Baris Pa", chars: [["ぱ","pa"], ["ぴ","pi"], ["ぷ","pu"], ["ぺ","pe"], ["ぽ","po"]] }
    ]
  },
  {
    id: "yoon",
    title: "Yoon / Kombinasi (33 Huruf)",
    rows: [
      { id: "kya", label: "Baris Kya", chars: [["きゃ","kya"], ["きゅ","kyu"], ["きょ","kyo"]] },
      { id: "sha", label: "Baris Sha", chars: [["しゃ","sha",["sya","shya"]], ["しゅ","shu",["syu","shyu"]], ["しょ","sho",["syo","shyo"]]] },
      { id: "cha", label: "Baris Cha", chars: [["ちゃ","cha",["tya","cya","chya"]], ["ちゅ","chu",["tyu","cyu","chyu"]], ["ちょ","cho",["tyo","cyo","chyo"]]] },
      { id: "nya", label: "Baris Nya", chars: [["にゃ","nya"], ["にゅ","nyu"], ["にょ","nyo"]] },
      { id: "hya", label: "Baris Hya", chars: [["ひゃ","hya"], ["ひゅ","hyu"], ["ひょ","hyo"]] },
      { id: "mya", label: "Baris Mya", chars: [["みゃ","mya"], ["みゅ","myu"], ["みょ","myo"]] },
      { id: "rya", label: "Baris Rya", chars: [["りゃ","rya"], ["りゅ","ryu"], ["りょ","ryo"]] },
      { id: "gya", label: "Baris Gya", chars: [["ぎゃ","gya"], ["ぎゅ","gyu"], ["ぎょ","gyo"]] },
      { id: "ja",  label: "Baris Ja",  chars: [["じゃ","ja",["zya","jya"]], ["じゅ","ju",["zyu","jyu"]], ["じょ","jo",["zyo","jyo"]]] },
      { id: "bya", label: "Baris Bya", chars: [["びゃ","bya"], ["びゅ","byu"], ["びょ","byo"]] },
      { id: "pya", label: "Baris Pya", chars: [["ぴゃ","pya"], ["ぴゅ","pyu"], ["ぴょ","pyo"]] }
    ]
  }
];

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
// KONVERSI ROMAJI -> KANA & NORMALISASI
// ==========================================
const ROMAJI_TO_HIRA_ENTRIES = (() => {
  const map = new Map();
  for (const group of HIRAGANA_GROUPS) {
    for (const row of group.rows) {
      for (const item of row.chars) {
        const kana = item[0];
        const primary = item[1];
        const aliases = item[2] || [];
        if (primary !== "n" && !map.has(primary)) map.set(primary, kana);
        for (const al of aliases) {
          if (al === "nn") map.set("nn", "ん");
          else if (al !== "o" && !map.has(al)) map.set(al, kana);
        }
      }
    }
  }
  return Array.from(map.entries()).sort((a, b) => b[0].length - a[0].length);
})();

const KANA_TO_PRIMARY_ROMAJI = (() => {
  const map = new Map();
  for (const group of [...HIRAGANA_GROUPS, ...KATAKANA_GROUPS]) {
    for (const row of group.rows) {
      for (const item of row.chars) {
        map.set(item[0], item[1]);
      }
    }
  }
  return map;
})();

const YOON_ALL_SET = (() => {
  const s = new Set();
  for (const group of [...HIRAGANA_GROUPS, ...KATAKANA_GROUPS]) {
    if (group.id === "yoon") {
      for (const row of group.rows) {
        for (const item of row.chars) s.add(item[0]);
      }
    }
  }
  return s;
})();

function hiraganaToKatakana(str) {
  return str.replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

function isUpperRomaji(str) {
  return /[A-Z]/.test(str) && str === str.toUpperCase();
}

function convertRomajiToKana(raw) {
  let out = "";
  let i = 0;

  while (i < raw.length) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (!/[a-zA-Z]/.test(ch)) {
      out += ch;
      i += 1;
      continue;
    }

    const chLower = ch.toLowerCase();
    const nextLower = next ? next.toLowerCase() : "";

    if (next && chLower === nextLower && /[bcdfghjklmpqrstvwxz]/.test(chLower)) {
      const useKata = ch === ch.toUpperCase() || state.kanaScript === "kata";
      out += useKata ? "ッ" : "っ";
      i += 1;
      continue;
    }

    const restLower = raw.slice(i).toLowerCase();
    let matched = false;

    for (const [romaji, kana] of ROMAJI_TO_HIRA_ENTRIES) {
      if (restLower.startsWith(romaji)) {
        const rawSlice = raw.slice(i, i + romaji.length);
        const useKata = isUpperRomaji(rawSlice) || state.kanaScript === "kata";
        out += useKata ? hiraganaToKatakana(kana) : kana;
        i += romaji.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      if (chLower === "n" && next && !/[aeiouyn]/.test(nextLower)) {
        const useKata = ch === ch.toUpperCase() || state.kanaScript === "kata";
        out += useKata ? "ン" : "ん";
      } else {
        out += ch;
      }
      i += 1;
    }
  }
  return out;
}

// Konversi teks katakana ke hiragana untuk komparasi bunyi seragam (jika dibutuhkan)
function katakanaToHiragana(str) {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

function handleLiveMixInput() {
  if (state.inputMode !== "kana") {
    hideMixPicker();
    return;
  }

  const beforeRaw = elMixInput.value;
  const lowerBefore = beforeRaw.toLowerCase();

  let matchedAmbiguous = null;
  if (lowerBefore.endsWith("ji") && !lowerBefore.endsWith("dji")) matchedAmbiguous = "ji";
  else if (lowerBefore.endsWith("zi") && !lowerBefore.endsWith("dzi")) matchedAmbiguous = "zi";
  else if (lowerBefore.endsWith("zu") && !lowerBefore.endsWith("dzu")) matchedAmbiguous = "zu";

  const converted = convertRomajiToKana(beforeRaw);
  if (converted !== beforeRaw) {
    elMixInput.value = converted;
  }

  if (matchedAmbiguous && AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous]) {
    const tailSlice = beforeRaw.slice(-matchedAmbiguous.length);
    const useKata = state.kanaScript === "kata" || isUpperRomaji(tailSlice);
    const options = useKata
      ? AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous].kata
      : AMBIGUOUS_ROMAJI_MAP[matchedAmbiguous].hira;
    const charIndex = elMixInput.value.length - 1;
    showMixPicker(elMixInput, matchedAmbiguous, options, charIndex);
  } else if (activeMixPicker && activeMixPicker.inputEl === elMixInput) {
    hideMixPicker();
  }
}

// ==========================================
// IME CANDIDATE PICKER (ji/zi, zu) - HIRA & KATA
// ==========================================
const AMBIGUOUS_ROMAJI_MAP = {
  ji: { hira: ["じ", "ぢ"], kata: ["ジ", "ヂ"] },
  zi: { hira: ["じ", "ぢ"], kata: ["ジ", "ヂ"] },
  zu: { hira: ["ず", "づ"], kata: ["ズ", "ヅ"] }
};

let activeMixPicker = null; // { inputEl, el, romaji, options, charIndex }

function ensureMixPickerUI(inputEl) {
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

function hideMixPicker() {
  if (activeMixPicker && activeMixPicker.el) {
    activeMixPicker.el.classList.add("hidden");
  }
  activeMixPicker = null;
}

function showMixPicker(inputEl, romajiKey, options, charIndex) {
  const pickerEl = ensureMixPickerUI(inputEl);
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
  activeMixPicker = { inputEl, el: pickerEl, romaji: romajiKey, options, charIndex };

  pickerEl.querySelectorAll(".kana-picker-btn").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      applyMixPickerChoice(Number(btn.dataset.pickIdx));
    });
  });
}

function applyMixPickerChoice(idx) {
  if (!activeMixPicker) return false;
  const { inputEl, options, charIndex } = activeMixPicker;
  const chosen = options[idx];
  if (!chosen) return false;

  const val = inputEl.value;
  if (charIndex >= 0 && charIndex < val.length) {
    inputEl.value = val.slice(0, charIndex) + chosen + val.slice(charIndex + 1);
  }
  hideMixPicker();
  inputEl.focus();
  return true;
}

// Cek apakah string romaji cocok secara rekursif dengan deretan token (mendukung semua alias)
function matchRomajiTokens(typed, tokens, tIdx = 0, sIdx = 0) {
  if (tIdx === tokens.length) return sIdx === typed.length;
  const tok = tokens[tIdx];
  const accepted = [tok.romaji, ...(tok.aliases || [])];

  for (const cand of accepted) {
    if (typed.startsWith(cand, sIdx)) {
      if (matchRomajiTokens(typed, tokens, tIdx + 1, sIdx + cand.length)) {
        return true;
      }
    }
  }
  return false;
}

function evaluateMixAnswer(typedRaw, target) {
  const typed = typedRaw.trim();
  if (!typed) return false;

  if (state.inputMode === "kana") {
    const normalizedInput = convertRomajiToKana(typed);
    const normalizedTarget = target.kana;

    // Strict match: Hiragana != Katakana
    if (normalizedInput === normalizedTarget) return true;

    // Fallback: jika masih ada trailing 'n'/'N' tunggal di akhir
    const fallbackKana = convertRomajiToKana(
      typed.replace(/n$/, "nn").replace(/N$/, "NN")
    );
    return fallbackKana === normalizedTarget;
  }

  return matchRomajiTokens(typed.toLowerCase(), target.tokens);
}

// ==========================================
// TTS (GOOGLE VOICE + FALLBACK WEB SPEECH)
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
const BOOST_MAX_APPEAR = 10;
const BOOST_WEIGHT = 5;

const COOLDOWN_STEPS = 10;

const state = {
  view: "mix-setup",
  selectedHiraRows: new Set(["a"]),
  selectedKataRows: new Set(["a"]),
  selectedLengths: new Set([1]),
  inputMode: "romaji",   // "romaji" | "kana"
  kanaScript: "hira",    // "hira" | "kata" (toggle aktif untuk mode Kana)
  promptMode: "text",    // "text" | "audio" | "both"
  activeScriptTab: "hiragana",

  pool: [],
  current: null,
  history: [],
  boostMap: {},          // key -> sisa muncul dengan bobot tinggi
  boostPool: [],         // cache item yang sedang di-boost (untuk soal gabungan)
  lastSeenAt: {},        // kana -> nomor soal terakhir kali huruf ini muncul
  questionIndex: 0,      // penghitung nomor soal berjalan
  lastPickWasBoost: false,

  statsFilter: "all",
  questionStartTime: 0
};

// ==========================================
// ELEMEN DOM
// ==========================================
const views = {
  "mix-setup": document.getElementById("view-mix-setup"),
  "mix-quiz": document.getElementById("view-mix-quiz"),
  stats: document.getElementById("view-stats")
};

const elHiraCount = document.getElementById("mix-hira-rows-count");
const elKataCount = document.getElementById("mix-kata-rows-count");
const elTotalChars = document.getElementById("mix-total-chars-count");
const elTabHCount = document.getElementById("mix-tab-h-count");
const elTabKCount = document.getElementById("mix-tab-k-count");
const elHiraGroups = document.getElementById("mix-hiragana-groups");
const elKataGroups = document.getElementById("mix-katakana-groups");
const elReqMsg = document.getElementById("mix-requirement-msg");
const btnStartMix = document.getElementById("btn-start-mix");

const elMixQuizBadge = document.getElementById("mix-quiz-badge");
const elMixCount = document.getElementById("mix-count");
const elMixDisplay = document.getElementById("mix-display");
const elMixLengthPill = document.getElementById("mix-length-pill");
const btnMixPlay = document.getElementById("btn-mix-play");
const elMixForm = document.getElementById("mix-form");
const elMixInput = document.getElementById("mix-input");
const elMixHintAudio = document.getElementById("mix-hint-audio");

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
// BUILD POOL & RENDER SETUP
// ==========================================
function buildPool() {
  const result = [];
  for (const group of HIRAGANA_GROUPS) {
    for (const row of group.rows) {
      if (state.selectedHiraRows.has(row.id)) {
        for (const item of row.chars) {
          result.push({ kana: item[0], romaji: item[1], aliases: item[2] || [], script: "hira" });
        }
      }
    }
  }
  for (const group of KATAKANA_GROUPS) {
    for (const row of group.rows) {
      if (state.selectedKataRows.has(row.id)) {
        for (const item of row.chars) {
          result.push({ kana: item[0], romaji: item[1], aliases: item[2] || [], script: "kata" });
        }
      }
    }
  }
  return result;
}

function renderScriptGroups(groups, selectedSet, containerEl) {
  containerEl.innerHTML = "";

  for (const group of groups) {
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
      card.className = "row-card" + (selectedSet.has(row.id) ? " selected" : "");
      card.innerHTML = `
        <div class="row-card-top">
          <span class="row-name">${row.label}</span>
          <span class="row-count">${row.chars.length}</span>
        </div>
        <div class="row-preview">${row.chars.map((c) => c[0]).join(" ")}</div>
      `;

      card.addEventListener("click", () => {
        if (selectedSet.has(row.id)) {
          selectedSet.delete(row.id);
          card.classList.remove("selected");
        } else {
          selectedSet.add(row.id);
          card.classList.add("selected");
        }
        updateSetupSummary();
      });

      grid.appendChild(card);
    }

    block.appendChild(grid);
    containerEl.appendChild(block);
  }
}

function updateSetupSummary() {
  const hCount = state.selectedHiraRows.size;
  const kCount = state.selectedKataRows.size;
  const pool = buildPool();

  elHiraCount.textContent = hCount;
  elKataCount.textContent = kCount;
  elTabHCount.textContent = hCount;
  elTabKCount.textContent = kCount;
  elTotalChars.textContent = pool.length;

  const hasBothScripts = hCount >= 1 && kCount >= 1;
  const hasLength = state.selectedLengths.size >= 1;
  const canStart = hasBothScripts && hasLength && pool.length >= 2;

  btnStartMix.disabled = !canStart;

  if (!hasBothScripts) {
    elReqMsg.textContent = "Pilih minimal 1 baris Hiragana & 1 baris Katakana.";
    elReqMsg.classList.remove("ready");
  } else if (!hasLength) {
    elReqMsg.textContent = "Pilih minimal 1 panjang huruf.";
    elReqMsg.classList.remove("ready");
  } else {
    elReqMsg.textContent = "Siap mulai!";
    elReqMsg.classList.add("ready");
  }
}

function applyPreset(script, preset) {
  const groups = script === "hiragana" ? HIRAGANA_GROUPS : KATAKANA_GROUPS;
  const targetSet = script === "hiragana" ? state.selectedHiraRows : state.selectedKataRows;
  const container = script === "hiragana" ? elHiraGroups : elKataGroups;

  targetSet.clear();
  if (preset !== "clear") {
    for (const group of groups) {
      if (preset === "all" || group.id === preset) {
        for (const row of group.rows) targetSet.add(row.id);
      }
    }
  }
  renderScriptGroups(groups, targetSet, container);
  updateSetupSummary();
}

function switchView(name) {
  state.view = name;
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  window.scrollTo(0, 0);
}

function ensureKanaScriptToggle() {
  let wrap = document.getElementById("mix-kana-script-bar");
  if (!wrap && elMixForm && elMixForm.parentNode) {
    wrap = document.createElement("div");
    wrap.id = "mix-kana-script-bar";
    wrap.className = "mix-kana-script-bar";
    wrap.innerHTML = `
      <div class="mix-kana-script-btns" role="group" aria-label="Pilih aksara input">
        <button type="button" class="mix-script-btn" data-kana-script="hira">あ Hiragana</button>
        <button type="button" class="mix-script-btn" data-kana-script="kata">ア Katakana</button>
      </div>
      <span class="mix-script-kbd">PC: tekan <kbd>Tab</kbd> untuk ganti</span>
    `;
    elMixForm.insertAdjacentElement("afterend", wrap);

    wrap.querySelectorAll(".mix-script-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setKanaScript(btn.dataset.kanaScript);
        if (state.view === "mix-quiz") elMixInput.focus();
      });
    });
  }
  return wrap;
}

function setKanaScript(script) {
  state.kanaScript = script === "kata" ? "kata" : "hira";
  document.querySelectorAll(".mix-script-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.kanaScript === state.kanaScript);
  });
  if (state.inputMode === "kana") {
    elMixInput.placeholder =
      state.kanaScript === "kata"
        ? "Mode Katakana (ア) — ketik romaji..."
        : "Mode Hiragana (あ) — ketik romaji...";
  }
}

function setInputMode(mode) {
  state.inputMode = mode;
  document.querySelectorAll(".mix-input-toggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mixInput === mode);
  });

  const bar = ensureKanaScriptToggle();
  if (bar) bar.classList.toggle("hidden", mode !== "kana");

  if (mode === "kana") {
    setKanaScript(state.kanaScript);
    handleLiveMixInput();
  } else {
    hideMixPicker();
    elMixInput.placeholder = "Ketik romaji...";
  }
}

function setPromptMode(mode) {
  state.promptMode = mode;
  document.querySelectorAll(".mix-prompt-toggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mixPrompt === mode);
  });
}

function syncLengthButtons() {
  document.querySelectorAll(".mix-len-btn").forEach((btn) => {
    const len = Number(btn.dataset.len);
    btn.classList.toggle("active", state.selectedLengths.has(len));
  });
  updateSetupSummary();
}

// ==========================================
// GENERATOR SOAL (1–6 HURUF ACAK + BOOST 10x)
// ==========================================
function getEffectiveCooldown(poolLength) {
  if (poolLength <= 1) return 0;
  // Hitung berapa soal penuh sebelum huruf boleh muncul lagi
  return COOLDOWN_STEPS;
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

function pickRandomTokenWithCooldown(usedInCurrent = new Set(), currentQIndex = state.questionIndex) {
  const cooldownQuestions = getEffectiveCooldown(state.pool.length);

  // Prioritas 1: belum muncul dalam 10 soal terakhir & belum dipakai di soal ini
  let candidates = state.pool.filter((item) => {
    if (usedInCurrent.has(item.kana)) return false;
    const last = state.lastSeenAt[item.kana];
    return last === undefined || currentQIndex - last > cooldownQuestions;
  });

  // Fallback jika pool huruf terlalu sedikit untuk cooldown 10 soal:
  // ambil huruf yang paling lama tidak muncul (paling jauh jarak soalnya)
  if (candidates.length === 0) {
    const unusedInCurrent = state.pool.filter((item) => !usedInCurrent.has(item.kana));
    const source = unusedInCurrent.length > 0 ? unusedInCurrent : state.pool;
    let oldestLast = Infinity;
    for (const item of source) {
      const last = state.lastSeenAt[item.kana] ?? -Infinity;
      if (last < oldestLast) oldestLast = last;
    }
    candidates = source.filter((item) => (state.lastSeenAt[item.kana] ?? -Infinity) === oldestLast);
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

function generateRandomQuestion(prevKana) {
  const lengths = Array.from(state.selectedLengths);
  const len = lengths[Math.floor(Math.random() * lengths.length)];
  const currentQIndex = state.questionIndex + 1;

  let tokens = [];
  let kana = "";
  let tries = 0;

  do {
    tokens = [];
    const usedInCurrent = new Set();
    for (let i = 0; i < len; i++) {
      const pick = pickRandomTokenWithCooldown(usedInCurrent, currentQIndex);
      usedInCurrent.add(pick.kana);
      tokens.push(pick);
    }
    kana = tokens.map((t) => t.kana).join("");
    tries++;
  } while (prevKana && kana === prevKana && state.pool.length > 1 && tries < 5);

  // Catat nomor soal untuk semua huruf yang terpilih sekaligus
  state.questionIndex = currentQIndex;
  for (const t of tokens) {
    state.lastSeenAt[t.kana] = currentQIndex;
  }

  return {
    kana,
    romaji: tokens.map((t) => t.romaji).join(""),
    tokens
  };
}


function recordBoostResult(question, isCorrect) {
  if (!question) return;
  const key = question.kana;
  if (!isCorrect) {
    state.boostMap[key] = BOOST_MAX_APPEAR;
    if (!state.boostPool.some((q) => q.kana === key)) {
      state.boostPool.push(question);
    }
  }
}

function pickNextQuestion(prevKana) {
  state.lastPickWasBoost = false;

  // Bersihkan item boost yang sudah habis
  state.boostPool = state.boostPool.filter((q) => (state.boostMap[q.kana] || 0) > 0);
  const activeBoosts = prevKana
    ? state.boostPool.filter((q) => q.kana !== prevKana)
    : state.boostPool;

  if (activeBoosts.length > 0) {
    // Peluang muncul soal boost tinggi dibanding generate acak baru (pengecualian cooldown)
    const boostWeightTotal = activeBoosts.length * BOOST_WEIGHT;
    const randomWeight = Math.max(activeBoosts.length, 3);
    const roll = Math.random() * (boostWeightTotal + randomWeight);

    if (roll < boostWeightTotal) {
      const chosen = activeBoosts[Math.floor(Math.random() * activeBoosts.length)];
      state.lastPickWasBoost = true;
      state.boostMap[chosen.kana] -= 1;
      if (state.boostMap[chosen.kana] <= 0) {
        delete state.boostMap[chosen.kana];
        state.boostPool = state.boostPool.filter((q) => q.kana !== chosen.kana);
      }
      return chosen;
    }
  }

  return generateRandomQuestion(prevKana);
}

// ==========================================
// LOGIKA KUIS MIX
// ==========================================
function startMixTest() {
  state.pool = buildPool();
  if (state.selectedHiraRows.size < 1 || state.selectedKataRows.size < 1) return;
  if (state.selectedLengths.size < 1) return;

  state.history = [];
  state.current = null;
  state.boostMap = {};
  state.boostPool = [];
  state.lastSeenAt = {};
  state.questionIndex = 0;
  state.kanaScript = "hira";

  const labelMap = {
    text: "Teks",
    audio: "Suara",
    both: "Teks + Suara"
  };
  elMixQuizBadge.textContent = `Mix Test — ${labelMap[state.promptMode]}`;

  const showText = state.promptMode === "text" || state.promptMode === "both";
  const showAudio = state.promptMode === "audio" || state.promptMode === "both";

  elMixDisplay.classList.toggle("hidden", !showText);
  btnMixPlay.classList.toggle("hidden", !showAudio);
  elMixHintAudio.classList.toggle("hidden", !showAudio);

  setInputMode(state.inputMode);
  switchView("mix-quiz");
  nextMixQuestion();
}

function nextMixQuestion() {
  const prevKana = state.current ? state.current.kana : null;
  state.current = pickNextQuestion(prevKana);

  elMixCount.textContent = state.history.length + 1;
  updateBoostBadge(elMixCount, state.lastPickWasBoost, state.boostMap[state.current.kana] || 0);
  elMixDisplay.textContent = state.current.kana;
  elMixLengthPill.textContent = `${state.current.tokens.length} huruf`;
  hideMixPicker();
  elMixInput.value = "";
  elMixInput.focus();

  if (state.promptMode === "audio" || state.promptMode === "both") {
    speakKana(state.current.kana);
  }
  state.questionStartTime = performance.now();
}

function submitMixAnswer() {
  const typed = elMixInput.value.trim();
  hideMixPicker();
  if (!typed) return;

  const isCorrect = evaluateMixAnswer(typed, state.current);
  const expectedDisplay = `${state.current.kana} (${state.current.romaji})`;
  const durationMs = state.questionStartTime > 0 ? Math.max(0, performance.now() - state.questionStartTime) : 0;

  recordBoostResult(state.current, isCorrect);
  state.history.push({
    kana: state.current.kana,
    expected: expectedDisplay,
    typed,
    isCorrect,
    durationMs,
    len: state.current.tokens.length
  });

  nextMixQuestion();
}

function finishMixTest() {
  openStats();
}

// ==========================================
// STATS VIEW
// ==========================================
function openStats() {
  state.statsFilter = "all";
  elStatsTitle.textContent = "Statistik Mix Test";
  document.querySelectorAll("#stats-filter .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === "all");
  });
  renderStats();
  switchView("stats");
  if (document.activeElement) document.activeElement.blur();
}

function getSpeedScore(avgSec, avgLen) {
  const baseFast = 1.5 + Math.max(0, avgLen - 1) * 0.9;
  const baseSlow = 6.0 + Math.max(0, avgLen - 1) * 2.4;
  if (avgSec <= baseFast) return 100;
  if (avgSec >= baseSlow) return 0;
  return Math.round(((baseSlow - avgSec) / (baseSlow - baseFast)) * 100);
}

function getGradeInfo(accuracy, total, avgSec, avgLen) {
  if (total === 0) {
    return {
      grade: "-",
      label: "Belum Ada Nilai",
      cls: "grade-none",
      motivation: "Jawab minimal 1 soal untuk melihat nilai dan evaluasi."
    };
  }
  const speedScore = avgSec !== null ? getSpeedScore(avgSec, avgLen) : null;
  const finalScore = speedScore !== null ? Math.round(accuracy * 0.7 + speedScore * 0.3) : accuracy;

  if (finalScore >= 90) return { grade: "A", label: "Luar Biasa!", cls: "grade-a", motivation: "Mantap! Kombinasi Hiragana & Katakana sudah mulai refleks.", finalScore };
  if (finalScore >= 80) return { grade: "B", label: "Bagus Sekali", cls: "grade-b", motivation: "Sedikit lagi sempurna. Cek riwayat yang salah supaya makin tajam.", finalScore };
  if (finalScore >= 70) return { grade: "C", label: "Cukup Baik", cls: "grade-c", motivation: "Sudah bagus! Soal yang salah bakal diulang lebih sering di sesi aktif.", finalScore };
  if (finalScore >= 60) return { grade: "D", label: "Perlu Latihan Lagi", cls: "grade-d", motivation: "Coba kurangi jumlah panjang huruf atau baris dulu biar lebih fokus.", finalScore };
  if (finalScore >= 40) return { grade: "E", label: "Terus Semangat", cls: "grade-e", motivation: "Wajar keliru saat huruf dicampur. Biasakan dulu 1–2 huruf.", finalScore };
  return { grade: "F", label: "Ayo Mulai Pelan-pelan", cls: "grade-f", motivation: "Fokus dulu ke baris dasar Hiragana & Katakana di mode terpisah.", finalScore };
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

  const hiraNames = getSelectedRowNames(HIRAGANA_GROUPS, state.selectedHiraRows);
  const kataNames = getSelectedRowNames(KATAKANA_GROUPS, state.selectedKataRows);
  const lengths = Array.from(state.selectedLengths).sort((a, b) => a - b);

  box.innerHTML = `
    <div class="srs-row">
      <span class="srs-tag srs-hira">Hiragana (${hiraNames.length})</span>
      <span class="srs-list">${hiraNames.length ? hiraNames.join(", ") : "-"}</span>
    </div>
    <div class="srs-row">
      <span class="srs-tag srs-kata">Katakana (${kataNames.length})</span>
      <span class="srs-list">${kataNames.length ? kataNames.join(", ") : "-"}</span>
    </div>
    <div class="srs-meta">Panjang: <strong>${lengths.join(", ")} huruf</strong> &bull; Total huruf: <strong>${state.pool.length}</strong></div>
  `;
}

function renderStats() {
  const total = state.history.length;
  const correct = state.history.filter((h) => h.isCorrect).length;
  const wrong = total - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  const avgSec = total > 0
    ? state.history.reduce((s, h) => s + (h.durationMs || 0), 0) / total / 1000
    : null;
  const avgLen = total > 0
    ? state.history.reduce((s, h) => s + (h.len || 1), 0) / total
    : 1;

  elStatTotal.textContent = total;
  elStatCorrect.textContent = correct;
  elStatWrong.textContent = wrong;
  elStatAccuracy.textContent = `${accuracy}%`;
  elStatAvgTime.textContent = avgSec !== null ? `${avgSec.toFixed(1)}d` : "-";

  const info = getGradeInfo(accuracy, total, avgSec, avgLen);
  elStatGradeCard.className = `stats-grade-card ${info.cls}`;
  elStatGrade.textContent = info.grade;
  elStatGradeLabel.textContent = total > 0 ? `${info.label} (Skor ${info.finalScore})` : info.label;
  elStatMotivation.textContent = info.motivation;

  renderStatsRowsSummary();
  renderHistoryList();
}

function renderHistoryList() {
  const filtered = state.history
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
      const shortExpected = item.expected.replace(/.*\(([^)]+)\).*/, "$1");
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
document.querySelectorAll(".mix-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.scriptTab;
    state.activeScriptTab = tab;
    document.querySelectorAll(".mix-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.getElementById("mix-panel-hiragana").classList.toggle("active", tab === "hiragana");
    document.getElementById("mix-panel-katakana").classList.toggle("active", tab === "katakana");
  });
});

document.querySelectorAll(".mix-quick-select .btn-chip").forEach((btn) => {
  btn.addEventListener("click", () => applyPreset(btn.dataset.script, btn.dataset.preset));
});

document.querySelectorAll(".mix-input-toggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setInputMode(btn.dataset.mixInput);
    btn.blur();
    if (state.view === "mix-quiz") elMixInput.focus();
  });
});

document.querySelectorAll(".mix-prompt-toggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => setPromptMode(btn.dataset.mixPrompt));
});

document.querySelectorAll(".mix-len-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const len = Number(btn.dataset.len);
    if (state.selectedLengths.has(len)) {
      if (state.selectedLengths.size > 1) state.selectedLengths.delete(len);
    } else {
      state.selectedLengths.add(len);
    }
    syncLengthButtons();
  });
});

document.querySelectorAll(".mix-length-presets .btn-chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.lenPreset;
    state.selectedLengths.clear();
    if (p === "1") state.selectedLengths.add(1);
    else if (p === "1-3") [1, 2, 3].forEach((n) => state.selectedLengths.add(n));
    else if (p === "2-4") [2, 3, 4].forEach((n) => state.selectedLengths.add(n));
    else if (p === "1-6") [1, 2, 3, 4, 5, 6].forEach((n) => state.selectedLengths.add(n));
    syncLengthButtons();
  });
});

btnStartMix.addEventListener("click", startMixTest);
btnMixPlay.addEventListener("click", () => {
  speakKana(state.current?.kana);
  btnMixPlay.blur();
});
document.getElementById("btn-mix-finish").addEventListener("click", finishMixTest);
document.getElementById("btn-stats-home").addEventListener("click", () => switchView("mix-setup"));

elMixForm.addEventListener("submit", (e) => {
  e.preventDefault();
  submitMixAnswer();
});
elMixInput.addEventListener("input", handleLiveMixInput);

document.querySelectorAll("#stats-filter .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.statsFilter = btn.dataset.filter;
    document.querySelectorAll("#stats-filter .seg-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    renderHistoryList();
  });
});

window.addEventListener("keydown", (e) => {
  if (state.view === "mix-quiz") {
    if (activeMixPicker && document.activeElement === activeMixPicker.inputEl) {
      if (e.key === "1" || e.key === "2") {
        e.preventDefault();
        applyMixPickerChoice(Number(e.key) - 1);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        hideMixPicker();
        return;
      }
    }
    if (e.key === "Tab" && state.inputMode === "kana") {
      e.preventDefault();
      setKanaScript(state.kanaScript === "hira" ? "kata" : "hira");
      elMixInput.focus();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      finishMixTest();
      return;
    }
    if (e.key === "2" && document.activeElement !== elMixInput) {
      if (state.promptMode === "audio" || state.promptMode === "both") {
        e.preventDefault();
        speakKana(state.current?.kana);
      }
    }
  } else if (state.view === "stats" && e.key === "Escape") {
    e.preventDefault();
    switchView("mix-setup");
  }
});

// Inisialisasi
renderScriptGroups(HIRAGANA_GROUPS, state.selectedHiraRows, elHiraGroups);
renderScriptGroups(KATAKANA_GROUPS, state.selectedKataRows, elKataGroups);
syncLengthButtons();
updateSetupSummary();
