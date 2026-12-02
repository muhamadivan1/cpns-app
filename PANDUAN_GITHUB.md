# Panduan push ke GitHub (akun muhamadivan1)

Ada dua repositori:

| Repositori | Isi | Hasil |
| --- | --- | --- |
| `latihan-skd-cpns` (sudah ada) | isi folder `web/` saja | Web di https://muhamadivan1.github.io/latihan-skd-cpns/ |
| `cpns-2026-app` (baru) | seluruh folder `cpns-app` (web, mobile, tools, data) | Arsip kode lengkap, termasuk aplikasi Expo |

Semua perintah di bawah dijalankan di **PowerShell**. Git sudah terpasang (versi 2.42).

## 0. Sekali saja: identitas Git dan login

```powershell
git config --global user.name "muhamadivan1"
git config --global user.email "email-github-anda@contoh.com"
```

Saat pertama kali `git push`, jendela login GitHub akan muncul. Pilih **Sign in with your browser**. Jangan tempel password di terminal.

---

## A. Perbarui web di repo `latihan-skd-cpns`

Link web lama tetap sama, isinya diganti versi baru.

```powershell
cd "$HOME\Documents"
git clone https://github.com/muhamadivan1/latihan-skd-cpns.git
cd latihan-skd-cpns
```

> Kalau folder `latihan-skd-cpns` sudah pernah di-clone, cukup `cd` ke sana lalu `git pull`.

Salin isi `web/` ke repo, menimpa file lama (folder `.git` tidak tersentuh):

```powershell
robocopy "C:\Users\Muhamad Ivan\OneDrive - Telkom University\Documents\CPNS\cpns-app\web" . /E /XD .git
```

Pastikan ada file `.nojekyll`, lalu commit dan push:

```powershell
git add -A
git commit -m "Tambah Cari Formasi SSCASN, instansi, rasio pelamar, gaji"
git push
```

Cek di GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**. Tunggu 1-2 menit, buka https://muhamadivan1.github.io/latihan-skd-cpns/.

> Karena ada service worker, buka sekali lalu muat ulang (atau Ctrl+Shift+R) agar versi baru tampil.

---

## B. Simpan seluruh proyek di repo baru `cpns-2026-app`

1. Buat repo kosong di https://github.com/new
   - Name: `cpns-2026-app`
   - Public atau Private, terserah
   - **Jangan** centang README, .gitignore, atau license
2. Folder `mobile` punya `.git` sendiri dari template Expo. Hapus agar tidak jadi repo di dalam repo:

```powershell
cd "C:\Users\Muhamad Ivan\OneDrive - Telkom University\Documents\CPNS\cpns-app"
Remove-Item -Recurse -Force mobile\.git
```

3. Buat `.gitignore` di akar proyek:

```powershell
@'
node_modules/
.expo/
dist/
web-build/
*.log
.claude/settings.local.json
'@ | Out-File -Encoding utf8 .gitignore
```

4. Commit dan push:

```powershell
git init -b main
git add -A
git commit -m "CPNS 2026: web, aplikasi Expo, dan alat data"
git remote add origin https://github.com/muhamadivan1/cpns-2026-app.git
git push -u origin main
```

Ukuran terbesar sekitar 4,6 MB per file, aman di bawah batas GitHub 100 MB.

---

## C. Alur kerja berikutnya

Setelah mengubah kode atau data:

```powershell
cd "C:\Users\Muhamad Ivan\OneDrive - Telkom University\Documents\CPNS\cpns-app"
git add -A
git commit -m "jelaskan perubahan"
git push
```

Lalu sesuai bagian yang berubah:

- **Web:** ulangi langkah A (robocopy, commit, push di `latihan-skd-cpns`). Naikkan `CACHE` di `web/sw.js` agar HP mengambil versi baru.
- **HP (Expo Go):** dari folder `mobile`:

```powershell
cd mobile
npx eas-cli update --channel main --environment production --message "jelaskan perubahan"
```

QR Expo Go tidak berubah.

## Masalah umum

| Pesan | Solusi |
| --- | --- |
| `rejected ... fetch first` | Jalankan `git pull --rebase` lalu `git push` lagi |
| `remote origin already exists` | `git remote set-url origin https://github.com/muhamadivan1/cpns-2026-app.git` |
| `Permission denied` / 403 | Login lagi: `git credential-manager github login` |
| Web masih versi lama | Ctrl+Shift+R, atau hapus data situs di pengaturan browser |
