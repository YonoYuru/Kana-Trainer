<div align="center">

# 🇯🇵 Kana Trainer — Hiragana, Katakana, Mix & Vocab

**Fast, Lightweight, Keyboard-First Web App for Mastering Hiragana, Katakana & Japanese Vocabulary**\
*Aplikasi Web Ringan, Cepat, dan Keyboard-First untuk Melatih Hiragana, Katakana, & Kosakata Jepang*

[![Live Demo](https://img.shields.io/badge/%E2%96%B6_Live_Demo-GitHub_Pages-16A34A?style=for-the-badge)](https://yonoyuru.github.io/Kana-Trainer/) [![License](https://img.shields.io/badge/License-CC_BY--NC--SA_4.0-475569?style=for-the-badge)](LICENSE) [![PWA Ready](https://img.shields.io/badge/PWA-Installable-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](#) [![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#) [![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#) [![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-Zero_Deps-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#) [![Kana](https://img.shields.io/badge/%E3%81%B2%E3%82%89%E3%81%8C%E3%81%AA_&_%E3%82%AB%E3%82%BF%E3%82%AB%E3%83%8A-208_Chars-BC002D?style=for-the-badge)](#) [![Vocab](https://img.shields.io/badge/%E8%AA%9E%E5%BD%99_Vocab-Falling_Tiles-7C3AED?style=for-the-badge)](#)

🚀 **Coba Langsung di Browser / Try Live Now:** **<https://yonoyuru.github.io/Kana-Trainer/>**

🌐 **Language / Bahasa:** [🇮🇩 Bahasa Indonesia](#-bahasa-indonesia) | [🇬🇧 English](#-english)

</div>

---

# 🇮🇩 Bahasa Indonesia

*Latihan Hiragana, Katakana, Mix Test, dan Kosakata bertema tanpa ribet—tanpa login, tanpa iklan, tanpa framework berat. Langsung buka dan latih kecepatan baca, ketik, serta pendengaranmu.*

## 📑 Daftar Isi (ID)

 1. [Tentang Proyek](#-tentang-proyek)
 2. [Akses Web (Live Demo)](#-akses-web-live-demo)
 3. [Fitur Utama](#-fitur-utama)
 4. [Mode Latihan](#-mode-latihan)
 5. [Daftar Shortcut Keyboard](#-daftar-shortcut-keyboard)
 6. [Struktur Repositori](#-struktur-repositori)
 7. [Cara Menjalankan Secara Lokal](#-cara-menjalankan-secara-lokal)
 8. [Format TSV (Test 4 & Vocab)](#-format-tsv-test-4--vocab)
 9. [Troubleshooting](#-troubleshooting)
10. [Lisensi](#-lisensi)

## 📖 Tentang Proyek

**Kana Trainer** adalah aplikasi web statis yang dibangun menggunakan **HTML, CSS, dan Vanilla JavaScript murni** (tanpa dependensi eksternal). Dirancang khusus untuk latihan intensif dengan respons **0ms**, kontrol penuh via *keyboard*, serta pemisahan tema dan kamus untuk **Hiragana**, **Katakana**, **Mix Test**, dan **Vocab**.

Saat halaman pertama kali dibuka, kamu akan disambut oleh layar pemilihan mode. Setelah memilih, aplikasi otomatis memuat tema, skrip, dan daftar kosakata khusus untuk mode tersebut.

## 🌐 Akses Web (Live Demo)

Tidak perlu instalasi apa pun! Kamu bisa langsung membuka dan berlatih melalui GitHub Pages di sini:

👉 **<https://yonoyuru.github.io/Kana-Trainer/>**

* **Mode Hiragana:** `https://yonoyuru.github.io/Kana-Trainer/?mode=hiragana`
* **Mode Katakana:** `https://yonoyuru.github.io/Kana-Trainer/?mode=katakana`
* **Mode Mix Test:** `https://yonoyuru.github.io/Kana-Trainer/?mode=mix`
* **Mode Vocab:** `https://yonoyuru.github.io/Kana-Trainer/?mode=vocab`

> **📱 Install sebagai Aplikasi (PWA):** Buka tautan di Chrome mobile, ketuk menu titik tiga (`⋮`), lalu pilih **Instal aplikasi** untuk memasukkannya ke layar utama layaknya aplikasi *native* (tanpa *address bar*).

## ✨ Fitur Utama

* **📱 Progressive Web App (PWA):** Dilengkapi `manifest.json` dan `icon-512.png` sehingga bisa diinstal langsung ke layar utama HP/desktop.
* **🎯 4 Mode di Landing Page:** Pemisahan bersih antara **Hiragana**, **Katakana**, **Mix Test**, dan **Vocab** dengan tombol ganti mode kapan saja.
* **📚 104 Huruf Lengkap per Aksara:**
  * **Dasar (Seion):** 46 huruf
  * **Dakuten & Handakuten:** 25 huruf
  * **Yoon (Kombinasi):** 33 huruf
  * Dilengkapi tombol *Quick Select* (`Pilih Semua`, `Dasar`, `Dakuten`, `Yoon`, `Reset`) dan seleksi bebas per baris.
* **🎮 Vocab Falling Tiles & Flashcard:**
  * Pilih jenis huruf (`H + K`, `Hiragana`, atau `Katakana`) serta tema kosakata (*Keluarga*, *Kendaraan*, *Hewan*, *Tumbuhan*, *Dasar*, dll.) secara multi-select.
  * Mode **Falling Tiles**: kotak berisi **Kanji** (baris atas, bisa ON/OFF) dan **Kana** (baris bawah) jatuh dari posisi horizontal acak dengan **auto-clear + efek laser**, berubah menampilkan arti **ID/EN** sejenak sebelum memudar.
  * Progresi kecepatan & jumlah gelombang bertahap (**maks. 3 spawn bersamaan**, **maks. 6 aktif di jalur**, **HP = 10**).
* **⚡ Konversi Ketik Langsung (Live IME):** Bisa menjawab pakai **Romaji** biasa atau mode **Kana** otomatis saat mengetik (tanpa perlu ganti keyboard sistem).
* **🔊 Audio Pelafalan Jepang:** Menggunakan Web Speech API (`ja-JP`) / Google TTS untuk latihan pendengaran dan pelafalan.
* **📊 Statistik & Riwayat Detail:** Menampilkan total soal, jumlah benar/salah, persentase akurasi, rata-rata waktu per soal, nilai huruf (S–D), dan filter riwayat jawaban (`Semua` / `Salah` / `Benar`).

## 🎮 Mode Latihan

### Hiragana & Katakana (Test 1–4)

| Mode | Nama | Deskripsi Singkat |
| :--- | :--- | :--- |
| **Test 1** | **Flashcard Cepat (0ms)** | Latihan hafalan huruf instan (Acak / Urutan) dengan *toggle* Romaji dan tombol suara. |
| **Test 2** | **Kuis Ketik** | Tebak huruf dengan mengetik Romaji atau Kana. Mendukung *shortcut* angka `1`–`5` saat 1 baris dipilih. |
| **Test 3** | **Kuis Suara** | Dengarkan pelafalan huruf lalu jawab lewat mode **Ketik** atau **Pilihan Kotak** (2–10 kotak). |
| **Test 4** | **Latihan Kata (TSV)** | Latihan kosakata lengkap dengan 3 sub-mode: **Teks → Ketik**, **Suara → Ketik**, dan **Tebak Arti (ID / EN)** + fitur **Muat TSV** kustom. |

### Mix Test & Vocab

| Mode | Nama | Deskripsi Singkat |
| :--- | :--- | :--- |
| **Mix Test** | **Gabung Hiragana & Katakana** | Kombinasi acak 1–6 huruf dari baris Hiragana & Katakana terpilih (Teks, Suara, atau Teks + Suara). |
| **Vocab (Falling Tiles)** | **Tembak Kotak Kosakata** | Kotak Kanji + Kana jatuh acak. Ketik Romaji/Kana langsung *auto-clear* dengan laser, menampilkan arti ID/EN sebelum *fade out*. |
| **Vocab (Flashcard)** | **Flashcard Kosakata** | Latihan santai per tema pilihan dengan *toggle* Kanji, Romaji, Arti (ID/EN), urutan Acak/Urutan, dan suara. |

## ⌨️ Daftar Shortcut Keyboard

| Tombol | Fungsi | Berlaku di |
| :--- | :--- | :--- |
| `Enter` | Ganti huruf/kata (0ms) / Kirim jawaban & lanjut | Test 1–4, Mix, Vocab Flashcard |
| `1` | *Toggle* tampilkan/sembunyikan Romaji / Arti | Test 1, Vocab Flashcard |
| `2` | Putar ulang suara | Test 1, 3, 4, Mix, Vocab Flashcard |
| `1` – `5` | Jawab cepat (jika 1 baris dipilih & fokus di luar input) | Test 2 |
| `Esc` | Kembali ke Home/Setup atau selesai & lihat statistik | Semua View |

## 📁 Struktur Repositori

```text
Kana-Trainer/
├── hiragana/
│   ├── scriptH.js      # Data 104 Hiragana & logika kuis
│   ├── styleH.css      # Stylesheet & tema Hiragana + Landing Page
│   └── wordsH.tsv      # Kosakata Hiragana (Test 4)
├── katakana/
│   ├── scriptK.js      # Data 104 Katakana & logika kuis
│   ├── styleK.css      # Stylesheet & tema Katakana
│   └── wordsK.tsv      # Kosakata Katakana (Test 4)
├── mix/
│   ├── scriptM.js      # Logika Mix Test 1–6 huruf
│   └── styleM.css      # Stylesheet & tema Mix Test (import ../hiragana/styleH.css)
├── vocab/
│   ├── scriptV.js      # Parser TSV, live Romaji→Kana IME, game loop & Flashcard
│   ├── styleV.css      # Stylesheet & tema Vocab (Falling Tiles & Flashcard)
│   └── vocab.tsv       # Master kosakata bertema (TSV)
├── icon-512.png        # Ikon aplikasi untuk PWA (512×512)
├── index.html          # Halaman utama (landing page + seluruh view + loader dinamis)
├── LICENSE             # Lisensi CC BY-NC-SA 4.0
├── manifest.json       # Konfigurasi Web App Manifest (PWA)
└── README.md           # Dokumentasi proyek
```

## 🚀 Cara Menjalankan Secara Lokal

1. *Clone* repositori ini:

   ```bash
   git clone https://github.com/YonoYuru/Kana-Trainer.git
   cd Kana-Trainer
   ```

2. Jalankan menggunakan *local server* agar file `.tsv` dapat dimuat otomatis (contoh pakai Python atau ekstensi VS Code **Live Server**):

   ```bash
   python -m http.server 8000
   ```

3. Buka `http://localhost:8000` di browser.

> **Catatan:** Membuka `index.html` secara langsung (`file://`) akan memblokir `fetch()` untuk file TSV. Selalu gunakan Live Server, Python HTTP Server, atau GitHub Pages.

## 🧩 Format TSV (Test 4 & Vocab)

### Format Test 4 (`wordsH.tsv` / `wordsK.tsv`)

```tsv
kana	romaji	id	en
カメラ	kamera	kamera	camera
コーヒー	koohii	kopi	coffee
```

### Format Vocab (`vocab/vocab.tsv`)

Kolom dipisahkan oleh karakter **Tab**. Tema/kategori baru yang kamu tambahkan akan **otomatis muncul** sebagai tombol pilihan di layar Setup Vocab. Gunakan `-` jika kata tidak memiliki kanji.

```tsv
kategori	jenis	kana	kanji	romaji	id	en
keluarga	hiragana	おかあさん	お母さん	okaasan	ibu	mother
kendaraan	katakana	バス	-	basu	bus	bus
hewan	hiragana	ねこ	猫	neko	kucing	cat
```

## 🛠️ Troubleshooting

* **Mix Test tampil polos tanpa CSS:** Pastikan di baris pertama `mix/styleM.css` tertulis `@import url("../hiragana/styleH.css");`.
* **Suara tidak keluar:** Pastikan tab browser tidak di-*mute* dan kamu sudah melakukan minimal satu klik di halaman.
* **File `.tsv` gagal dimuat:** Pastikan dijalankan lewat *local server* (`http://127.0.0.1` / `localhost`) atau GitHub Pages.
* **Opsi "Instal aplikasi" belum muncul di mobile:** Pastikan `manifest.json` dan `icon-512.png` dapat diakses via HTTPS (GitHub Pages), lalu muat ulang halaman atau bersihkan *cache* browser.

## 📄 Lisensi

**CC BY-NC-SA 4.0** — Copyright © 2026 **YonoYuru**.

* ✅ **Diperbolehkan:** Membagikan, mempelajari, dan memodifikasi kode untuk tujuan **non-komersial**, wajib mencantumkan kredit kepada **YonoYuru**, dan wajib memakai lisensi **CC BY-NC-SA 4.0** yang sama.
* ❌ **Dilarang:** Menyalin atau memakai kode ini untuk tujuan **komersial** atau mengklaimnya sebagai karya tertutup (*closed-source*).

Lihat detail lengkap di file [LICENSE](LICENSE).

---

---

# 🇬🇧 English

*Distraction-free Hiragana, Katakana, Mix Test, and themed Vocabulary practice—no login, no ads, zero heavy frameworks. Just open and drill your reading, typing, and listening speed.*

## 📑 Table of Contents (EN)

 1. [About the Project](#-about-the-project)
 2. [Live Web App](#-live-web-app)
 3. [Key Features](#-key-features)
 4. [Practice Modes](#-practice-modes)
 5. [Keyboard Shortcuts](#-keyboard-shortcuts)
 6. [Repository Structure](#-repository-structure)
 7. [Running Locally](#-running-locally)
 8. [TSV Formats (Test 4 & Vocab)](#-tsv-formats-test-4--vocab)
 9. [Troubleshooting](#-troubleshooting-1)
10. [License](#-license)

## 📖 About the Project

**Kana Trainer** is a static web application built with pure **HTML, CSS, and Vanilla JavaScript** (zero external dependencies). Designed for high-speed **0ms** drilling, full keyboard navigation, and cleanly separated themes, logic, and word banks for **Hiragana**, **Katakana**, **Mix Test**, and **Vocab**.

## 🌐 Live Web App

No installation required! Try it directly in your browser via GitHub Pages:

👉 **<https://yonoyuru.github.io/Kana-Trainer/>**

* **Hiragana mode:** `https://yonoyuru.github.io/Kana-Trainer/?mode=hiragana`
* **Katakana mode:** `https://yonoyuru.github.io/Kana-Trainer/?mode=katakana`
* **Mix Test mode:** `https://yonoyuru.github.io/Kana-Trainer/?mode=mix`
* **Vocab mode:** `https://yonoyuru.github.io/Kana-Trainer/?mode=vocab`

> **📱 Install as an App (PWA):** Open the link in mobile Chrome, tap the three-dot menu (`⋮`), and select **Install app** to add it to your home screen for a standalone app experience.

## ✨ Key Features

* **📱 Progressive Web App (PWA):** Includes `manifest.json` and `icon-512.png` so you can install it directly to your mobile/desktop home screen.
* **🎯 4 Landing Modes:** Clean separation between **Hiragana**, **Katakana**, **Mix Test**, and **Vocab**.
* **📚 Complete 104 Characters per Script:** Basic (46), Dakuten & Handakuten (25), and Yoon (33) with quick-select presets and per-row toggles.
* **🎮 Vocab Falling Tiles & Flashcard:**
  * Filter by script (`H + K`, `Hiragana`, or `Katakana`) and multi-select categories (*Family*, *Vehicles*, *Animals*, *Plants*, *Daily Basics*, etc.).
  * **Falling Tiles:** Kanji + Kana tiles drop at random horizontal positions. Typing the matching Romaji/Kana triggers **auto-clear + laser beam**, briefly revealing the ID/EN meaning before fading out.
  * Smooth difficulty scaling (**max 3 spawned simultaneously**, **max 6 active tiles**, **10 HP**).
* **⚡ Live Romaji-to-Kana Input:** Type in standard **Romaji** or switch to live **Kana** conversion without changing your OS keyboard layout.
* **🔊 Japanese Audio Pronunciation:** Supports speech playback for flashcards and listening quizzes.
* **📊 Detailed Statistics & History:** Tracks total questions, correct/wrong counts, accuracy percentage, average response time, letter grade (S–D), and filterable answer logs.

## 🎮 Practice Modes

* **Hiragana & Katakana (Test 1–4):** Flashcards (0ms), Typing Quiz, Audio Quiz (Type / Multiple-Choice Boxes), and TSV Word Practice.
* **Mix Test:** Randomly combined 1–6 character sequences from selected Hiragana and Katakana rows (Text, Audio, or Both).
* **Vocab Falling Tiles:** Fast-paced typing game with laser feedback, ID/EN reveal pause, and 10 HP survival.
* **Vocab Flashcard:** Relaxed category-based flashcard review with Kanji, Romaji, meaning toggle, and audio playback.

## ⌨️ Keyboard Shortcuts

| Key | Action | Applies To |
| :--- | :--- | :--- |
| `Enter` | Next character/word (0ms) / Submit answer | Test 1–4, Mix, Vocab Flashcard |
| `1` | Toggle Romaji / Meaning visibility | Test 1, Vocab Flashcard |
| `2` | Replay audio | Test 1, 3, 4, Mix, Vocab Flashcard |
| `1` – `5` | Quick answer (when 1 row is selected & input is unfocused) | Test 2 |
| `Esc` | Return to Home/Setup or finish & view stats | All Views |

## 📁 Repository Structure

```text
Kana-Trainer/
├── hiragana/
│   ├── scriptH.js      # 104 Hiragana data & quiz logic
│   ├── styleH.css      # Hiragana theme & Landing Page stylesheet
│   └── wordsH.tsv      # Hiragana vocabulary (Test 4)
├── katakana/
│   ├── scriptK.js      # 104 Katakana data & quiz logic
│   ├── styleK.css      # Katakana theme stylesheet
│   └── wordsK.tsv      # Katakana vocabulary (Test 4)
├── mix/
│   ├── scriptM.js      # Mix Test logic (1–6 characters)
│   └── styleM.css      # Mix Test stylesheet (imports ../hiragana/styleH.css)
├── vocab/
│   ├── scriptV.js      # TSV parser, live Romaji→Kana IME, game loop & Flashcard
│   ├── styleV.css      # Vocab theme (Falling Tiles & Flashcard)
│   └── vocab.tsv       # Master themed vocabulary list (TSV)
├── icon-512.png        # PWA app icon (512×512)
├── index.html          # Main entry (landing page + all views + dynamic loader)
├── LICENSE             # CC BY-NC-SA 4.0 License
├── manifest.json       # Web App Manifest (PWA config)
└── README.md           # Project documentation
```

## 🚀 Running Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/YonoYuru/Kana-Trainer.git
   cd Kana-Trainer
   ```

2. Run a local server so `.tsv` files can be fetched properly (e.g., Python or VS Code **Live Server**):

   ```bash
   python -m http.server 8000
   ```

3. Open `http://localhost:8000` in your browser.

## 🧩 TSV Formats (Test 4 & Vocab)

### Test 4 Format (`wordsH.tsv` / `wordsK.tsv`)

```tsv
kana	romaji	id	en
カメラ	kamera	kamera	camera
コーヒー	koohii	kopi	coffee
```

### Vocab Format (`vocab/vocab.tsv`)

Tab-separated columns. Any new `kategori` value added here automatically appears as a selectable button in Vocab Setup. Use `-` when a word has no kanji.

```tsv
kategori	jenis	kana	kanji	romaji	id	en
keluarga	hiragana	おかあさん	お母さん	okaasan	ibu	mother
kendaraan	katakana	バス	-	basu	bus	bus
hewan	hiragana	ねこ	猫	neko	kucing	cat
```

## 🛠️ Troubleshooting

* **Mix Test appears unstyled:** Ensure the first line of `mix/styleM.css` is `@import url("../hiragana/styleH.css");`.
* **No audio:** Make sure the tab is unmuted and you have interacted with the page at least once.
* **`.tsv` fails to load locally:** Always run via a local HTTP server or GitHub Pages instead of `file://`.
* **"Install app" option doesn't show up on mobile:** Verify that `manifest.json` and `icon-512.png` are accessible over HTTPS (GitHub Pages), then reload the page or clear your browser cache.

## 📄 License

**CC BY-NC-SA 4.0** — Copyright © 2026 **YonoYuru**.

* ✅ **Allowed:** Share, study, and adapt for **non-commercial** purposes only, with proper credit to **YonoYuru** and under the same **CC BY-NC-SA 4.0** license.
* ❌ **Prohibited:** Commercial use or redistributing as closed-source software is strictly prohibited.

See the [LICENSE](LICENSE) file for full details.