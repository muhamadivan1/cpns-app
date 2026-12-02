# Dokumentasi Latihan SKD CPNS

Versi 2, 30 November 2026.

## 1. PRD (Product Requirements Document)

### Latar belakang

Pendaftaran CPNS 2026 dibuka 27 November sampai 21 Desember 2026 dan SKD dijadwalkan 2 sampai 21 Februari 2027. Pelamar butuh satu tempat untuk belajar materi, berlatih soal dengan pembahasan, mengukur diri lewat try out berformat resmi, dan memilih formasi yang sesuai latar pendidikannya, langsung dari HP.

### Pengguna

Pelamar CPNS lulusan S1 atau S2. Persona utama: lulusan S-1 dan S-2 Sistem Informasi yang menyiapkan SKD sambil bekerja.

### Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran |
| --- | --- |
| Lolos ambang SKD 2026 | Nilai try out konsisten di atas TWK 65, TIU 80, TKP 166 |
| Waktu pengerjaan cukup | Rata-rata di bawah 54 detik per soal, jumlah soal lambat menurun |
| Memilih formasi tepat | Pengguna tahu formasi mana yang menerima prodinya dan syarat apa yang belum terpenuhi |

### Kebutuhan fungsional

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F1 | Rangkuman materi per subtes (26 bab) | Tinggi |
| F2 | Latihan per subtes dengan saring topik, tingkat, belum dijawab, salah, ditandai, dan pembahasan langsung | Tinggi |
| F3 | Soal figural SVG: serial, analogi, ketidaksamaan, matriks 3 × 3 | Tinggi |
| F4 | Try out 110 soal 100 menit (3 paket), Mini CAT, dan fokus per subtes | Tinggi |
| F5 | Hasil try out: nilai skala asli, status per jenis formasi, per topik, waktu, kunci, pembahasan dengan saringan | Tinggi |
| F6 | Detektor soal lambat lebih dari 54 detik | Sedang |
| F7 | Antrean soal salah sampai benar dua kali berturut-turut | Tinggi |
| F8 | Statistik ketepatan dan waktu per topik, grafik riwayat try out | Sedang |
| F9 | Daftar formasi 2026 dari SSCASN dan pengumuman instansi, kecocokan profil, cek syarat | Tinggi |
| F10 | Kalkulator nilai SKD dan nilai akhir, jadwal seleksi, checklist berkas | Sedang |
| F11 | Tema otomatis, terang, gelap | Sedang |
| F12 | Bisa dipasang di layar utama HP dan dibuka offline | Sedang |

### Kebutuhan nonfungsional

- Berjalan tanpa server dan tanpa instalasi, cukup hosting statis.
- Responsif sampai lebar 360 piksel.
- Data pengguna hanya disimpan di `localStorage` perangkat.
- Kontras warna terbaca pada tema terang dan gelap, fokus keyboard terlihat.

### Batasan

- Soal disusun baru mengikuti kisi-kisi, bukan soal asli CAT. Skor TKP adalah perkiraan.
- Aplikasi tidak memanggil API SSCASN secara langsung. Data formasi berupa salinan yang diperbarui manual.

## 2. UML

### Use case

```mermaid
flowchart LR
  U((Pelamar))
  U --> M[Membaca rangkuman]
  U --> L[Latihan per topik]
  U --> T[Try out berwaktu]
  T --> H[Melihat nilai, kunci, pembahasan]
  U --> R[Mengulang soal salah]
  U --> S[Melihat statistik]
  U --> P[Mengisi profil]
  P --> F[Melihat kecocokan formasi]
  U --> K[Menghitung nilai di kalkulator]
  U --> C[Mencentang berkas]
  U --> E[Mengganti tema]
```

### Class diagram (model data)

```mermaid
classDiagram
  class Soal { id; s; lv; topic; q; o; a; e; stem; of }
  class SesiTryOut { mode; ids; ans; t; flag; i; end; done; order }
  class RiwayatTO { at; name; TWK; TIU; TKP; total; lulus }
  class Profil { nama; s1; ipk1; s2; ipk2; usia; toefl; hr; jalur }
  class SoalSalah { id; streak; at }
  class FormasiSSCASN { jabatan; instansi; lokasi; kebutuhan[4] }
  class FormasiInstansi { ins; jab; jen; prodi; f; usia; ipk; toefl }
  class Ambang { nama; aturan; cek() }
  SesiTryOut "1" --> "30..110" Soal
  SesiTryOut --> RiwayatTO : simEnd()
  Soal --> SoalSalah : record()
  Profil --> FormasiSSCASN : matchSscasn()
  RiwayatTO --> Ambang : cek()
```

