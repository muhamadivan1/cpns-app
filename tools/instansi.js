/* Data instansi CPNS 2026 yang dirangkum manual.
   - kuota: dari pengumuman resmi instansi (null = pakai jumlah dari SSCASN)
   - bkn: jumlah pelamar dan yang sudah submit menurut update BKN (Instagram @bkngoidofficial, 1 Des 2026 pukul 09.49 WIB)
   - skb: bentuk SKB menurut pengumuman instansi, dirangkum dari drillo.id, beritasatu.com, temankarir.com (30 Nov - 2 Des 2026)
     jenis: 'cat' = hanya CAT BKN, 'noncat' = ada tes tambahan non-CAT, 'campuran' = tergantung jabatan, 'belum' = belum dirinci
     tes: daftar tes tambahan. aturan: pengecualian per jabatan (regex nama jabatan) yang menimpa jenis dan tes.
   Semua angka bisa berubah. Cek ulang di SSCASN dan pengumuman resmi. */
const T = { psikotes: 'Psikotes', wawancara: 'Wawancara', kesamaptaan: 'Kesamaptaan/jasmani', praktik: 'Praktik kerja', kesehatan: 'Tes kesehatan', bahasa: 'Bahasa asing', portofolio: 'Portofolio', esai: 'Esai', potensi: 'Tes potensi tertulis', sertifikat: 'Nilai sertifikat' };

