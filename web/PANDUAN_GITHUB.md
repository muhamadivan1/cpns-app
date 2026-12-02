# Panduan GitHub: Latihan SKD CPNS

Hasil akhirnya: aplikasi terbuka di **https://muhamadivan1.github.io/latihan-skd-cpns/** dan bisa dipasang di layar utama HP.

## 0. Persiapan (sekali saja)

1. Pasang Git dari https://git-scm.com/downloads lalu buka **Git Bash** (Windows) atau Terminal.
2. Atur identitas Git:

```bash
git config --global user.name "muhamadivan1"
git config --global user.email "muhammadivan174@gmail.com"
```

3. Ekstrak `latihan-skd-cpns.zip` ke folder kerja, misalnya `D:/proyek/latihan-skd-cpns`. Isinya:

```
latihan-skd-cpns/
├── index.html
├── manifest.webmanifest
├── icon.svg
├── sw.js
├── .nojekyll
├── README.md
├── PANDUAN_GITHUB.md
├── css/app.css
├── js/
│   ├── data-soal.js
│   ├── data-soal-tambahan.js
│   ├── data-materi.js
│   ├── data-formasi.js
│   ├── data-sscasn.js
│   └── app.js
└── docs/DOKUMENTASI.md
```

## 1. Buat repositori di GitHub

1. Buka https://github.com/new
2. Repository name: `latihan-skd-cpns`
3. Pilih **Public** (GitHub Pages gratis hanya untuk repo publik).
4. Jangan centang README, .gitignore, atau license. Klik **Create repository**.

## 2. Siapkan Git di folder proyek

```bash
cd D:/proyek/latihan-skd-cpns
git init -b main
git remote add origin https://github.com/muhamadivan1/latihan-skd-cpns.git
```

## 3. Commit berurutan

Jalankan satu per satu dari atas ke bawah. Setiap commit menambah satu bagian, jadi grafik kontribusi dan riwayat proyek terlihat rapi.

```bash
# 1. README
git add README.md
git commit -m "docs: tambah README proyek latihan SKD CPNS"

# 2. Kerangka halaman, gaya, ikon, dan manifest supaya bisa dipasang di HP
git add index.html css/app.css icon.svg manifest.webmanifest
git commit -m "feat: kerangka halaman responsif dengan tema terang dan gelap"

# 3. Bank soal dasar
git add js/data-soal.js
git commit -m "feat: bank soal TWK, TIU, TKP dengan pembahasan dan soal figural SVG"

# 4. Soal pola 2026
git add js/data-soal-tambahan.js
git commit -m "feat: soal pola 2026 (penalaran induktif, matriks figural 3x3, TKP enam aspek)"

# 5. Rangkuman materi
git add js/data-materi.js
git commit -m "feat: rangkuman materi 26 bab untuk TWK, TIU, dan TKP"

# 6. Data pengumuman instansi
git add js/data-formasi.js
git commit -m "feat: data formasi, syarat, jadwal, dan ambang batas CPNS 2026"

# 7. Salinan daftar formasi SSCASN
git add js/data-sscasn.js
git commit -m "data: salinan daftar formasi SSCASN untuk S-1 dan S-2 Sistem Informasi"

# 8. Logika aplikasi
git add js/app.js
git commit -m "feat: latihan, try out berwaktu, soal salah, statistik, formasi, dan kalkulator"

# 9. Mode offline untuk GitHub Pages
git add sw.js .nojekyll
git commit -m "feat: service worker agar aplikasi bisa dibuka tanpa internet"

# 10. Dokumentasi
git add docs/DOKUMENTASI.md
git commit -m "docs: PRD, UML, arsitektur, dan BPMN"

# 11. Panduan ini
git add PANDUAN_GITHUB.md
git commit -m "docs: panduan push dan deploy ke GitHub Pages"
```

Cek hasilnya dengan `git log --oneline`. Harus ada 11 baris.

## 4. Push

```bash
git push -u origin main
```

Saat pertama kali, Git akan meminta login. Pilih **Sign in with your browser** lalu setujui di GitHub. Jika diminta kata sandi di terminal, gunakan **Personal Access Token**, bukan kata sandi akun: buka https://github.com/settings/tokens, pilih Generate new token (classic), centang `repo`, salin tokennya, lalu tempel sebagai kata sandi.

## 5. Deploy ke GitHub Pages (github.io)

1. Buka https://github.com/muhamadivan1/latihan-skd-cpns/settings/pages
2. Bagian **Build and deployment**, Source: **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**, lalu klik **Save**.
4. Tunggu 1 sampai 3 menit. Pantau di tab **Actions** sampai tanda centang hijau muncul.
5. Buka **https://muhamadivan1.github.io/latihan-skd-cpns/**

## 6. Pasang di HP

- **Android (Chrome):** buka alamat di atas, ketuk menu titik tiga, pilih **Tambahkan ke layar utama** atau **Instal aplikasi**.
- **iPhone (Safari):** ketuk tombol Bagikan, pilih **Tambahkan ke Layar Utama**.

Setelah dibuka sekali dengan internet, aplikasi tetap bisa dibuka saat offline.

## 7. Memperbarui aplikasi nanti

Contoh saat data formasi SSCASN diperbarui:

```bash
git add js/data-sscasn.js
git commit -m "data: perbarui salinan formasi SSCASN per <tanggal>"
git push
```

Jika setelah update HP masih menampilkan versi lama, ubah `var CACHE = 'skd-v2';` di `sw.js` menjadi `'skd-v3'`, commit, push, lalu buka ulang aplikasinya.

## Masalah umum

| Masalah | Solusi |
| --- | --- |
| `remote origin already exists` | `git remote set-url origin https://github.com/muhamadivan1/latihan-skd-cpns.git` |
| `failed to push ... rejected` karena repo sudah berisi README | `git pull origin main --allow-unrelated-histories` lalu `git push` |
| Halaman github.io 404 | Pastikan repo Public, Pages memakai branch main folder root, dan tunggu proses di tab Actions selesai |
| Tampilan berantakan | Pastikan folder `css/` dan `js/` ikut ter-commit (`git status` harus bersih) |
