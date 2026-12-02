/* Data formasi dan aturan seleksi.
   Sumber 2026: Pengumuman Kejaksaan RI Nomor PENG-1/C/Cp.2/11/2026 dan
   Pengumuman Mahkamah Agung Nomor 34/SEK/PENG.KP1.1.2/XI/2026 (PDF resmi yang diunggah pengguna).
   Sumber 2024: Setkab dan pengumuman instansi 2024. */

var SUMBER = {
  kej: { nama: 'Pengumuman Kejaksaan RI PENG-1/C/Cp.2/11/2026', url: 'https://rekrutmen.kejaksaan.go.id/' },
  ma: { nama: 'Pengumuman Mahkamah Agung 34/SEK/PENG.KP1.1.2/XI/2026', url: 'https://www.mahkamahagung.go.id' },
  setkab24: { nama: 'Setkab, formasi CPNS 2024', url: 'https://setkab.go.id/pendaftaran-dimulai-20-agustus-pemerintah-buka-250-407-formasi-cpns/' },
  menpan26: { nama: 'Okezone, pernyataan MenPANRB soal 150 ribu formasi', url: 'https://www.rctiplus.com/news/detail/okezone/5514043/pendaftaran-dibuka-november--150-ribu-formasi-cpns-2026' }
};

/* Riwayat jumlah formasi nasional */
var RIWAYAT = [
  { th: '2026', total: 'Sekitar 150.000 (perkiraan MenPANRB, angka final belum diumumkan)', ket: 'Pendaftaran 27 November sampai 21 Desember 2026. SKD 2 sampai 21 Februari 2027.', src: ['menpan26', 'kej'] },
  { th: '2024', total: '250.407', ket: '114.706 formasi di 69 instansi pusat dan 135.701 di 478 instansi daerah.', src: ['setkab24'] }
];

/* Ambang batas SKD 2026 (Kepmenpan RB 674/2026, dikutip di pengumuman Kejaksaan) */
var AMBANG = {
  umum: { nama: 'Umum', aturan: 'TWK 65, TIU 80, TKP 166', cek: function (n) { return n.TWK >= 65 && n.TIU >= 80 && n.TKP >= 166; } },
  cum: { nama: 'Lulusan terbaik (cum laude)', aturan: 'Total SKD 311 dan TIU 85', cek: function (n) { return n.TWK + n.TIU + n.TKP >= 311 && n.TIU >= 85; } },
  dis: { nama: 'Penyandang disabilitas', aturan: 'Total SKD 286 dan TIU 60', cek: function (n) { return n.TWK + n.TIU + n.TKP >= 286 && n.TIU >= 60; } },
  papua: { nama: 'Putra/Putri Papua', aturan: 'Total SKD 286 dan TIU 60', cek: function (n) { return n.TWK + n.TIU + n.TKP >= 286 && n.TIU >= 60; } }
};

/* Jadwal nasional 2026 (surat Kepala BKN 7758/B-KS.04.01/SD/K/2026, dikutip Kejaksaan dan MA) */
var JADWAL = [
  ['Pengumuman seleksi', '2026-11-25', '2026-12-09'],
  ['Pendaftaran di SSCASN', '2026-11-27', '2026-12-21'],
  ['Seleksi administrasi', '2026-11-27', '2027-01-04'],
  ['Pengumuman hasil administrasi', '2027-01-05', '2027-01-08'],
  ['Masa sanggah administrasi', '2027-01-09', '2027-01-11'],
  ['Pengumuman pasca sanggah', '2027-01-14', '2027-01-16'],
  ['Pengumuman jadwal dan lokasi SKD', '2027-01-27', '2027-02-01'],
  ['Pelaksanaan SKD', '2027-02-02', '2027-02-21'],
  ['Pengumuman hasil SKD', '2027-03-01', '2027-03-07'],
  ['Pelaksanaan SKB dengan CAT', '2027-03-30', '2027-04-06'],
  ['SKB non CAT', '2027-04-03', '2027-04-12'],
  ['Pengumuman hasil akhir', '2027-04-15', '2027-04-20'],
  ['Masa sanggah hasil akhir', '2027-04-21', '2027-04-23'],
  ['Pengisian DRH NIP', '2027-05-03', '2027-05-17'],
  ['Usul penetapan NIP', '2027-05-08', '2027-05-22']
];

