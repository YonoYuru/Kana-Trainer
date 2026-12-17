# Kana Trainer — Hiragana & Katakana

Aplikasi web ringan berbasis HTML, CSS, dan Vanilla JavaScript (tanpa *framework* atau dependensi eksternal) untuk melatih penguasaan **Hiragana** dan **Katakana** secara cepat, interaktif, dan mendukung kontrol *keyboard* penuh.

> [English version below](#-english-version)

---

## 🇮🇩 Bahasa Indonesia

### Fitur Utama

- **Menu Pilih Huruf (Landing Page)** — Saat dibuka, pengguna langsung memilih mode **Hiragana** atau **Katakana**, dengan tema warna, skrip, dan kamus kata yang terpisah.
- **104 Huruf Lengkap** (masing-masing Hiragana & Katakana):
  - **Dasar (Seion):** 46 huruf
  - **Dakuten & Handakuten:** 25 huruf
  - **Yoon (Kombinasi):** 33 huruf
  - Dilengkapi *quick select* (Pilih Semua, Dasar, Dakuten, Yoon, Reset) serta pemilihan per baris.
- **4 Mode Latihan:**
  1. **Test 1 — Flashcard Cepat (0ms):** Latihan hafalan huruf secara acak atau berurutan, dengan tombol *toggle* Romaji dan pemutar suara.
  2. **Test 2 — Kuis Ketik:** Ketik jawaban dalam mode **Romaji** atau konversi langsung (**Romaji → Hiragana/Katakana**). Mendukung *shortcut* angka `1`–`5` jika hanya memilih 1 baris huruf.
  3. **Test 3 — Kuis Suara:** Dengarkan pelafalan bahasa Jepang (Google TTS + *fallback* Web Speech API), lalu jawab lewat mode **Ketik** atau **Pilihan Kotak** (jumlah kotak dapat diatur).
  4. **Test 4 — Latihan Kata (JSON):**
     - **Mode 1 (Teks → Ketik):** Menampilkan kata Kana + arti ID & EN untuk diketik ulang.
     - **Mode 2 (Suara → Ketik):** Mendengarkan audio kata lalu mengetik jawabannya.
     - **Mode 3 (Tebak Arti):** Menebak arti kata (ID / EN) dari teks, suara, atau keduanya.
     - **Setting Advance:** Pencarian kata, centang/filter kata tertentu, serta fitur **Muat JSON** untuk memakai daftar kata sendiri.
- **Statistik & Riwayat Jawaban:** Menampilkan total soal, benar, salah, persentase akurasi, dan filter riwayat (Semua / Salah / Benar) setelah menyelesaikan Test 2, 3, atau 4.

### Shortcut Keyboard

| Tombol | Fungsi |
| :--- | :--- |
| `Enter` | Ganti huruf (Test 1) / Kirim jawaban (Test 2, 3, 4) |
| `1` | Toggle tampilkan/sembunyikan Romaji (Test 1) |
| `2` | Putar ulang suara (Test 1, 3, 4) |
| `1`–`5` | Jawab cepat saat 1 baris dipilih & fokus di luar input (Test 2) |
| `Esc` | Kembali ke Home / Selesai & lihat statistik |

### Struktur File

```text
kana-trainer/
├── index.html      # Halaman utama (landing + seluruh view latihan)
├── styleH.css      # Tema & tampilan Hiragana + landing page
├── scriptH.js      # Data & logika Hiragana
├── wordsH.json     # Daftar kata Hiragana (Test 4)
├── styleK.css      # Tema & tampilan Katakana
├── scriptK.js      # Data & logika Katakana
└── wordsK.json     # Daftar kata Katakana (Test 4)
```

### Cara Menjalankan

1. *Clone* atau unduh repositori ini.
2. Jalankan lewat *local server* agar `wordsH.json` dan `wordsK.json` terbaca otomatis (contoh menggunakan VS Code **Live Server** atau Python):
   ```bash
   python -m http.server 8000
   ```
3. Buka `http://localhost:8000` di browser.
   *(Tetap bisa dibuka langsung via `index.html`, dan aplikasi akan otomatis memakai daftar kata bawaan sebagai fallback).*

### Format JSON Kustom (Test 4)

```json
[
  {
    "kana": "カメラ",
    "romaji": "kamera",
    "id": "kamera",
    "en": "camera"
  }
]
```

---

## 🇬🇧 English Version

A lightweight web application built with pure HTML, CSS, and Vanilla JavaScript (zero frameworks or external dependencies) for fast, interactive **Hiragana** and **Katakana** practice with full keyboard support.

### Key Features

- **Script Selector (Landing Page)** — Choose between **Hiragana** or **Katakana** on launch, each with its own color theme, script logic, and vocabulary file.
- **Complete 104 Characters** (for both Hiragana & Katakana):
  - **Basic (Seion):** 46 characters
  - **Dakuten & Handakuten:** 25 characters
  - **Yoon (Combinations):** 33 characters
  - Includes quick presets (All, Basic, Dakuten, Yoon, Reset) and individual row selection.
- **4 Practice Modes:**
  1. **Test 1 — Instant Flashcards (0ms):** Rapid character drilling in random or sequential order with Romaji toggle and audio playback.
  2. **Test 2 — Typing Quiz:** Answer in **Romaji** or live auto-converted **Hiragana/Katakana**. Supports `1`–`5` number shortcuts when a single row is selected.
  3. **Test 3 — Audio Quiz:** Listen to Japanese pronunciation (Google TTS + Web Speech API fallback) and answer via **Typing** or **Multiple-Choice Boxes** (configurable box count).
  4. **Test 4 — Word Practice (JSON):**
     - **Mode 1 (Text → Type):** Displays the Kana word with ID & EN meanings to retype.
     - **Mode 2 (Audio → Type):** Listen to the spoken word and type it in Romaji or Kana.
     - **Mode 3 (Guess Meaning):** Guess the meaning (ID / EN) from text, audio, or both.
     - **Advanced Filter:** Search words, toggle individual items, or load your own custom `.json` word list.
- **Statistics & Answer History:** Tracks total questions, correct/wrong counts, accuracy percentage, and filterable answer history (All / Wrong / Correct) after Test 2, 3, or 4.

### Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Enter` | Next character (Test 1) / Submit answer (Test 2, 3, 4) |
| `1` | Toggle Romaji visibility (Test 1) |
| `2` | Replay audio (Test 1, 3, 4) |
| `1`–`5` | Quick answer when 1 row is selected & input is unfocused (Test 2) |
| `Esc` | Return to Home / Finish & view statistics |

### Project Structure

```text
kana-trainer/
├── index.html      # Main entry (landing page + all practice views)
├── styleH.css      # Hiragana & landing page stylesheet
├── scriptH.js      # Hiragana data & logic
├── wordsH.json     # Hiragana word list (Test 4)
├── styleK.css      # Katakana stylesheet
├── scriptK.js      # Katakana data & logic
└── wordsK.json     # Katakana word list (Test 4)
```

### How to Run

1. Clone or download this repository.
2. Serve the folder with a local server so `wordsH.json` and `wordsK.json` load automatically (e.g., VS Code **Live Server** or Python):
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.
   *(Opening `index.html` directly also works using the built-in default word list as a fallback).*

### Custom JSON Format (Test 4)

```json
[
  {
    "kana": "カメラ",
    "romaji": "kamera",
    "id": "kamera",
    "en": "camera"
  }
]
```
