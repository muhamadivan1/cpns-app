/* Snapshot halaman Daftar Formasi SSCASN (https://sscasn.bkn.go.id/daftar-formasi/),
   Seleksi CASN Nasional 2026, diambil ulang 1 Desember 2026 lewat filter Nama Pendidikan.
   Total seluruh formasi saat diambil: 21.429 baris lokasi (instansi masih bertambah selama pendaftaran).
   Hanya CPNS. Kolom total per jenis formasi: [umum, lulusan terbaik, disabilitas, putra/putri Papua]. */

var SSCASN_META = { tanggal: '2026-12-01', url: 'https://sscasn.bkn.go.id/daftar-formasi/', totalBaris: 21429 };

/* Formasi yang menerima S-1 Sistem Informasi: 1.243 baris lokasi, 4.403 kebutuhan */
var SSCASN_S1SI = [
  ["PENELAAH TEKNIS KEBIJAKAN", "Badan Gizi Nasional", 457, [1185, 0, 8, 6]],
  ["PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI", "Mahkamah Agung RI", 2, [632, 0, 84, 0]],
  ["Analis Keimigrasian Ahli Pertama", "Kementerian Imigrasi dan Pemasyarakatan", 7, [434, 15, 0, 4]],
  ["Pranata Komputer Ahli Pertama", "Badan Pusat Statistik", 71, [243, 0, 34, 6]],
  ["Sandiman Ahli Pertama", "Kejaksaan Republik Indonesia", 3, [226, 26, 0, 8]],
  ["Analis Sumber Daya Manusia Aparatur Ahli Pertama", "Kementerian Kehutanan", 166, [194, 0, 9, 22]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Hukum", 5, [186, 5, 6, 3]],
  ["Arsiparis Ahli Pertama", "Kementerian Kehutanan", 86, [97, 0, 2, 3]],
  ["PENELAAH TEKNIS KEBIJAKAN", "Kementerian Keuangan", 10, [91, 5, 11, 0]],
  ["Perencana Ahli Pertama", "Kementerian Kehutanan", 73, [90, 0, 3, 2]],
  ["Penata Kelola Informatika SPBE Ahli Pertama", "Kementerian Hukum", 5, [70, 2, 3, 1]],
  ["Pranata Komputer Ahli Pertama", "Kepolisian Negara", 60, [61, 1, 0, 0]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Pertanian", 29, [49, 0, 0, 0]],
  ["PENELAAH TEKNIS KEBIJAKAN", "Kementerian Pendidikan Dasar dan Menengah", 13, [42, 0, 3, 0]],
  ["Pranata Hubungan Masyarakat Ahli Pertama", "Kementerian Kehutanan", 30, [40, 0, 0, 1]],
  ["Pranata Informasi Diplomatik Ahli Pertama", "Kementerian Luar Negeri", 1, [40, 0, 0, 0]],
  ["Analis Pasar Hasil Perikanan Ahli Pertama", "Kementerian Kelautan dan Perikanan", 5, [39, 0, 0, 0]],
  ["Pemeriksa Ahli Pertama", "Badan Pemeriksa Keuangan", 2, [31, 0, 0, 0]],
  ["Analis Kebijakan Ahli Pertama", "Kementerian Kehutanan", 21, [30, 0, 0, 0]],
  ["Auditor Ahli Pertama", "Kementerian Pendidikan Dasar dan Menengah", 3, [29, 0, 0, 0]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Koperasi", 18, [28, 1, 1, 0]],
  ["Pranata Komputer Ahli Pertama", "Badan Gizi Nasional", 3, [26, 0, 0, 0]],
  ["PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI", "Kementerian Pertanian", 26, [26, 2, 1, 0]],
  ["PENELAAH TEKNIS KEBIJAKAN", "Kementerian Pertanian", 18, [26, 0, 4, 0]],
  ["PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI", "Kementerian Kependudukan dan Pembangunan Keluarga/BKKBN", 24, [22, 0, 2, 0]],
  ["Auditor Ahli Pertama", "Kementerian Kehutanan", 4, [19, 0, 0, 0]],
  ["PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI", "Kementerian Pendidikan Dasar dan Menengah", 16, [18, 0, 2, 0]],
  ["PENELAAH TEKNIS INTELIJEN", "Badan Intelijen Negara", 13, [17, 0, 0, 0]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Kelautan dan Perikanan", 12, [14, 0, 1, 0]],
  ["Pranata Hubungan Masyarakat Ahli Pertama", "Kementerian Kelautan dan Perikanan", 2, [13, 0, 0, 0]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Kehutanan", 14, [11, 0, 4, 0]],
  ["Pranata Komputer Ahli Pertama", "Badan Pemeriksa Keuangan", 2, [9, 0, 0, 0]],
  ["Pengembang Teknologi Pembelajaran Ahli Pertama", "Kementerian Pendidikan Dasar dan Menengah", 3, [9, 0, 0, 0]],
  ["Analis Kebijakan Ahli Pertama", "Badan Gizi Nasional", 4, [6, 2, 0, 0]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Hak Asasi Manusia", 1, [6, 0, 0, 0]],
  ["Analis Sumber Daya Manusia Aparatur Ahli Pertama", "Kementerian Kelautan dan Perikanan", 6, [6, 0, 0, 0]],
  ["PENATA KELOLA KELAUTAN DAN PERIKANAN", "Kementerian Kelautan dan Perikanan", 2, [6, 0, 0, 0]],
  ["Pranata Hubungan Masyarakat Ahli Pertama", "Kementerian Pertanian", 4, [5, 0, 0, 0]],
  ["Arsiparis Ahli Pertama", "Kementerian Kelautan dan Perikanan", 2, [4, 0, 1, 0]],
  ["PENGEMBANG BUKU ELEKTRONIK", "Kementerian Pendidikan Dasar dan Menengah", 2, [4, 0, 1, 0]],
  ["Analis Sumber Daya Manusia Aparatur Ahli Pertama", "Badan Gizi Nasional", 1, [3, 0, 0, 0]],
  ["Manggala Informatika Ahli Pertama", "Badan Gizi Nasional", 1, [3, 0, 0, 0]],
  ["Perencana Ahli Pertama", "Kementerian Pertanian", 3, [3, 0, 0, 0]],
  ["Auditor Ahli Pertama", "Kementerian Kependudukan dan Pembangunan Keluarga/BKKBN", 2, [2, 1, 0, 0]],
  ["Pranata Hubungan Masyarakat Ahli Pertama", "Kementerian Koperasi", 1, [2, 0, 0, 0]],
  ["Penata Kelola Intelijen Ahli Pertama", "Badan Intelijen Negara", 1, [1, 0, 0, 0]],
  ["Pranata Komputer Ahli Pertama", "Kementerian Kependudukan dan Pembangunan Keluarga/BKKBN", 1, [1, 0, 0, 0]],
  ["Arsiparis Ahli Pertama", "Kementerian Pendidikan Dasar dan Menengah", 1, [1, 0, 0, 0]],
  ["Analis Sumber Daya Manusia Aparatur Ahli Pertama", "Kementerian Pendidikan Dasar dan Menengah", 1, [1, 0, 0, 0]],
  ["Perencana Ahli Pertama", "Kementerian Pendidikan Dasar dan Menengah", 1, [1, 0, 0, 0]],
  ["Statistisi Ahli Pertama", "Kementerian Pertanian", 1, [1, 0, 0, 0]],
  ["Penata Perizinan Ahli Pertama", "Kementerian Pertanian", 1, [1, 0, 0, 0]],
  ["Analis Sumber Daya Manusia Aparatur Ahli Pertama", "Kementerian Pertanian", 1, [1, 0, 0, 0]],
  ["Pengembang Teknologi Pembelajaran Ahli Pertama", "Kementerian Pertanian", 1, [1, 0, 0, 0]],
  ["Arsiparis Ahli Pertama", "Kementerian Pertanian", 1, [1, 0, 0, 0]]
];

/* Formasi yang menerima S-2 Sistem Informasi (detail dibuka langsung di SSCASN) */
var SSCASN_S2SI = [
  { jab: 'Widyaiswara Ahli Pertama', ins: 'Kementerian Hukum', lok: 'Kementerian Hukum, Unit Utama', f: [31, 1, 0, 0], usia: '18 sampai 35 tahun', gaji: 'Rp7.498.750 sampai Rp9.363.950',
    prodi: 'S-2 Ilmu Informatika, Ilmu Manajemen, Teknologi Informasi, Psikologi, Ilmu Komputer, Ilmu Politik, Hukum, Sistem Informasi, Sistem Informasi Manajemen, Teknik Komputer, Kebijakan Publik',
    berkas: 'Transkrip asli dan bukti akreditasi dalam satu PDF berwarna, serta surat lamaran dan pernyataan dari SSCASN bermeterai Rp10.000' }
];

/* Lokasi penempatan di Jawa Barat dan Jakarta untuk formasi S-1 Sistem Informasi (indeks ke SSCASN_S1SI, lokasi, kebutuhan umum) */
var SSCASN_DEKAT = [
  [0, "KPPG Jawa Barat (Bandung 1-2, Bandung Barat, Cimahi, Sumedang, Garut 1-2, Cianjur 1-2, Tasikmalaya, Sukabumi, Bogor, Bekasi, Depok, Cirebon, dll)", 80],
  [0, "KPPG DK Jakarta (Kelas I dan empat wilayah)", 14],
  [21, "Pusat Data dan Sistem Informasi BGN", 18],
  [41, "Pusat Data dan Sistem Informasi BGN", 3],
  [40, "Pusdatin BGN, Subbagian Tata Usaha", 3],
  [3, "BPS Pusat (Jakarta)", 20],
  [3, "BPS Provinsi Jawa Barat", 13],
  [3, "BPS Provinsi DKI Jakarta", 2],
  [4, "Kejaksaan Agung Jakarta", 226],
  [6, "Kementerian Hukum Unit Utama (Jakarta)", 106],
  [10, "Kementerian Hukum Unit Utama (Jakarta)", 38],
  [30, "Pusat Data dan Informasi Kemenhut", 2],
  [28, "Pusdatin KKP", 4],
  [26, "Pusat Data dan Teknologi Kemendikdasmen", 4],
  [12, "Pusdatin dan unit pusat Kementan, BPLIP Bandung", 13],
  [11, "Polres Metro Depok", 1]
];