var PRODI_TI = ['S-1 Sistem Informasi', 'S-1 Teknik Informatika', 'S-1 Informatika', 'S-1 Teknologi Informasi', 'S-1 Ilmu Komputer'];
var HUKUM = ['S-1 Hukum', 'S-1 Ilmu Hukum'];
var HUKUM_ISLAM = ['S-1 Hukum Keluarga Islam', 'S-1 Hukum Ekonomi Syariah', 'S-1 Hukum Tata Negara Islam (Siyasah)', 'S-1 Hukum Pidana Islam (Jinayah)', 'S-1 Perbandingan Mazhab', 'dan prodi syariah sejenis'];

/* Formasi 2026.
   f = [umum, cum laude, disabilitas, putra/putri Papua]. null = jenis formasi tidak tercantum di tabel. */
var FORMASI = [
  /* ---- Kejaksaan RI, total 1.660 ---- */
  { ins: 'Kejaksaan RI', jab: 'Jaksa Ahli Pertama', jen: 'S1', kel: 'Hukum', prodi: HUKUM, f: [534, 60, 0, 6], usia: 24, ipk: 3.00, toefl: 'PBT 450 / iBT 45 / IELTS 5.0 / TOEIC 440, diunggah saat daftar', extra: 'Belum pernah menikah, tinggi minimal 160 cm (pria) dan 155 cm (wanita), BMI 18,5 sampai 25, tidak bertato dan tidak bertindik.', desk: 'Penuntutan dan pelaksanaan putusan pengadilan.', src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Sandiman Ahli Pertama', jen: 'S1', kel: 'Teknologi informasi', prodi: ['S-1 Ilmu Komputer', 'S-1 Informatika', 'S-1 Teknik Informatika', 'S-1 Teknologi Informasi', 'S-1 Sistem Informasi', 'S-1 Sistem Komputer', 'S-1 Teknik Komputer', 'D-IV Keamanan Sistem Informasi', 'D-IV Rekayasa Keamanan Siber', 'D-IV Rekayasa Kriptografi'], f: [226, 26, 0, 8], usia: 35, ipk: 3.00, toefl: 'PBT 450 / iBT 45 / IELTS 5.0 / TOEIC 440, diunggah saat daftar', extra: 'Tinggi minimal 160 cm (pria) dan 155 cm (wanita), BMI 18,5 sampai 28, tidak buta warna, tidak bertato dan tidak bertindik. SKB tambahan: praktik penanganan insiden keamanan informasi, wawancara, tes kesehatan.', desk: 'Pengamanan informasi, persandian, dan keamanan siber, termasuk penanganan insiden.', src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Pranata Komputer Terampil', jen: 'D3', kel: 'Teknologi informasi', prodi: ['D-III Teknik Informatika', 'D-III Sistem Informasi', 'D-III Teknologi Informasi', 'D-III Teknik Komputer'], f: [470, 0, 34, 16], usia: 35, ipk: 3.00, toefl: 'PBT 400 / iBT 32 / IELTS 4.5 / TOEIC 350', extra: 'Hanya untuk ijazah D-III. Ijazah yang lebih tinggi tidak bisa menggantikan.', desk: 'Pengoperasian dan pemeliharaan sistem TI, komputer, jaringan, dan pengolahan data.', src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Dokter Ahli Pertama (Umum)', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Dokter'], f: [74, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Dokter Gigi Ahli Pertama (Umum)', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Dokter Gigi'], f: [19, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Dokter Ahli Pertama (Spesialis, 10 bidang)', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Dokter Spesialis Anak, Bedah, Kedokteran Fisik dan Rehabilitasi, Forensik, Psikiatri, Obstetri dan Ginekologi, Orthopaedi, Patologi Klinik, Radiologi, Urologi'], f: [22, 0, 0, 0], usia: 40, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Dokter Ahli Muda (Subspesialis Neurologi)', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Dokter Subspesialis Neurologi'], f: [2, 0, 0, 0], usia: 40, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Apoteker Ahli Pertama', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Apoteker'], f: [26, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Perawat Ahli Pertama', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Ners'], f: [37, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Fisikawan Medis Ahli Pertama', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Fisikawan Medik'], f: [1, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Psikolog Klinis Ahli Pertama', jen: 'Profesi', kel: 'Kesehatan', prodi: ['Profesi Psikologi (Minat Psikologi Klinis)'], f: [15, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Asisten Apoteker Terampil', jen: 'D3', kel: 'Kesehatan', prodi: ['D-III Farmasi'], f: [22, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Perawat Terampil', jen: 'D3', kel: 'Kesehatan', prodi: ['D-III Keperawatan'], f: [40, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Pranata Laboratorium Kesehatan Terampil', jen: 'D3', kel: 'Kesehatan', prodi: ['D-III Analis Kesehatan', 'D-III Teknologi Laboratorium Medis', 'D-III Analis Farmasi'], f: [15, 0, 0, 0], usia: 35, src: 'kej' },
  { ins: 'Kejaksaan RI', jab: 'Terapis Gigi dan Mulut Terampil', jen: 'D3', kel: 'Kesehatan', prodi: ['D-III Keperawatan Gigi', 'D-III Kesehatan Gigi dan Mulut'], f: [7, 0, 0, 0], usia: 35, src: 'kej' },
  /* ---- Mahkamah Agung, total 4.430 ---- */
  { ins: 'Mahkamah Agung', jab: 'Analis Perkara Peradilan / Calon Hakim Peradilan Umum', jen: 'S1', kel: 'Hukum', prodi: HUKUM, f: [842, null, 0, 8], usia: 35, ipk: 3.00, toefl: 'ITP/PBT 475 / iBT 50 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi CHU. SKB: CAT, potensi akademik, psikotes, wawancara.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Analis Perkara Peradilan / Calon Hakim Peradilan Agama', jen: 'S1', kel: 'Hukum', prodi: HUKUM.concat(HUKUM_ISLAM), f: [588, null, 0, 12], usia: 35, ipk: 3.00, toefl: 'ITP/PBT 475 / iBT 50 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi CHG. Wawancara termasuk membaca kitab kuning.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Analis Perkara Peradilan / Calon Hakim PTUN', jen: 'S1', kel: 'Hukum', prodi: HUKUM, f: [150, null, 0, 0], usia: 35, ipk: 3.00, toefl: 'ITP/PBT 475 / iBT 50 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi CHT.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Konselor SDM', jen: 'S1', kel: 'SDM dan psikologi', prodi: ['S-1 Psikologi', 'S-1 Manajemen SDM'], f: [45, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi KSD.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penata Keprotokolan', jen: 'S1', kel: 'Sosial dan administrasi', prodi: ['S-1 Ilmu Komunikasi', 'S-1 Hubungan Internasional', 'S-1 Ilmu Pemerintahan', 'S-1 Ilmu Administrasi Negara', 'S-1 Ilmu Administrasi Publik'], f: [120, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi PKPT.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penata Kelola Sistem dan Teknologi Informasi', jen: 'S1', kel: 'Teknologi informasi', prodi: ['S-1 Teknologi Informasi', 'S-1 Teknik Informatika', 'S-1 Sistem Informasi', 'S-1 Ilmu Komputer', 'S-1 Komputer', 'S-1 Informatika'], f: [632, null, 84, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi PSTI. SKB: CAT 50%, potensi akademik muatan MA 40%, wawancara 10%.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penelaah Teknis Kebijakan (Hukum)', jen: 'S1', kel: 'Hukum', prodi: HUKUM.concat(HUKUM_ISLAM), f: [510, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0, dibawa setelah lulus SKD', desk: 'Kode formasi PTK.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penelaah Teknis Kebijakan (Akuntansi)', jen: 'S1', kel: 'Ekonomi', prodi: ['S-1 Akuntansi'], f: [70, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi PTKA.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penelaah Teknis Kebijakan (Teknik Sipil)', jen: 'S1', kel: 'Teknik', prodi: ['S-1 Teknik Sipil'], f: [20, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi PTKS.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penelaah Teknis Kebijakan (Ekonomi)', jen: 'S1', kel: 'Ekonomi', prodi: ['S-1 Ekonomi', 'S-1 Akuntansi', 'S-1 Manajemen'], f: [100, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi PTKB.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Penelaah Teknis Kebijakan (Arsitektur)', jen: 'S1', kel: 'Teknik', prodi: ['S-1 Arsitektur'], f: [5, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi PTKR.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Pengelola Pengadaan Barang/Jasa Ahli Pertama', jen: 'S1', kel: 'Ekonomi', prodi: ['S-1 Ekonomi', 'S-1 Akuntansi', 'S-1 Hukum'], f: [80, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi PBJ.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Pranata Hubungan Masyarakat Ahli Pertama', jen: 'S1', kel: 'Sosial dan administrasi', prodi: ['S-1 Desain Grafis'], f: [3, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi PHM.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Asesor SDM Aparatur Ahli Pertama', jen: 'S1', kel: 'SDM dan psikologi', prodi: ['S-1 Psikologi'], f: [5, null, 0, 0], usia: 35, ipk: 2.75, toefl: 'ITP/PBT 450 / iBT 45 / IELTS 5.0', desk: 'Kode formasi ASDM.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Perawat Terampil', jen: 'D3', kel: 'Kesehatan', prodi: ['D-III Keperawatan'], f: [5, null, 0, 0], usia: 35, ipk: 2.75, desk: 'Kode formasi PWT. Wajib STR.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Pengelola Penanganan Perkara', jen: 'D3', kel: 'Sosial dan administrasi', prodi: ['D-III Hukum', 'D-III Administrasi Negara', 'D-III Administrasi Publik', 'D-III Manajemen', 'D-III Komputer', 'D-III Kearsipan', 'D-III Manajemen Informasi dan Dokumen'], f: [100, null, 0, 0], usia: 35, ipk: 2.75, desk: 'Kode formasi PNP.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Pengolah Data dan Informasi', jen: 'D3', kel: 'Teknologi informasi', prodi: ['D-III Hukum', 'D-III Administrasi Negara', 'D-III Administrasi Publik', 'D-III Manajemen', 'D-III Komputer', 'D-III Kearsipan', 'D-III Manajemen Informasi dan Dokumen'], f: [140, null, 5, 0], usia: 35, ipk: 2.75, desk: 'Kode formasi PDDI.', src: 'ma' },
  { ins: 'Mahkamah Agung', jab: 'Pengadministrasi Perkantoran / Petugas Pengamanan Persidangan', jen: 'SLTA', kel: 'Sosial dan administrasi', prodi: ['SLTA sederajat (rata-rata nilai minimal 7,0)'], f: [906, null, 0, 0], usia: 25, desk: 'Kode formasi PTP. Tinggi minimal 165 cm (pria) dan 158 cm (wanita), belum menikah, SKB kesamaptaan.', src: 'ma' }
];

/* Contoh jabatan 2024 untuk gambaran, sebelum formasi 2026 instansi lain dicatat */
var CONTOH_2024 = [
  { jab: 'Pranata Komputer Ahli Pertama', ins: 'BKN, Kominfo, LAN, Kemensos, Wantannas, Setkab, banyak pemda', url: 'https://bkn.go.id/unggahan/2024/08/00.-Pengumuman-Seleksi-CPNS-BKN-TA-2024.pdf' },
  { jab: 'Manggala Informatika Ahli Pertama', ins: 'Kominfo (kini Komdigi)', url: 'https://casn.kominfo.go.id/berkas/44f895f3-560f-4100-a695-11cec985bd64' },
  { jab: 'Widyaiswara Ahli Pertama (S-2 Sistem Informasi diterima)', ins: 'Kemenkumham', url: 'https://www.kitalulus.com/blog/info-cpns/cpns-2024-kemenkumham/' },
  { jab: 'Perekayasa Ahli Pertama (S-2 Sistem Informasi diterima)', ins: 'Kabupaten Sumenep', url: 'https://bkpsdm.sumenepkab.go.id/pdf/Pengumuman%20Pengadaan%20CPNS%202024%20Kab%20Sumenep.pdf' }
];

/* Checklist berkas pendaftaran (gabungan dua pengumuman 2026) */
var BERKAS = [
  ['ktp', 'KTP elektronik dan Kartu Keluarga untuk membuat akun SSCASN'],
  ['ijazah', 'Ijazah asli sesuai jenjang yang diminta jabatan (ijazah lebih tinggi tidak bisa menggantikan)'],
  ['transkrip', 'Transkrip nilai asli, dipindai berwarna'],
  ['akreditasi', 'Bukti akreditasi kampus dan prodi saat lulus (tangkapan layar PDDIKTI atau BAN-PT)'],
  ['pernyataan', 'Surat lamaran dan pernyataan dari SSCASN, ditandatangani tinta hitam dan bermeterai Rp10.000'],
  ['toefl', 'Sertifikat TOEFL PBT/ITP, iBT, IELTS, atau TOEIC dari lembaga resmi, terbit paling lama 2 tahun sebelum daftar'],
  ['sehat', 'Surat keterangan sehat dari dokter pemerintah (untuk Kejaksaan mencantumkan tinggi, berat, dan BMI)'],
  ['foto', 'Pas foto dan swafoto sesuai ketentuan SSCASN'],
  ['khusus', 'Dokumen khusus sesuai formasi: STR, bukti cum laude, keterangan disabilitas, atau keterangan Papua']
];