### Sequence: try out sampai pembahasan

```mermaid
sequenceDiagram
  actor P as Pelamar
  participant UI as Halaman
  participant LS as localStorage
  P->>UI: Pilih paket try out
  UI->>UI: MODES[mode].build() menyusun 110 soal
  UI->>LS: simpan sesi
  loop setiap soal
    P->>UI: pilih jawaban, pindah soal
    UI->>UI: addTime() mencatat detik per soal
    UI->>LS: simpan jawaban
  end
  P->>UI: Selesai (atau waktu habis)
  UI->>UI: simScore() ke skala 150/175/225
  UI->>LS: simpan riwayat dan soal salah
  UI-->>P: nilai, status ambang, soal lambat, kunci, pembahasan
```

## 3. Arsitektur

```mermaid
flowchart TB
  subgraph Hosting statis
    GH[GitHub Pages]
  end
  subgraph Peramban
    SW[sw.js: cache offline]
    IDX[index.html + css/app.css]
    subgraph Data
      D1[data-soal.js + data-soal-tambahan.js]
      D2[data-materi.js]
      D3[data-formasi.js]
      D4[data-sscasn.js]
    end
    APP[app.js: state, render, event]
    LS[(localStorage skd-v2)]
  end
  GH --> SW --> IDX --> APP
  APP --> D1 & D2 & D3 & D4
  APP <--> LS
  OP[Pengelola] -- salin data formasi --> D4
  SSC[SSCASN Daftar Formasi] -. dibaca manual .-> OP
```

Aplikasi berupa satu halaman statis tanpa pustaka. `app.js` memegang state (`D` yang disimpan, `S` untuk tampilan), merender tampilan berdasarkan hash URL (`#beranda`, `#materi`, `#latihan`, `#tryout`, `#review`, `#formasi`, `#alat`), dan menangani event lewat delegasi.

## 4. BPMN

### Proses persiapan pelamar

```mermaid
flowchart LR
  S((Mulai)) --> A[Isi profil dan cek syarat]
  A --> B{Prodi diterima formasi?}
  B -- Tidak --> X[Cari formasi lain di SSCASN]
  X --> B
  B -- Ya --> C[Siapkan berkas dan daftar sebelum 21 Des 2026]
  C --> D[Baca materi]
  D --> E[Latihan dan pembahasan]
  E --> F[Ulangi soal salah]
  F --> G[Try out 110 soal]
  G --> H{Lewat ambang dan soal lambat sedikit?}
  H -- Belum --> D
  H -- Sudah --> I[SKD 2 sampai 21 Feb 2027]
  I --> Z((Selesai))
```

### Proses pembaruan data formasi

```mermaid
flowchart LR
  A((Formasi baru diumumkan)) --> B[Buka SSCASN Daftar Formasi]
  B --> C[Saring Nama Pendidikan]
  C --> D[Catat jabatan, instansi, lokasi, kebutuhan]
  D --> E[Perbarui js/data-sscasn.js]
  E --> F[Commit dan push]
  F --> G((GitHub Pages terbarui))
```

## 5. Dokumen pendukung

### Sumber data

| Data | Sumber |
| --- | --- |
| Ambang batas SKD 2026 | Kepmenpan RB 674/2026, dikutip pengumuman Kejaksaan RI PENG-1/C/Cp.2/11/2026 |
| Jadwal seleksi 2026 | Surat Kepala BKN 7758/B-KS.04.01/SD/K/2026, dikutip pengumuman Kejaksaan RI dan Mahkamah Agung |
| Formasi Kejaksaan RI (1.660) | Pengumuman PENG-1/C/Cp.2/11/2026 |
| Formasi Mahkamah Agung (4.430) | Pengumuman 34/SEK/PENG.KP1.1.2/XI/2026 |
| Formasi S-1 dan S-2 Sistem Informasi | https://sscasn.bkn.go.id/daftar-formasi/ per 30 November 2026 |
| Jumlah formasi 2024 | Setkab, 250.407 formasi |

### Kunci localStorage

| Kunci | Isi |
| --- | --- |
| `skd-v2` | Jawaban latihan, waktu per soal, tanda, soal salah, riwayat try out, profil, checklist berkas, tema, sesi try out berjalan |

### Pengujian yang dijalankan

- Validasi 201 soal: 5 opsi, kunci valid, opsi tidak ganda, skor TKP 1 sampai 5 unik, matriks berisi 8 sel.
- Uji alur di peramban headless ukuran HP: latihan, try out 110 soal sampai hasil, lanjut sesi setelah muat ulang, soal salah, formasi dan pencarian, kalkulator, checklist, tema gelap. Tidak ada galat JavaScript.
