# CPNS 2026: aplikasi web dan HP

| Folder | Isi |
| --- | --- |
| `web/` | Aplikasi web statis (tanpa build). Siap diunggah ke GitHub Pages: isi folder ini menjadi akar repositori. |
| `mobile/` | Aplikasi Expo (Expo Go), fitur sama: cari formasi, instansi dan rasio, latihan, try out, gaji, jadwal, berkas. |
| `tools/` | Skrip pembuat data dan server lokal. |
| `data-raw/` | Snapshot mentah Daftar Formasi SSCASN. |

## Menjalankan

```
node tools/serve.js web 5173      # web di http://localhost:5173
cd mobile && npx expo start       # pindai QR dengan Expo Go
```

## Memperbarui data formasi

1. Buka https://sscasn.bkn.go.id/daftar-formasi/ di peramban, buka DevTools > Network, lalu ambil respons `api-rekrutmen.bkn.go.id/portal/api/spf/...` dan simpan ringkasannya ke `data-raw/sscasn-YYYY-MM-DD.json` (format sama dengan file yang ada).
2. Perbarui angka pelamar, kuota, dan aturan SKB di `tools/instansi.js` (`BKN_TANGGAL`, `bkn: [pelamar, submit]`).
3. Jalankan `node tools/build-data.js data-raw/sscasn-YYYY-MM-DD.json`. Ini menulis `web/js/data-fd.js`, `mobile/src/data/fd.json`, dan `mobile/src/data/learn.json`.
4. Naikkan `CACHE` di `web/sw.js`, lalu unggah ulang web dan jalankan `npx eas-cli update --branch main` untuk HP.

Angka pelamar per instansi juga bisa diisi manual di menu Rasio Pelamar (web) atau Instansi (HP), tersimpan di perangkat.

## GitHub Pages

Salin isi `web/` ke repositori, aktifkan Settings > Pages > Deploy from branch `main` / root. Langkah lengkap di `web/PANDUAN_GITHUB.md`.

## QR Expo Go (permanen)

`QR-ExpoGo.png` membuka `exp://u.expo.dev/2ba2ac14-89ec-4835-9a77-80689df1cd1c?runtime-version=exposdk%3A58.0.0&channel-name=main`.
QR ini tetap sama selama update diterbitkan ke channel `main` dengan Expo SDK 58:

```
cd mobile
npx eas-cli update --channel main --environment production --message "isi perubahan"
```

Proyek EAS: https://expo.dev/accounts/ivan01/projects/cpns-2026