const INSTANSI = [
  { nama: 'Badan Gizi Nasional', singkat: 'BGN', kuota: 1618, bkn: [10779, 1515], skb: { jenis: 'cat', tes: [], bobot: 'CAT BKN 100% (90 menit, 80 atau 100 soal)', catatan: 'Jadwal BKN tetap mencantumkan SKB non-CAT 3-12 Apr 2027 tanpa rincian jabatan.' }, pengumuman: '001/PANSELNAS.BGN/XI/2026' },
  { nama: 'Badan Intelijen Negara', singkat: 'BIN', kuota: 300, bkn: [329, 4], skb: { jenis: 'belum', tes: [], bobot: 'Belum dirinci di sumber yang dibaca', catatan: 'Biasanya ada pemeriksaan kesehatan dan psikologi. Cek pengumuman BIN.' } },
  { nama: 'Badan Pemeriksa Keuangan', singkat: 'BPK', kuota: 952, bkn: [21658, 4308], skb: { jenis: 'noncat', tes: ['psikotes', 'kesehatan', 'wawancara'], bobot: 'CAT 50%, psikologi lanjutan 25%, psikiatri 15%, wawancara 10%', catatan: 'Psikologi lanjutan dan psikiatri bersifat gugur (ambang 51).' } },
  { nama: 'Badan Pengawasan Keuangan dan Pembangunan', singkat: 'BPKP', kuota: 2007, bkn: [20251, 5623], skb: { jenis: 'noncat', tes: ['psikotes', 'wawancara'], bobot: 'CAT 50%, psikotes 40% (minimal 61), wawancara 10%', catatan: 'Psikotes bersifat gugur.' } },
  { nama: 'Badan Pusat Statistik', singkat: 'BPS', kuota: 7285, bkn: [4991, 695], skb: { jenis: 'cat', tes: [], bobot: 'CAT BKN 100%' }, pengumuman: 'B-2/02000/KP.100/2026' },
  { nama: 'Badan Siber dan Sandi Negara', singkat: 'BSSN', kuota: 200, bkn: [14923, 1686], skb: { jenis: 'noncat', tes: ['potensi', 'kesehatan'], bobot: 'CAT 50%, seleksi potensi 50%', catatan: 'Seleksi kesehatan dan penelitian personal bersifat gugur.' } },
  { nama: 'Kejaksaan Republik Indonesia', singkat: 'Kejaksaan', kuota: 1660, bkn: [1761, 61], skb: { jenis: 'noncat', tes: ['praktik', 'wawancara', 'kesehatan', 'kesamaptaan', 'psikotes'], bobot: 'CAT 50%, praktik kerja 40%, wawancara 10%', catatan: 'Tes kesehatan jasmani, kesehatan jiwa, dan psikotes bersifat gugur. TOEFL wajib saat mendaftar, pria minimal 160 cm.' }, pengumuman: 'PENG-1/C/Cp.2/11/2026' },
  { nama: 'Kementerian Agama', singkat: 'Kemenag', kuota: 5840, bkn: [2101, 291], skb: { jenis: 'noncat', tes: ['praktik', 'wawancara'], bobot: 'CAT BKN 50%, praktik dan sikap kerja berwawasan moderasi beragama 40%, wawancara moderasi beragama 10%' }, pengumuman: '1/SJ/KP.00.1/Peng/11/2026' },
  { nama: 'Kementerian Hak Asasi Manusia', singkat: 'KemenHAM', kuota: 1000, bkn: [32669, 9430], skb: { jenis: 'noncat', tes: ['praktik', 'wawancara'], bobot: 'CAT substansi jabatan 50%, praktik 40%, wawancara 10%' } },
  { nama: 'Kementerian Hukum', singkat: 'Kemenkum', kuota: 1297, bkn: [46526, 14292], skb: { jenis: 'cat', tes: [], bobot: 'CAT BKN 100% (100 soal, 90 menit)' }, pengumuman: 'SEK.2-KP.02.01-326' },
  { nama: 'Kementerian Imigrasi dan Pemasyarakatan', singkat: 'Kemenimipas', kuota: 10629, bkn: [11804, 1231], skb: { jenis: 'belum', tes: [], bobot: 'Belum dirinci', catatan: 'Pengumuman bentuk SKB belum terbit saat data dirangkum. Formasi penjaga tahanan biasanya ada kesamaptaan.' } },
  { nama: 'Kementerian Kehutanan', singkat: 'Kemenhut', kuota: 70000, bkn: [54657, 13281], skb: { jenis: 'cat', tes: [], bobot: 'CAT BKN 100% (beberapa jabatan CAT 90% + sertifikat 10%)', aturan: [
    { re: 'polisi kehutanan|manggala agni', jenis: 'noncat', tes: ['kesamaptaan', 'kesehatan'], bobot: 'CAT BKN + kesamaptaan 30-40%. Tes kesehatan 2 tahap bersifat gugur.' },
    { re: 'pengendali ekosistem hutan|penyuluh kehutanan|pelatih satwa|perawat satwa', jenis: 'cat', tes: ['sertifikat'], bobot: 'CAT BKN 90% + nilai sertifikat 10%' }
  ] } },
  { nama: 'Kementerian Kelautan dan Perikanan', singkat: 'KKP', kuota: 2132, bkn: [9284, 2426], skb: { jenis: 'noncat', tes: ['psikotes', 'kesamaptaan'], bobot: 'CAT 50%, SKB tambahan 50% (tes potensi dan kepribadian, IQ, SJT, atau fisik sesuai kelompok jabatan)' } },
  { nama: 'Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional', singkat: 'Kemendukbangga/BKKBN', kuota: 1049, bkn: [1579, 139], skb: { jenis: 'belum', tes: [], bobot: 'Belum dirinci' } },
  { nama: 'Kementerian Kesehatan', singkat: 'Kemenkes', kuota: 12612, bkn: [2295, 194], skb: { jenis: 'cat', tes: [], bobot: 'Tenaga kesehatan: CAT BKN 100%', aturan: [
    { re: '^dokter|dokter gigi|dokter pendidik', jenis: 'noncat', tes: ['portofolio', 'wawancara'], bobot: 'CAT BKN 65%, portofolio 25%, wawancara 10% (tidak menggugurkan)' }
  ] }, pengumuman: 'KP.01.02/A/19423/2026' },
  { nama: 'Kementerian Keuangan', singkat: 'Kemenkeu', kuota: 1915, bkn: [4538, 944], skb: { jenis: 'noncat', tes: ['psikotes', 'kesehatan', 'kesamaptaan'], bobot: 'CAT BKN 50%, psikotes 30%, kesehatan dan kebugaran 20%', catatan: 'Psikotes dan tes kesehatan/kebugaran bersifat gugur.' } },
  { nama: 'Kementerian Koperasi', singkat: 'Kemenkop', kuota: 986, bkn: [21476, 6152], skb: { jenis: 'cat', tes: [], bobot: 'CAT BKN 100%', catatan: 'Tambahan 10% bagi peserta seleksi SDM KDKMP/KNMP dengan TPK minimal 120.' }, pengumuman: '12/Pum/SM.KOP/2026' },
  { nama: 'Kementerian Luar Negeri', singkat: 'Kemenlu', kuota: 285, bkn: [110, 0], skb: { jenis: 'noncat', tes: ['esai', 'wawancara', 'kesehatan'], bobot: 'CAT substansi 50%, esai 40%, wawancara 10%', catatan: 'Pemeriksaan kesehatan fisik dan psikis bersifat gugur. TOEFL dan DRH saat mendaftar.', aturan: [
    { re: 'diplomat|kanselerai|informasi diplomatik', jenis: 'noncat', tes: ['bahasa', 'esai', 'wawancara', 'kesehatan'], bobot: 'CAT substansi 50%, bahasa asing 40%, esai dan wawancara 10%' }
  ] } },
  { nama: 'Kementerian Pendidikan Dasar dan Menengah', singkat: 'Kemendikdasmen', kuota: 3187, bkn: [475, 4], skb: { jenis: 'belum', tes: [], bobot: 'Belum dirinci untuk jabatan non-guru', aturan: [
    { re: '^guru', jenis: 'noncat', tes: ['praktik', 'bahasa'], bobot: 'CAT BKN 50%, praktik mengajar 35%, bahasa Inggris 15%' }
  ] }, pengumuman: '26289/B/MDM.A/KP.01.01/2026' },
  { nama: 'Kementerian Pertanian', singkat: 'Kementan', kuota: 2364, bkn: [9045, 1704], skb: { jenis: 'belum', tes: [], bobot: 'SKB 60%, komponen belum dirinci' }, pengumuman: 'B-3728/KP.110/A2/11/2026' },
  { nama: 'Kepolisian Negara', singkat: 'Polri', kuota: 750, bkn: [6027, 495], skb: { jenis: 'noncat', tes: ['psikotes', 'kesehatan'], bobot: 'CAT BKN 70%, psikologi Polri 30%', catatan: 'Rikkes dan penelusuran mental kepribadian (minimal 60) bersifat gugur.' }, pengumuman: 'Peng/33/XI/KEP./2026' },
  { nama: 'Mahkamah Agung RI', singkat: 'MA', kuota: 4430, bkn: [19783, 914], skb: { jenis: 'noncat', tes: ['potensi', 'wawancara'], bobot: 'CAT 50%, potensi akademik muatan MA dan peradilan 40%, wawancara 10%', catatan: 'Surat sehat dengan BMI saat mendaftar, TOEFL ITP 450 dibawa setelah lulus SKD.', aturan: [
    { re: 'analis perkara peradilan', jenis: 'noncat', tes: ['potensi', 'psikotes', 'wawancara'], bobot: 'CAT 50%, potensi akademik tertulis 25%, psikotes 15%, wawancara 10%' },
    { re: 'pengadministrasi perkantoran|pengamanan persidangan', jenis: 'noncat', tes: ['kesamaptaan', 'psikotes', 'wawancara'], bobot: 'CAT 50%, kesamaptaan 30% (gugur), psikotes 10%, wawancara 10%' }
  ] }, pengumuman: '34/SEK/PENG.KP1.1.2/XI/2026' },
  { nama: 'Kementerian Sosial', singkat: 'Kemensos', kuota: null, bkn: null, skb: { jenis: 'belum', tes: [], bobot: 'Belum dirinci', catatan: 'Formasi Sekolah Rakyat (guru dan tenaga kependidikan).' } }
];

module.exports = { INSTANSI, TES: T, BKN_TANGGAL: '2026-12-01T09:49:00+07:00', BKN_SUMBER: 'Instagram @bkngoidofficial, Update Jumlah Pelamar CPNS 2026-2027' };
