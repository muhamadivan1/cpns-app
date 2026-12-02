# Latihan SKD CPNS

Aplikasi web untuk persiapan Seleksi Kompetensi Dasar (SKD) CPNS 2026. Bisa dibuka di HP maupun laptop, mendukung tema terang dan gelap, dan tetap bisa dipakai tanpa internet setelah dibuka sekali dari GitHub Pages.

Demo: https://muhamadivan1.github.io/latihan-skd-cpns/

## Fitur

| Menu | Isi |
| --- | --- |
| Beranda | Hitung mundur pendaftaran dan SKD, progres per subtes, alur belajar |
| Cari Formasi | Seluruh 23.441 baris Daftar Formasi SSCASN (141.009 kebutuhan). Filter: kata kunci, prodi, instansi, jenis pengadaan dan formasi, provinsi, bentuk SKB (CAT saja / ada tes tambahan / jenis tes tertentu), syarat tambahan (TOEFL, surat sehat, belum menikah, SKCK, STR), disabilitas, usia, gaji, jumlah kebutuhan, rasio pelamar. Favorit dan detail per formasi |
| Instansi | Kuota, pelamar, submit, pelamar per kursi, bentuk SKB dan bobotnya per instansi |
| Persaingan | Peta persaingan, formasi S-2 dan S-1 SI, rekomendasi |
| Rasio Pelamar | Grafik pelamar per kursi semua instansi dan isian manual saat BKN merilis angka baru |
| Gaji | Perkiraan gaji bersih CPNS/PNS dari PP 5/2024 |
| Materi | 26 bab rangkuman TWK, TIU, dan TKP, termasuk pola soal 2026 |
| Latihan | 201 soal dengan pembahasan, saring per topik, tingkat, belum dijawab, salah, ditandai |
| Try Out | 3 paket 110 soal 100 menit, Mini CAT, dan latihan fokus per subtes, lengkap dengan kunci, pembahasan, dan detektor soal lambat |
| Soal Salah | Pengulangan sampai benar dua kali berturut-turut, statistik per topik, grafik riwayat try out |
| Formasi 2026 | Salinan Daftar Formasi SSCASN untuk S-1 dan S-2 Sistem Informasi, pengumuman Kejaksaan RI dan Mahkamah Agung, kecocokan profil, cek syarat |
| Alat | Kalkulator nilai SKD dan nilai akhir, jadwal seleksi 2026, checklist berkas |

## Menjalankan di komputer

Buka `index.html` langsung di peramban. Tidak perlu instalasi.

## Catatan

- Soal disusun baru mengikuti kisi-kisi resmi, bukan soal asli CAT. Skor TKP adalah perkiraan.
- Data formasi adalah salinan SSCASN per 2 Desember 2026. Angka pelamar dari BKN per 1 Desember 2026 09.49 WIB. Bentuk SKB dirangkum dari pengumuman instansi. Cek ulang di https://sscasn.bkn.go.id/daftar-formasi/ sebelum mendaftar.

Panduan unggah ke GitHub ada di `PANDUAN_GITHUB.md`. Dokumentasi PRD, UML, arsitektur, dan BPMN ada di `docs/DOKUMENTASI.md`.
