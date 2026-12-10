# FSA Battle – Simulasi Pertarungan Pokemon

Simulasi interaktif **Finite State Automata (DFA)** bertema pertarungan Pokemon klasik bergaya GBA. Setiap aksi pemain dan giliran lawan dimodelkan sebagai transisi state $\delta(q, \sigma)$ yang dapat dipantau secara langsung melalui indikator state, tabel transisi, dan log pertarungan.

---

## Struktur Proyek

```text
Pokemon Battle/
├── index.html                  # Struktur markup UI (tata letak 3 kolom)
├── style.css                   # Styling retro/GBA & layout responsif
├── script.js                   # Logika FSA, alur pertarungan, UI, & kontrol audio
├── FSA_Battle_Pokemon_GBA.html # Versi awal single-file (arsip)
└── assets/
    ├── audio/
    │   ├── Backsound.mp3          # Backsound default
    │   ├── Ambatukam.mp3
    │   ├── Goyang Nasi Padang.mp3
    │   └── Stecu Stecu.mp3
    └── images/
        ├── Background.jpeg        # Latar arena pertarungan
        ├── Murad.png              # Pokemon pemain (aktif awal)
        ├── Baim.png               # Pokemon cadangan pemain
        └── Bigsan.png             # Pokemon lawan
```

---

## Definisi Finite State Automata (DFA)

- **Himpunan State ($Q$):**
  `PLAYER_TURN`, `RESOLVE_ACTION`, `ENEMY_TURN`, `VICTORY`, `DEFEAT`, `ESCAPED`
- **State Awal ($q_0$):**
  `PLAYER_TURN`
- **State Akhir ($F$):**
  `VICTORY`, `DEFEAT`, `ESCAPED`
- **Alfabet Input ($\Sigma$):**
  `FIGHT`, `ITEM`, `SWITCH`, `RUN`, `ENEMY_FAINTED`, `CAPTURED`, `ESCAPED_OK`, `ACTION_DONE`, `ALL_FAINTED`, `ENEMY_DONE`, `RESTART`

### Tabel Transisi $\delta(q, \sigma)$

| State ($Q$) | Simbol Input / Event | State Tujuan $\delta(q, \sigma)$ | Kondisi / Pemicu di Game |
| :--- | :--- | :--- | :--- |
| `PLAYER_TURN` ($q_0$) | `FIGHT` | `RESOLVE_ACTION` | Pemain memilih menyerang musuh |
| `PLAYER_TURN` ($q_0$) | `ITEM` | `RESOLVE_ACTION` | Pemain memakai Potion atau Poke Ball |
| `PLAYER_TURN` ($q_0$) | `SWITCH` | `RESOLVE_ACTION` | Pemain mengganti Pokemon aktif |
| `PLAYER_TURN` ($q_0$) | `RUN` | `RESOLVE_ACTION` | Pemain mencoba kabur dari pertarungan |
| `RESOLVE_ACTION` | `ENEMY_FAINTED` | `VICTORY` | HP Bigsan turun hingga 0 |
| `RESOLVE_ACTION` | `CAPTURED` | `VICTORY` | Poke Ball berhasil menangkap Bigsan |
| `RESOLVE_ACTION` | `ESCAPED_OK` | `ESCAPED` | Percobaan kabur (`RUN`) berhasil |
| `RESOLVE_ACTION` | `ACTION_DONE` | `ENEMY_TURN` | Aksi selesai tetapi pertarungan belum berakhir |
| `ENEMY_TURN` | `ALL_FAINTED` | `DEFEAT` | Semua Pokemon di tim pemain kehabisan HP |
| `ENEMY_TURN` | `ENEMY_DONE` | `PLAYER_TURN` | Giliran serangan musuh selesai dan masih ada Pokemon siap bertarung |
| `VICTORY` (final) | `RESTART` | `PLAYER_TURN` | Tombol Restart ditekan setelah menang |
| `DEFEAT` (final) | `RESTART` | `PLAYER_TURN` | Tombol Restart ditekan setelah kalah |
| `ESCAPED` (final) | `RESTART` | `PLAYER_TURN` | Tombol Restart ditekan setelah kabur |

---

## Fitur Utama

- **Tata Letak 3 Kolom Responsif:**
  - **Kolom Kiri:** Dropdown **Panduan Cara Bermain** dan panel **Tim Pemain & Tas** (`Murad`, `Baim`, `Potion`, `Poke Ball`).
  - **Kolom Tengah:** Indikator state FSA, arena pertarungan, dialog & menu aksi (`Fight`, `Bag`, `Pokemon`, `Run`).
  - **Kolom Kanan:** Dropdown **Tabel Transisi** (dengan highlight state aktif) dan **Log transisi & pertarungan** $\delta(\text{state}, \text{input})$.
- **Kontrol Audio & Game:**
  - Pemilih backsound di topbar untuk berganti lagu dari folder `assets/audio/`.
  - Tombol mute/unmute (`🔊 Musik: ON` / `🔇 Musik: OFF`).
  - Tombol `RESTART` (aktif saat mencapai salah satu state akhir).

---

## Cara Menjalankan

1. Pastikan folder `assets/images/` dan `assets/audio/` berada satu direktori dengan `index.html`.
2. Buka [index.html](index.html) langsung di browser, atau jalankan melalui local server (misalnya ekstensi **Live Server** di VS Code).
