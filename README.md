<div align="center">

# 🇯🇵 Kana Trainer — Hiragana & Katakana

**Fast, Lightweight, Keyboard-First Web App for Mastering Hiragana & Katakana**\
*Aplikasi Web Ringan, Cepat, dan Keyboard-First untuk Melatih Penguasaan Hiragana & Katakana*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-06b6d4?style=for-the-badge&logo=github)](https://yonoyuru.github.io/Kana-Trainer/) [![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#) [![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#) [![Vanilla JS](https://img.shields.io/badge/Vanilla%20JS-Zero%20Dependencies-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)

🚀 **Coba Langsung di Browser / Try Live Now:** **<https://yonoyuru.github.io/Kana-Trainer/>**

🌐 **Language / Bahasa:** [🇮🇩 Bahasa Indonesia](#-bahasa-indonesia) | [🇬🇧 English](#-english)

</div>

---

# 🇮🇩 Bahasa Indonesia

*Latihan Hiragana dan Katakana tanpa ribet—tanpa login, tanpa iklan, tanpa framework berat, langsung buka dan latih kecepatan baca, ketik, serta pendengaranmu.*

## 📑 Daftar Isi (ID)

1. [Tentang Proyek](#-tentang-proyek)
2. [Akses Web (Live Demo)](#-akses-web-live-demo)
3. [Fitur Utama](#-fitur-utama)
4. [4 Mode Latihan](#-4-mode-latihan)
5. [Daftar Shortcut Keyboard](#-daftar-shortcut-keyboard)
6. [Struktur Repositori](#-struktur-repositori)
7. [Cara Menjalankan Secara Lokal](#-cara-menjalankan-secara-lokal)
8. [Format TSV Kustom (Test 4)](#-format-tsv-kustom-test-4)
9. [Troubleshooting](#-troubleshooting)

## 📖 Tentang Proyek

**Kana Trainer** adalah aplikasi web statis yang dibangun menggunakan **HTML, CSS, dan Vanilla JavaScript murni** (tanpa dependensi eksternal). Dirancang khusus untuk latihan intensif dengan respons **0ms**, kontrol penuh via *keyboard*, serta pemisahan tema dan kamus antara **Hiragana** dan **Katakana**.

Saat halaman pertama kali dibuka, kamu akan disambut oleh layar pemilihan huruf (**Hiragana** atau **Katakana**). Setelah memilih, aplikasi otomatis memuat tema, skrip, dan daftar kosakata khusus untuk huruf yang dipilih.

## 🌐 Akses Web (Live Demo)

Tidak perlu instalasi apa pun! Kamu bisa langsung membuka dan berlatih melalui GitHub Pages di sini:

👉 **<https://yonoyuru.github.io/Kana-Trainer/>**

* **Mode Hiragana langsung:** `https://yonoyuru.github.io/Kana-Trainer/?mode=hiragana`
* **Mode Katakana langsung:** `https://yonoyuru.github.io/Kana-Trainer/?mode=katakana`

## ✨ Fitur Utama

* **🎯 Menu Pilih Huruf (Landing Page):** Pemisahan bersih antara mode **Hiragana** (tema Biru) dan **Katakana** (tema Cyan/Amber) dengan tombol ganti huruf kapan saja.
* **📚 104 Huruf Lengkap per Aksara:**
  * **Dasar (Seion):** 46 huruf
  * **Dakuten & Handakuten:** 25 huruf
  * **Yoon (Kombinasi):** 33 huruf
  * Dilengkapi tombol *Quick Select* (`Pilih Semua`, `Dasar`, `Dakuten`, `Yoon`, `Reset`) dan seleksi bebas per baris.
* **⚡ Konversi Ketik Langsung (Live IME):** Bisa menjawab pakai **Romaji** biasa atau mode **Hiragana / Katakana** otomatis saat mengetik (termasuk `-` → `ー` dan konsonan ganda → `ッ` pada Katakana).
* **🔊 Audio Pelafalan Jepang:** Menggunakan Google TTS (`ja`) dengan *fallback* otomatis ke Web Speech API browser jika audio eksternal terblokir.
* **📊 Statistik & Riwayat Detail:** Menampilkan total soal, jumlah benar/salah, persentase akurasi, dan filter riwayat jawaban (`Semua` / `Salah` / `Benar`).

## 🎮 4 Mode Latihan

| Mode | Nama | Deskripsi Singkat |
| :--- | :--- | :--- |
| **Test 1** | **Flashcard Cepat (0ms)** | Latihan hafalan huruf instan (Acak / Urutan) dengan *toggle* Romaji dan tombol suara. |
| **Test 2** | **Kuis Ketik** | Tebak huruf dengan mengetik Romaji atau Kana. Mendukung *shortcut* angka `1`–`5` saat 1 baris dipilih. |
| **Test 3** | **Kuis Suara** | Dengarkan pelafalan huruf lalu jawab lewat mode **Ketik** atau **Pilihan Kotak** (2–10 kotak). |
| **Test 4** | **Latihan Kata (TSV)** | Latihan kosakata lengkap dengan 3 sub-mode: **Teks → Ketik**, **Suara → Ketik**, dan **Tebak Arti (ID / EN)**. Wajib memilih minimal 1 baris huruf, dan kata yang muncul otomatis difilter hanya yang tersusun dari baris terpilih (plus fitur **Muat TSV** kustom). |

## ⌨️ Daftar Shortcut Keyboard

| Tombol | Fungsi | Berlaku di |
| :--- | :--- | :--- |
| `Enter` | Ganti huruf (0ms) / Kirim jawaban & lanjut | Test 1, 2, 3, 4 |
| `1` | *Toggle* tampilkan/sembunyikan Romaji | Test 1 |
| `2` | Putar ulang suara (saat fokus di luar input) | Test 1, 3, 4 |
| `1` – `5` | Jawab cepat (jika 1 baris dipilih & fokus di luar input) | Test 2 |
| `Esc` | Kembali ke Home / Selesai & lihat statistik | Semua View |

## 📁 Struktur Repositori

```text
Kana-Trainer/
├── index.html      # Halaman utama (landing page + seluruh view latihan + loader dinamis)
├── styleH.css      # Stylesheet & tema Hiragana + tampilan Landing Page
├── scriptH.js      # Data 104 Hiragana, konverter Romaji→Hiragana, & logika kuis
├── wordsH.tsv      # Daftar kosakata Hiragana untuk Test 4 (format TSV)
├── styleK.css      # Stylesheet & tema Katakana
├── scriptK.js      # Data 104 Katakana, konverter Romaji→Katakana, & logika kuis
└── wordsK.tsv      # Daftar kosakata Katakana untuk Test 4 (format TSV)
```

## 🚀 Cara Menjalankan Secara Lokal

1. *Clone* repositori ini:

   ```bash
   git clone https://github.com/YonoYuru/Kana-Trainer.git
   cd Kana-Trainer
   ```
2. Jalankan menggunakan *local server* agar file `wordsH.tsv` dan `wordsK.tsv` dapat dimuat otomatis (contoh pakai Python atau ekstensi VS Code **Live Server**):

   ```bash
   python -m http.server 8000
   ```
3. Buka `http://localhost:8000` di browser.

> **Catatan:** Membuka `index.html` secara langsung (`file://`) tetap bisa berjalan karena aplikasi sudah memiliki daftar kata bawaan (*fallback*) serta tombol **Muat TSV** manual di Test 4.

## 🧩 Format TSV Kustom (Test 4)

Kamu bisa membuat daftar kosakata sendiri yang jauh lebih ringkas dengan format **TSV** (kolom dipisahkan oleh karakter `Tab`), lalu memuatnya lewat tombol **Muat TSV** di halaman Setup Test 4:

```tsv
kana	romaji	id	en
カメラ	kamera	kamera	camera
コーヒー	koohii	kopi	coffee
```

* Baris header (`kana	romaji	id	en`) bersifat opsional.
* Baris kosong dan baris komentar yang diawali `#` akan otomatis diabaikan.
* Pada Test 4, kata akan difilter berdasarkan baris huruf yang dipilih (misal jika hanya memilih **Baris A**, hanya kata seperti `あい` atau `いえ` yang masuk).

## 🛠️ Troubleshooting

* **Suara tidak keluar di Test 1 / 3 / 4:** Pastikan tab browser tidak di-*mute* dan kamu sudah melakukan minimal satu klik di halaman (aturan *autoplay* browser). Jika Google TTS sedang diblokir jaringan, browser akan otomatis memakai Web Speech API (pastikan paket suara Jepang terpasang di sistem jika offline).
* **`wordsH.tsv` / `wordsK.tsv` tidak terbaca saat buka lokal:** Browser memblokir `fetch()` pada protokol `file://`. Gunakan *local server* atau langsung akses versi online di **[GitHub Pages](https://yonoyuru.github.io/Kana-Trainer/)**.

---

---

# 🇬🇧 English

*Distraction-free Hiragana & Katakana practice—no login, no ads, zero heavy frameworks. Just open and drill your reading, typing, and listening speed.*

## 📑 Table of Contents (EN)

1. [About the Project](#-about-the-project)
2. [Live Web App](#-live-web-app)
3. [Key Features](#-key-features)
4. [4 Practice Modes](#-4-practice-modes)
5. [Keyboard Shortcuts](#-keyboard-shortcuts)
6. [Repository Structure](#-repository-structure)
7. [Running Locally](#-running-locally)
8. [Custom TSV Format (Test 4)](#-custom-tsv-format-test-4)
9. [Troubleshooting](#-troubleshooting-1)

## 📖 About the Project

**Kana Trainer** is a static web application built with pure **HTML, CSS, and Vanilla JavaScript** (zero external dependencies). Designed for high-speed **0ms** drilling, full keyboard navigation, and cleanly separated themes, logic, and word banks for **Hiragana** and **Katakana**.

On launch, a dedicated landing screen lets you choose between **Hiragana** or **Katakana**, dynamically loading the corresponding stylesheet, script, and vocabulary file.

## 🌐 Live Web App

No installation required! Try it directly in your browser via GitHub Pages:

👉 **<https://yonoyuru.github.io/Kana-Trainer/>**

* **Direct Hiragana mode:** `https://yonoyuru.github.io/Kana-Trainer/?mode=hiragana`
* **Direct Katakana mode:** `https://yonoyuru.github.io/Kana-Trainer/?mode=katakana`

## ✨ Key Features

* **🎯 Script Selector (Landing Page):** Clean separation between **Hiragana** (Blue theme) and **Katakana** (Cyan/Amber theme), with a quick switch button anytime.
* **📚 Complete 104 Characters per Script:**
  * **Basic (Seion):** 46 characters
  * **Dakuten & Handakuten:** 25 characters
  * **Yoon (Combinations):** 33 characters
  * Includes quick presets (`All`, `Basic`, `Dakuten`, `Yoon`, `Reset`) and per-row selection.
* **⚡ Live Romaji-to-Kana Input:** Type in standard **Romaji** or switch to live **Hiragana / Katakana** conversion (including `-` → `ー` and double consonants → `ッ` for Katakana).
* **🔊 Japanese Audio Pronunciation:** Uses Google TTS (`ja`) with an automatic Web Speech API fallback.
* **📊 Detailed Statistics & History:** Tracks total questions, correct/wrong counts, accuracy percentage, and filterable answer logs (`All` / `Wrong` / `Correct`).

## 🎮 4 Practice Modes

| Mode | Name | Overview |
| :--- | :--- | :--- |
| **Test 1** | **Instant Flashcards (0ms)** | Rapid character drilling (Random / Sequential) with Romaji toggle and audio playback. |
| **Test 2** | **Typing Quiz** | Type answers in Romaji or live Kana. Supports `1`–`5` quick shortcuts when a single row is selected. |
| **Test 3** | **Audio Quiz** | Listen to Japanese pronunciation and answer via **Typing** or **Multiple-Choice Boxes** (2–10 boxes). |
| **Test 4** | **Word Practice (TSV)** | Vocabulary drills with 3 sub-modes: **Text → Type**, **Audio → Type**, and **Guess Meaning (ID / EN)**. Requires selecting at least 1 character row, automatically filtering words to match the selected rows, plus custom `.tsv` upload. |

## ⌨️ Keyboard Shortcuts

| Key | Action | Applies To |
| :--- | :--- | :--- |
| `Enter` | Next character (0ms) / Submit answer & continue | Test 1, 2, 3, 4 |
| `1` | Toggle Romaji visibility | Test 1 |
| `2` | Replay audio (when input is unfocused) | Test 1, 3, 4 |
| `1` – `5` | Quick answer (when 1 row is selected & input is unfocused) | Test 2 |
| `Esc` | Return to Home / Finish & view statistics | All Views |

## 📁 Repository Structure

```text
Kana-Trainer/
├── index.html      # Main entry (landing page + all practice views + dynamic loader)
├── styleH.css      # Hiragana theme & Landing Page stylesheet
├── scriptH.js      # 104 Hiragana data, Romaji→Hiragana converter, & quiz logic
├── wordsH.tsv      # Hiragana vocabulary list for Test 4 (TSV format)
├── styleK.css      # Katakana theme stylesheet
├── scriptK.js      # 104 Katakana data, Romaji→Katakana converter, & quiz logic
└── wordsK.tsv      # Katakana vocabulary list for Test 4 (TSV format)
```

## 🚀 Running Locally

1. Clone this repository:

   ```bash
   git clone https://github.com/YonoYuru/Kana-Trainer.git
   cd Kana-Trainer
   ```
2. Serve the folder using a local server so `wordsH.tsv` and `wordsK.tsv` load automatically (e.g., Python or VS Code **Live Server**):

   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.

> **Note:** Opening `index.html` directly (`file://`) also works using the built-in default word list as a fallback, or by loading a `.tsv` file manually in Test 4.

## 🧩 Custom TSV Format (Test 4)

You can create your own compact vocabulary list in **TSV** format (columns separated by a `Tab` character) and load it via the **Muat TSV** button in Test 4 Setup:

```tsv
kana	romaji	id	en
カメラ	kamera	kamera	camera
コーヒー	koohii	kopi	coffee
```

* The header row (`kana	romaji	id	en`) is optional.
* Blank lines and comment lines starting with `#` are automatically ignored.
* Words in Test 4 are automatically filtered based on your selected character rows (e.g., selecting only the **A Row** will only include words like `あい` or `いえ`).

## 🛠️ Troubleshooting

* **No audio in Test 1 / 3 / 4:** Make sure your browser tab is unmuted and you have interacted with the page at least once (browser autoplay policy). If Google TTS is blocked on your network, it automatically falls back to the browser's Web Speech API.
* **`wordsH.tsv` / `wordsK.tsv` fails to load locally:** Browsers block `fetch()` over `file://`. Run a local server or use the live version on **[GitHub Pages](https://yonoyuru.github.io/Kana-Trainer/)**.