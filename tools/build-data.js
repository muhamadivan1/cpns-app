/* Membangun berkas data untuk web dan HP dari snapshot SSCASN.
   Pakai: node tools/build-data.js <snapshot.json>
   Snapshot dibuat dari halaman resmi https://sscasn.bkn.go.id/daftar-formasi/ (lihat README bagian "Memperbarui data"). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const WILAYAH = require('./wilayah');
const { INSTANSI, TES, BKN_TANGGAL, BKN_SUMBER } = require('./instansi');

const src = process.argv[2];
if (!src) { console.error('Pakai: node tools/build-data.js <snapshot.json>'); process.exit(1); }
const S = JSON.parse(fs.readFileSync(src, 'utf8'));
const d = S.d;

/* ---------- provinsi dari teks lokasi ---------- */
const norm = s => ' ' + String(s).toUpperCase().replace(/\bKAB(UPATEN)?\b\.?/g, ' ').replace(/[^A-Z0-9]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const PROV = Object.keys(WILAYAH);
const ALIAS = [];
PROV.forEach((p, i) => WILAYAH[p].forEach(a => ALIAS.push([norm(a), i])));
ALIAS.sort((a, b) => b[0].length - a[0].length);
const PUSAT = PROV.length; // indeks "Pusat / tidak terdeteksi"
const LINTAS = PROV.length + 1; // indeks "Lintas provinsi (regional)"
const ISLAND = /^(SUMATERA|KALIMANTAN|SULAWESI|JAWA|PAPUA|MALUKU|BALI|NUSA TENGGARA)$/;
function provOf(lok, insName) {
  const n = norm(lok);
  const rg = n.match(/ (WILAYAH|REGIONAL) ([A-Z ]+?)(?= SEKSI | SUBBAGIAN | BIDANG | WILAYAH | $)/);
  if (rg) { const ph = rg[2].trim(); if (/ DAN /.test(' ' + ph + ' ') || ISLAND.test(ph) || / (SUMATERA|KALIMANTAN|SULAWESI|JAWA|MALUKU|PAPUA|BALI) (SUMATERA|KALIMANTAN|SULAWESI|JAWA|MALUKU|PAPUA|BALI|NUSA)/.test(' ' + ph)) return LINTAS; }
  /* utamakan segmen paling akhir (unit kerja paling spesifik) */
  const segs = String(lok).split('|').map(norm).reverse();
  for (const s of segs) for (const [a, i] of ALIAS) if (s.includes(a)) return i;
  for (const [a, i] of ALIAS) if (n.includes(a)) return i;
  return PUSAT;
}

/* ---------- profil SKB per baris ---------- */
const insMeta = {};
INSTANSI.forEach(x => { insMeta[x.nama.toLowerCase()] = x; });
const SKB = [], skbKey = new Map();
function skbIdx(insName, jab) {
  const m = insMeta[insName.toLowerCase()];
  let p = m ? { jenis: m.skb.jenis, tes: m.skb.tes, bobot: m.skb.bobot } : { jenis: 'belum', tes: [], bobot: 'Belum dirinci' };
  if (m && m.skb.aturan) for (const r of m.skb.aturan) if (new RegExp(r.re, 'i').test(jab)) { p = { jenis: r.jenis, tes: r.tes, bobot: r.bobot }; break; }
  const k = JSON.stringify(p);
  if (!skbKey.has(k)) { skbKey.set(k, SKB.length); SKB.push(p); }
  return skbKey.get(k);
}

/* ---------- penanda syarat khusus ---------- */
const FLAG = [
  [1, 'Sertifikat bahasa asing saat daftar', /toefl|ielts|toeic|bahasa asing|bahasa spanyol|bahasa prancis|pte academic/i],
  [2, 'Surat sehat / BMI', /keterangan dokter|keterangan sehat|body mass|bmi|indeks massa/i],
  [4, 'Tidak buta warna', /buta warna/i],
  [8, 'Belum menikah', /belum (pernah )?menikah|tidak pernah menikah/i],
  [16, 'SKCK', /skck|catatan kepolisian/i],
  [32, 'Sertifikat keahlian', /sertifikat (keterampilan|keahlian|kompetensi|bst|ankapin|atkapin|bela diri|sumber daya manusia)|basic safety/i],
  [64, 'Persetujuan yayasan/instansi', /persetujuan secara tertulis/i]
];
const syaratFlag = d.syarat.map(t => FLAG.reduce((a, f) => a | (f[2].test(t) ? f[0] : 0), 0));

/* ---------- baris ---------- */
const lokProv = d.lok.map(() => -1);
const rows = S.rows.map(r => {
  const [ev, ins, jab, jf, grp, pend, lok, jml, umin, umax, gmin, gmax, str, dis, desc, sy] = r;
  if (lokProv[lok] < 0) lokProv[lok] = provOf(d.lok[lok], d.ins[ins]);
  const flags = sy.reduce((a, i) => a | (d.syarat[i][0] === '~' ? 0 : syaratFlag[i]), 0);
  return [ev, ins, jab, jf, grp, pend, lok, jml, umin, umax, gmin || 0, gmax || 0, str, dis, desc, sy, skbIdx(d.ins[ins], d.jab[jab]), flags];
});

/* ---------- ringkasan instansi ---------- */
const insOut = d.ins.map((nama, i) => {
  const m = insMeta[nama.toLowerCase()] || {};
  let kebutuhan = 0, baris = 0;
  rows.forEach(r => { if (r[1] === i) { kebutuhan += r[7]; baris++; } });
  return { nama, singkat: m.singkat || nama, kuota: m.kuota || kebutuhan, kebutuhan, baris, bkn: m.bkn || null, skb: m.skb ? { jenis: m.skb.jenis, tes: m.skb.tes, bobot: m.skb.bobot, catatan: m.skb.catatan || '', beda: !!m.skb.aturan } : { jenis: 'belum', tes: [], bobot: 'Belum dirinci', catatan: '' }, pengumuman: m.pengumuman || '' };
});

const FD = {
  meta: { diambil: S.meta.diambil, sumber: S.meta.sumber, bknTanggal: BKN_TANGGAL, bknSumber: BKN_SUMBER, baris: rows.length, kebutuhan: rows.reduce((a, r) => a + r[7], 0) },
  event: d.event, ins: insOut, jab: d.jab, jf: d.jf, grp: d.grp, pend: d.pend, lok: d.lok, lokProv, prov: PROV.concat(['Pusat / tidak terdeteksi', 'Lintas provinsi (regional)']),
  desc: d.desc, syarat: d.syarat, skb: SKB, tes: TES, flags: FLAG.map(f => [f[0], f[1]]), rows
};
const json = JSON.stringify(FD);

/* ---------- data lama (soal, materi, jadwal) ---------- */
const OLD = path.join(ROOT, 'web', 'js');
const ctx = {}; vm.createContext(ctx);
['data-soal.js', 'data-soal-tambahan.js', 'data-materi.js', 'data-formasi.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(OLD, f), 'utf8'), ctx, { filename: f }));
const pick = k => vm.runInContext('typeof ' + k + ' === "undefined" ? undefined : ' + k, ctx);
const AMBANG = pick('AMBANG');
const learn = { BANK: pick('BANK'), MATERI: pick('MATERI'), JADWAL: pick('JADWAL'), BERKAS: pick('BERKAS'), AMBANG: Object.fromEntries(Object.entries(AMBANG).map(([k, v]) => [k, { nama: v.nama, aturan: v.aturan }])) };

/* ---------- tulis ---------- */
fs.writeFileSync(path.join(OLD, 'data-fd.js'), '/* Data formasi SSCASN 2026, dibuat oleh tools/build-data.js. Jangan diedit manual. */\nvar FD = ' + json + ';\n');
const MD = path.join(ROOT, 'mobile', 'src', 'data');
fs.mkdirSync(MD, { recursive: true });
fs.writeFileSync(path.join(MD, 'fd.json'), json);
fs.writeFileSync(path.join(MD, 'learn.json'), JSON.stringify(learn));

const unk = rows.filter(r => lokProv[r[6]] === PUSAT).length;
console.log('baris', rows.length, 'kebutuhan', FD.meta.kebutuhan, 'ukuran', (json.length / 1e6).toFixed(2) + ' MB', 'profil SKB', SKB.length, 'tanpa provinsi', unk, 'bank soal', learn.BANK && learn.BANK.length);
