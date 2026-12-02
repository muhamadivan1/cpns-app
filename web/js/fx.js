/* Fitur formasi: Cari Formasi (filter lengkap), Instansi, Persaingan, dan Hitung Gaji.
   Bergantung pada FD (data-fd.js). Menyimpan pilihan di localStorage kunci 'skd-fx'. */
(function () {
'use strict';
var KEY = 'skd-fx';
var ROW = { EV: 0, INS: 1, JAB: 2, JF: 3, GRP: 4, PEND: 5, LOK: 6, JML: 7, UMIN: 8, UMAX: 9, GMIN: 10, GMAX: 11, STR: 12, DIS: 13, DESC: 14, SY: 15, SKB: 16, FL: 17 };
var JENJANG = [['SLTA', /^SLTA/], ['D-III', /Diploma III/], ['D-IV', /Diploma IV/], ['S-1', /S-1/], ['Profesi', /Profesi/], ['S-2', /S-2/], ['S-3', /S-3/], ['Spesialis', /Spesialis/]];
var SKBJ = { cat: 'Hanya CAT BKN', noncat: 'Ada tes non-CAT', belum: 'Belum dirinci' };
var PAGE = 40;

/* ---------- state ---------- */
var F0 = { q: '', prodi: '', ev: -1, ins: [], jen: [], jf: [], prov: -1, skb: [], tesIn: [], tesOut: [], noToefl: false, noSehat: false, noNikah: false, noSkck: false, str: 0, dis: false, usia: '', gaji: '', butuh: '', rasio: '', sort: 'butuh', grup: 'jab' };
var X = { f: clone(F0), fav: {}, bkn: {}, bknHist: [], gaji: { gol: 'IIIa', kawin: 0, anak: 0, tukin: 0, cpns: 1 }, showFilter: false };
var V = { n: PAGE, detail: null, mine: false };
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in d) X[k] = d[k]; for (var f in F0) if (X.f[f] === undefined) X.f[f] = clone(F0[f]); } catch (e) {} }
function save() { try { localStorage.setItem(KEY, JSON.stringify(X)); } catch (e) {} }
load();

/* ---------- util ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function nf(n) { return Number(n).toLocaleString('id-ID'); }
function rp(n) { return n ? 'Rp' + nf(Math.round(n)) : '-'; }
function jt(n) { return n ? (n / 1e6).toFixed(2).replace('.', ',') + ' jt' : '-'; }
function dec(n, k) { return n == null || !isFinite(n) ? '-' : n.toFixed(k == null ? 1 : k).replace('.', ','); }
function tgl(iso) { return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
function title(s) { return String(s).toLowerCase().replace(/(^|[\s(/-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }

/* ---------- indeks ---------- */
var LC = { jab: FD.jab.map(function (s) { return s.toLowerCase(); }), lok: FD.lok.map(function (s) { return s.toLowerCase(); }), ins: FD.ins.map(function (x) { return (x.nama + ' ' + x.singkat).toLowerCase(); }), pend: FD.pend.map(function (s) { return s.toLowerCase(); }) };
var GRPJ = FD.grp.map(function (g) { return JENJANG.map(function (j) { return j[1].test(g); }); });

/* angka pelamar per instansi: data BKN atau input manual */
function bknOf(i) {
  var m = X.bkn[i], b = FD.ins[i].bkn;
  if (m && m.pelamar != null) return { pelamar: +m.pelamar, submit: +m.submit || 0, at: m.at, manual: true };
  return b ? { pelamar: b[0], submit: b[1], at: FD.meta.bknTanggal, manual: false } : null;
}
function rasio(i) { var b = bknOf(i), k = FD.ins[i].kuota; return b && k ? { p: b.pelamar / k, s: b.submit / k } : null; }
function level(r) { return r == null ? ['', 'Belum ada data'] : r < 1 ? ['good', 'Sepi'] : r < 5 ? ['', 'Sedang'] : r < 20 ? ['mid', 'Ramai'] : ['bad', 'Sangat ramai']; }

/* ---------- filter ---------- */
function prodiSet(q) {
  if (!q) return null;
  var t = q.toLowerCase().split(/\s+/).filter(Boolean), s = {};
  LC.pend.forEach(function (p, i) { if (t.every(function (w) { return p.indexOf(w) >= 0; })) s[i] = 1; });
  return s;
}
function filtered() {
  var f = X.f, toks = f.q.toLowerCase().split(/\s+/).filter(Boolean), ps = prodiSet(f.prodi);
  var ins = f.ins.length ? f.ins.reduce(function (a, i) { a[i] = 1; return a; }, {}) : null;
  var jen = f.jen.map(Number), usia = parseInt(f.usia, 10), gaji = parseFloat(String(f.gaji).replace(',', '.')) * 1e6, butuh = parseInt(f.butuh, 10), rmax = parseFloat(String(f.rasio).replace(',', '.'));
  var rc = {};
  return FD.rows.filter(function (r) {
    if (f.ev >= 0 && r[ROW.EV] !== f.ev) return false;
    if (ins && !ins[r[ROW.INS]]) return false;
    if (f.jf.length && f.jf.indexOf(r[ROW.JF]) < 0) return false;
    if (jen.length && !jen.some(function (j) { return GRPJ[r[ROW.GRP]][j]; })) return false;
    if (f.prov >= 0 && FD.lokProv[r[ROW.LOK]] !== f.prov) return false;
    var sk = FD.skb[r[ROW.SKB]];
    if (f.skb.length && f.skb.indexOf(sk.jenis) < 0) return false;
    if (f.tesIn.length && !f.tesIn.every(function (t) { return sk.tes.indexOf(t) >= 0; })) return false;
    if (f.tesOut.length && f.tesOut.some(function (t) { return sk.tes.indexOf(t) >= 0; })) return false;
    var fl = r[ROW.FL];
    if (f.noToefl && fl & 1) return false;
    if (f.noSehat && fl & 2) return false;
    if (f.noNikah && fl & 8) return false;
    if (f.noSkck && fl & 16) return false;
    if (f.str === 1 && !r[ROW.STR]) return false;
    if (f.str === 2 && r[ROW.STR]) return false;
    if (f.dis && r[ROW.DIS] !== 1) return false;
    if (!isNaN(usia) && (usia > r[ROW.UMAX] || usia < r[ROW.UMIN])) return false;
    if (!isNaN(gaji) && r[ROW.GMAX] < gaji) return false;
    if (!isNaN(butuh) && r[ROW.JML] < butuh) return false;
    if (!isNaN(rmax)) { var i = r[ROW.INS]; if (rc[i] === undefined) { var x = rasio(i); rc[i] = x ? x.p : Infinity; } if (rc[i] > rmax) return false; }
    if (ps && !r[ROW.PEND].some(function (p) { return ps[p]; })) return false;
    if (toks.length) { var hay = LC.jab[r[ROW.JAB]] + ' ' + LC.ins[r[ROW.INS]] + ' ' + LC.lok[r[ROW.LOK]]; if (!toks.every(function (t) { return hay.indexOf(t) >= 0; })) return false; }
    return true;
  });
}
function grouped(rows) {
  if (X.f.grup !== 'jab') return rows.map(function (r) { return { rows: [r], r: r, jml: r[ROW.JML], gmin: r[ROW.GMIN], gmax: r[ROW.GMAX] }; });
  var m = {}, out = [];
  rows.forEach(function (r) {
    var k = r[ROW.EV] + ':' + r[ROW.INS] + ':' + r[ROW.JAB];
    var g = m[k]; if (!g) { g = m[k] = { rows: [], r: r, jml: 0, gmin: Infinity, gmax: 0, jf: {} }; out.push(g); }
    g.rows.push(r); g.jml += r[ROW.JML]; g.jf[r[ROW.JF]] = (g.jf[r[ROW.JF]] || 0) + r[ROW.JML];
    if (r[ROW.GMIN]) g.gmin = Math.min(g.gmin, r[ROW.GMIN]); g.gmax = Math.max(g.gmax, r[ROW.GMAX]);
  });
  out.forEach(function (g) { if (g.gmin === Infinity) g.gmin = 0; });
  return out;
}
function sorted(gs) {
  var s = X.f.sort, rr = {};
  function ra(i) { if (rr[i] === undefined) { var x = rasio(i); rr[i] = x ? x.p : 999; } return rr[i]; }
  return gs.sort(function (a, b) {
    if (s === 'gaji') return b.gmax - a.gmax || b.jml - a.jml;
    if (s === 'rasio') return ra(a.r[ROW.INS]) - ra(b.r[ROW.INS]) || b.jml - a.jml;
    if (s === 'nama') return FD.jab[a.r[ROW.JAB]] < FD.jab[b.r[ROW.JAB]] ? -1 : 1;
    if (s === 'lokasi') return b.rows.length - a.rows.length;
    return b.jml - a.jml;
  });
}

/* ---------- komponen ---------- */
function chip(attr, val, on, label) { return '<button class="chip" ' + attr + '="' + esc(val) + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
function skbTag(sk) { var c = sk.jenis === 'cat' ? 'good' : sk.jenis === 'noncat' ? 'mid' : ''; return '<span class="tag ' + c + '">' + (sk.jenis === 'cat' && !sk.tes.length ? 'SKB full CAT' : sk.jenis === 'cat' ? 'CAT + ' + sk.tes.map(function (t) { return FD.tes[t]; }).join(', ') : sk.jenis === 'noncat' ? 'SKB + ' + sk.tes.map(function (t) { return FD.tes[t]; }).join(', ') : 'SKB belum dirinci') + '</span>'; }
function rasioTag(i) { var x = rasio(i); if (!x) return '<span class="tag">Rasio belum ada</span>'; var l = level(x.p); return '<span class="tag ' + l[0] + '" title="Pelamar per kursi tingkat instansi">' + dec(x.p) + ' pelamar/kursi</span>'; }
function flagTags(fl, str) {
  var h = ''; FD.flags.forEach(function (f) { if (fl & f[0]) h += '<span class="tag">' + f[1] + '</span>'; });
  if (str) h += '<span class="tag">Butuh STR</span>'; return h;
}
function count(attrName, idx, fn) { var n = 0; FD.rows.forEach(function (r) { if (fn(r)) n++; }); return n; }

/* ---------- CARI FORMASI ---------- */
var CNT = null;
function counts() {
  if (CNT) return CNT; CNT = { ins: {}, jf: {}, prov: {} };
  FD.rows.forEach(function (r) { CNT.ins[r[ROW.INS]] = (CNT.ins[r[ROW.INS]] || 0) + r[ROW.JML]; CNT.prov[FD.lokProv[r[ROW.LOK]]] = (CNT.prov[FD.lokProv[r[ROW.LOK]]] || 0) + r[ROW.JML]; });
  return CNT;
}
function filterPanel() {
  var f = X.f, c = counts(), h = '<div class="fx-filter' + (X.showFilter ? ' open' : '') + '" id="fx-filter">';
  h += '<div class="spread"><strong>Filter</strong><button class="btn ghost sm" data-fx="reset">Atur ulang</button></div>';
  h += sec('Jurusan atau prodi saya', '<input class="search" type="search" list="fx-pend" data-fxf="prodi" placeholder="contoh: S-1 Sistem Informasi" value="' + esc(f.prodi) + '"><div class="row" style="margin-top:6px">' + ['S-1 Sistem Informasi', 'S-2 Sistem Informasi', 'Informatika'].map(function (p) { return chip('data-fxprodi', p, f.prodi === p, p); }).join('') + '</div>');
  h += sec('Jenis seleksi', '<select data-fxf="ev"><option value="-1">Semua seleksi</option>' + FD.event.map(function (e, i) { return '<option value="' + i + '"' + (f.ev === i ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') + '</select>');
  h += sec('Tahap SKB', '<div class="row">' + Object.keys(SKBJ).map(function (k) { return chip('data-fxskb', k, f.skb.indexOf(k) >= 0, SKBJ[k]); }).join('') + '</div><p class="hint">Hanya CAT berarti tanpa psikotes, wawancara, kesamaptaan, atau praktik.</p>');
  h += sec('Harus ada tes', '<div class="row">' + Object.keys(FD.tes).map(function (k) { return chip('data-fxtin', k, f.tesIn.indexOf(k) >= 0, FD.tes[k]); }).join('') + '</div>');
  h += sec('Tanpa tes', '<div class="row">' + Object.keys(FD.tes).map(function (k) { return chip('data-fxtout', k, f.tesOut.indexOf(k) >= 0, 'Tanpa ' + FD.tes[k].toLowerCase()); }).join('') + '</div>');
  h += sec('Jenjang pendidikan', '<div class="row">' + JENJANG.map(function (j, i) { return chip('data-fxjen', i, f.jen.indexOf(i) >= 0, j[0]); }).join('') + '</div>');
  h += sec('Jenis formasi', '<div class="row">' + FD.jf.map(function (j, i) { return chip('data-fxjf', i, f.jf.indexOf(i) >= 0, title(j)); }).join('') + '</div>');
  h += sec('Instansi', '<div class="row">' + FD.ins.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return a.x.singkat < b.x.singkat ? -1 : 1; }).map(function (o) { return chip('data-fxins', o.i, f.ins.indexOf(o.i) >= 0, esc(o.x.singkat) + ' <small>' + nf(c.ins[o.i] || 0) + '</small>'); }).join('') + '</div>');
  h += sec('Provinsi penempatan', '<select data-fxf="prov"><option value="-1">Semua provinsi</option>' + FD.prov.map(function (p, i) { return '<option value="' + i + '"' + (f.prov === i ? ' selected' : '') + '>' + esc(p) + ' (' + nf(c.prov[i] || 0) + ')</option>'; }).join('') + '</select><p class="hint">Provinsi ditebak dari teks lokasi. Formasi kantor pusat dan regional dipisah.</p>');
  h += sec('Syarat pendaftaran', [['noToefl', 'Tanpa sertifikat bahasa asing saat daftar'], ['noSehat', 'Tanpa surat sehat/BMI'], ['noNikah', 'Tanpa syarat belum menikah'], ['noSkck', 'Tanpa SKCK'], ['dis', 'Terbuka untuk penyandang disabilitas']].map(function (x) { return '<label class="cb"><input type="checkbox" data-fxc="' + x[0] + '"' + (f[x[0]] ? ' checked' : '') + '> ' + x[1] + '</label>'; }).join('') + '<select data-fxf="str" style="margin-top:6px"><option value="0">STR: semua</option><option value="1"' + (f.str === 1 ? ' selected' : '') + '>Hanya yang butuh STR</option><option value="2"' + (f.str === 2 ? ' selected' : '') + '>Tanpa STR</option></select>');
  h += sec('Angka', '<div class="form">' + num('usia', 'Usia saya', 'tahun') + num('gaji', 'Gaji maks. minimal', 'juta') + num('butuh', 'Kebutuhan minimal', 'orang') + num('rasio', 'Rasio instansi maks.', 'pelamar/kursi') + '</div>');
  h += '<datalist id="fx-pend">' + FD.pend.slice(0, 4000).map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist>';
  return h + '</div>';
}
function sec(t, b) { return '<div class="fx-sec"><div class="fx-h">' + t + '</div>' + b + '</div>'; }
function num(k, lab, unit) { return '<div class="field"><label>' + lab + ' <small class="muted">(' + unit + ')</small></label><input inputmode="decimal" data-fxf="' + k + '" value="' + esc(X.f[k]) + '"></div>'; }
function activeCount() { var f = X.f, n = 0; for (var k in F0) { if (k === 'sort' || k === 'grup' || k === 'q') continue; if (JSON.stringify(f[k]) !== JSON.stringify(F0[k])) n++; } return n; }

function results() {
  var rows = filtered(), gs = sorted(grouped(rows)), tot = rows.reduce(function (a, r) { return a + r[ROW.JML]; }, 0);
  var insN = {}; rows.forEach(function (r) { insN[r[ROW.INS]] = 1; });
  var h = '<div class="fx-sum"><div><div class="kpi">' + nf(tot) + '</div><small class="muted">kebutuhan</small></div><div><div class="kpi">' + nf(gs.length) + '</div><small class="muted">' + (X.f.grup === 'jab' ? 'jabatan' : 'lokasi') + '</small></div><div><div class="kpi">' + Object.keys(insN).length + '</div><small class="muted">instansi</small></div></div>';
  if (!gs.length) return h + '<div class="notice">Tidak ada formasi yang cocok. Kurangi filter atau ubah kata kunci.</div>';
  h += '<div class="grid">';
  gs.slice(0, V.n).forEach(function (g, k) { h += card(g, k); });
  h += '</div>';
  if (gs.length > V.n) h += '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost" data-fx="more">Tampilkan ' + Math.min(PAGE, gs.length - V.n) + ' lagi (' + nf(gs.length - V.n) + ' tersisa)</button></div>';
  V.last = gs;
  return h;
}
function card(g, k) {
  var r = g.r, i = r[ROW.INS], sk = FD.skb[r[ROW.SKB]], fav = X.fav[favKey(r)];
  var loc = X.f.grup === 'jab' ? nf(g.rows.length) + ' lokasi' : esc(shortLok(FD.lok[r[ROW.LOK]]));
  var jfs = X.f.grup === 'jab' ? Object.keys(g.jf).map(function (j) { return title(FD.jf[j]) + ' ' + nf(g.jf[j]); }).join(', ') : title(FD.jf[r[ROW.JF]]);
  return '<div class="card fx-card"><div class="spread" style="align-items:flex-start"><div><strong>' + esc(title(FD.jab[r[ROW.JAB]])) + '</strong><div class="muted"><small>' + esc(FD.ins[i].singkat) + ' · ' + loc + (r[ROW.EV] ? ' · ' + esc(FD.event[r[ROW.EV]]) : '') + '</small></div></div><div class="kpi sm">' + nf(g.jml) + '</div></div>' +
    '<div class="row" style="margin:8px 0 6px">' + skbTag(sk) + rasioTag(i) + '<span class="tag">' + jt(g.gmin) + ' – ' + jt(g.gmax) + '</span><span class="tag">Usia ' + r[ROW.UMIN] + '–' + r[ROW.UMAX] + '</span>' + flagTags(r[ROW.FL], r[ROW.STR]) + '</div>' +
    '<small class="muted">' + esc(jfs) + ' · ' + esc(FD.grp[r[ROW.GRP]] || '-') + '</small>' +
    '<div class="row" style="margin-top:10px"><button class="btn sm" data-fxd="' + k + '">Detail</button><button class="btn ghost sm" data-fxfav="' + k + '">' + (fav ? 'Tersimpan' : 'Simpan') + '</button></div></div>';
}
function shortLok(s) { var p = s.split(' | '); return p.length > 2 ? p.slice(-2).join(' · ') : p.join(' · '); }
function favKey(r) { return r[ROW.EV] + ':' + FD.ins[r[ROW.INS]].singkat + ':' + FD.jab[r[ROW.JAB]]; }

function viewCari() {
  var f = X.f, n = activeCount();
  var h = '<h2>Cari Formasi CPNS 2026</h2><p class="muted"><small>' + nf(FD.meta.baris) + ' baris formasi (' + nf(FD.meta.kebutuhan) + ' kebutuhan) dari <a href="' + FD.meta.sumber + '" target="_blank" rel="noopener">Daftar Formasi SSCASN</a>, diambil ' + tgl(FD.meta.diambil) + '. Pelamar per kursi dihitung per instansi dari data BKN ' + tgl(FD.meta.bknTanggal) + '.</small></p>';
  h += '<div class="fx-top"><input class="search" type="search" id="fx-q" data-fxf="q" placeholder="Cari jabatan, instansi, atau lokasi. Contoh: pranata komputer bandung" value="' + esc(f.q) + '">';
  h += '<div class="row"><button class="btn ghost sm fx-toggle" data-fx="filter">Filter' + (n ? ' (' + n + ')' : '') + '</button>';
  h += '<select data-fxf="sort" aria-label="Urutkan"><option value="butuh"' + (f.sort === 'butuh' ? ' selected' : '') + '>Kebutuhan terbanyak</option><option value="rasio"' + (f.sort === 'rasio' ? ' selected' : '') + '>Rasio paling sepi</option><option value="gaji"' + (f.sort === 'gaji' ? ' selected' : '') + '>Gaji tertinggi</option><option value="lokasi"' + (f.sort === 'lokasi' ? ' selected' : '') + '>Lokasi terbanyak</option><option value="nama"' + (f.sort === 'nama' ? ' selected' : '') + '>Nama jabatan</option></select>';
  h += '<div class="seg" style="margin:0">' + chip('data-fxgrup', 'jab', f.grup === 'jab', 'Per jabatan') + chip('data-fxgrup', 'lok', f.grup === 'lok', 'Per lokasi') + '</div>';
  h += '<button class="btn ghost sm" data-fx="favs">Tersimpan (' + Object.keys(X.fav).length + ')</button></div></div>';
  h += '<div class="fx-layout">' + filterPanel() + '<div id="fx-results">' + results() + '</div></div>';
  return h;
}

/* ---------- detail ---------- */
function detailHtml(g) {
  var r = g.r, i = r[ROW.INS], I = FD.ins[i], sk = FD.skb[r[ROW.SKB]], b = bknOf(i), x = rasio(i);
  var h = '<div class="spread"><h3 style="margin:0">' + esc(title(FD.jab[r[ROW.JAB]])) + '</h3><button class="btn ghost sm" data-fx="close">Tutup</button></div>';
  h += '<p class="muted">' + esc(I.nama) + ' · ' + esc(FD.event[r[ROW.EV]]) + '</p>';
  h += '<div class="fx-sum"><div><div class="kpi">' + nf(g.jml) + '</div><small class="muted">kebutuhan</small></div><div><div class="kpi">' + jt(g.gmin) + '–' + jt(g.gmax).replace(' jt', '') + '</div><small class="muted">penghasilan/bulan (jt)</small></div><div><div class="kpi">' + (x ? dec(x.p) : '-') + '</div><small class="muted">pelamar/kursi instansi</small></div></div>';
  h += '<table class="kv"><tbody>';
  h += kv('Pendidikan', esc(FD.grp[r[ROW.GRP]]));
  h += kv('Prodi diterima', '<div class="pend">' + r[ROW.PEND].map(function (p) { return '<span class="tag">' + esc(FD.pend[p]) + '</span>'; }).join(' ') + '</div>');
  h += kv('Usia', r[ROW.UMIN] + ' sampai ' + r[ROW.UMAX] + ' tahun');
  h += kv('Penghasilan', rp(r[ROW.GMIN]) + ' sampai ' + rp(r[ROW.GMAX]) + ' <small class="muted">(perkiraan SSCASN)</small>');
  h += kv('Tahap SKB', skbTag(sk) + '<br><small>' + esc(sk.bobot) + '</small>' + (I.skb.catatan ? '<br><small class="muted">' + esc(I.skb.catatan) + '</small>' : ''));
  h += kv('Persaingan instansi', b ? nf(b.pelamar) + ' pelamar, ' + nf(b.submit) + ' submit, kuota ' + nf(I.kuota) + '<br><small class="muted">' + (b.manual ? 'Input manual ' : 'Data BKN ') + tgl(b.at) + '. Rasio per jabatan belum dipublikasikan BKN.</small>' : 'Belum ada data. Isi di menu Persaingan.');
  h += kv('STR', r[ROW.STR] ? 'Wajib' : 'Tidak');
  h += kv('Disabilitas', r[ROW.DIS] === 1 ? 'Terbuka' : r[ROW.DIS] === 0 ? 'Tidak' : '-');
  h += '</tbody></table>';
  h += '<h3>Uraian tugas</h3><p>' + esc(FD.desc[r[ROW.DESC]] || '-') + '</p>';
  h += '<h3>Dokumen yang diunggah</h3><ol class="plain syarat">' + r[ROW.SY].map(function (s) { var t = FD.syarat[s], opt = t[0] === '~'; return '<li>' + (opt ? '<span class="tag">Opsional</span> ' : '') + t.replace(/^~/, '').replace(/<(?!\/?b>)[^>]*>/g, '') + '</li>'; }).join('') + '</ol>';
  h += '<h3>Lokasi (' + nf(g.rows.length) + ')</h3><div class="tablewrap"><table><thead><tr><th>Lokasi</th><th>Provinsi</th><th>Jenis</th><th class="num">Butuh</th></tr></thead><tbody>' + g.rows.slice().sort(function (a, b) { return b[ROW.JML] - a[ROW.JML]; }).slice(0, 300).map(function (q) { return '<tr><td><small>' + esc(FD.lok[q[ROW.LOK]]) + '</small></td><td><small>' + esc(FD.prov[FD.lokProv[q[ROW.LOK]]]) + '</small></td><td><small>' + esc(title(FD.jf[q[ROW.JF]])) + '</small></td><td class="num">' + nf(q[ROW.JML]) + '</td></tr>'; }).join('') + '</tbody></table></div>' + (g.rows.length > 300 ? '<p class="muted"><small>Menampilkan 300 lokasi dengan kebutuhan terbesar.</small></p>' : '');
  h += '<p style="margin-top:12px"><a class="btn" href="' + FD.meta.sumber + '" target="_blank" rel="noopener">Buka SSCASN untuk mendaftar</a></p>';
  return h;
}
function kv(k, v) { return '<tr><th>' + k + '</th><td>' + v + '</td></tr>'; }
function openDetail(g) {
  var dl = document.getElementById('fx-dialog');
  if (!dl) { dl = document.createElement('dialog'); dl.id = 'fx-dialog'; dl.className = 'fx-dialog'; document.body.appendChild(dl); dl.addEventListener('click', function (e) { if (e.target === dl) dl.close(); }); }
  dl.innerHTML = '<div class="fx-dbody">' + detailHtml(g) + '</div>';
  if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
  dl.scrollTop = 0;
}

/* ---------- tersimpan ---------- */
function viewFav() {
  var keys = Object.keys(X.fav), h = '<div class="spread"><h3 style="margin:0">Formasi tersimpan</h3><button class="btn ghost sm" data-fx="close">Tutup</button></div>';
  if (!keys.length) return h + '<p class="muted">Belum ada. Tekan Simpan pada kartu formasi.</p>';
  h += '<div class="tablewrap"><table><thead><tr><th>Jabatan</th><th>Instansi</th><th class="num">Butuh</th><th>SKB</th><th>Rasio</th><th></th></tr></thead><tbody>';
  keys.forEach(function (k) { var v = X.fav[k], ii = FD.ins.findIndex(function (x) { return x.singkat === v.ins; }), x = ii >= 0 ? rasio(ii) : null; h += '<tr><td>' + esc(title(v.jab)) + '</td><td>' + esc(v.ins) + '</td><td class="num">' + nf(v.jml) + '</td><td><small>' + esc(v.skb) + '</small></td><td class="num">' + (x ? dec(x.p) : '-') + '</td><td><button class="btn ghost sm" data-fxunfav="' + esc(k) + '">Hapus</button></td></tr>'; });
  return h + '</tbody></table></div><p class="muted"><small>Ingat: kamu hanya boleh memilih satu formasi di SSCASN dan tidak bisa diubah setelah submit.</small></p>';
}
function openFav() {
  openDetail({ r: FD.rows[0], rows: [], jml: 0 });
  document.querySelector('#fx-dialog .fx-dbody').innerHTML = viewFav();
}

/* ---------- INSTANSI ---------- */
function viewInstansi() {
  var s = V.isort || 'rasio';
  var list = FD.ins.map(function (x, i) { return { x: x, i: i, b: bknOf(i), r: rasio(i) }; });
  list.sort(function (a, b) {
    if (s === 'kuota') return b.x.kuota - a.x.kuota;
    if (s === 'pelamar') return (b.b ? b.b.pelamar : -1) - (a.b ? a.b.pelamar : -1);
    if (s === 'nama') return a.x.singkat < b.x.singkat ? -1 : 1;
    return (a.r ? a.r.p : 999) - (b.r ? b.r.p : 999);
  });
  var h = '<h2>Instansi CPNS 2026</h2><p class="muted"><small>' + FD.ins.length + ' instansi. Kuota dari pengumuman resmi, kebutuhan dari SSCASN, pelamar dan submit dari BKN ' + tgl(FD.meta.bknTanggal) + ' atau input manualmu di menu Persaingan.</small></p>';
  h += '<div class="seg">' + [['rasio', 'Paling sepi'], ['kuota', 'Kuota terbanyak'], ['pelamar', 'Pelamar terbanyak'], ['nama', 'Nama']].map(function (o) { return chip('data-fxisort', o[0], s === o[0], o[1]); }).join('') + '</div>';
  h += '<div class="grid two">';
  list.forEach(function (o) {
    var x = o.x, l = level(o.r && o.r.p);
    h += '<div class="card"><div class="spread"><strong>' + esc(x.singkat) + '</strong><span class="tag ' + l[0] + '">' + l[1] + '</span></div><small class="muted">' + esc(x.nama) + '</small>';
    h += '<div class="fx-sum sm"><div><div class="kpi sm">' + nf(x.kuota) + '</div><small class="muted">kuota</small></div><div><div class="kpi sm">' + (o.b ? nf(o.b.pelamar) : '-') + '</div><small class="muted">pelamar</small></div><div><div class="kpi sm">' + (o.b ? nf(o.b.submit) : '-') + '</div><small class="muted">submit</small></div></div>';
    h += '<div class="row" style="margin:4px 0 8px"><span class="tag">' + (o.r ? dec(o.r.p) + ' pelamar/kursi' : 'rasio -') + '</span><span class="tag">' + (o.r ? dec(o.r.s, 2) + ' submit/kursi' : '') + '</span>' + skbTag({ jenis: x.skb.jenis, tes: x.skb.tes }) + (x.skb.beda ? '<span class="tag">beda per jabatan</span>' : '') + '</div>';
    h += '<small>' + esc(x.skb.bobot) + '</small>' + (x.skb.catatan ? '<br><small class="muted">' + esc(x.skb.catatan) + '</small>' : '');
    h += '<div class="row" style="margin-top:10px"><button class="btn sm" data-fxgo-ins="' + o.i + '">Lihat ' + nf(x.baris) + ' formasi</button>' + (x.pengumuman ? '<small class="muted">Pengumuman ' + esc(x.pengumuman) + '</small>' : '') + '</div></div>';
  });
  return h + '</div><p class="muted" style="margin-top:12px"><small>Bentuk SKB dirangkum dari pengumuman instansi yang dikutip media (drillo.id, beritasatu.com, temankarir.com) per 2 Des 2026. Selalu cek pengumuman resmi.</small></p>';
}

/* ---------- PERSAINGAN ---------- */
function viewRasio() {
  var list = FD.ins.map(function (x, i) { return { x: x, i: i, b: bknOf(i), r: rasio(i) }; }).sort(function (a, b) { return (b.r ? b.r.p : -1) - (a.r ? a.r.p : -1); });
  var max = Math.max.apply(null, list.map(function (o) { return o.r ? o.r.p : 0; })) || 1;
  var tp = 0, ts = 0, tk = 0; list.forEach(function (o) { if (o.b) { tp += o.b.pelamar; ts += o.b.submit; } tk += o.x.kuota; });
  var h = '<h2>Rasio pelamar per kursi</h2>';
  h += '<div class="fx-sum"><div><div class="kpi">' + nf(tp) + '</div><small class="muted">pelamar memilih formasi</small></div><div><div class="kpi">' + nf(ts) + '</div><small class="muted">sudah submit</small></div><div><div class="kpi">' + nf(tk) + '</div><small class="muted">total kuota</small></div></div>';
  h += '<p class="muted"><small>Rasio dihitung per instansi: pelamar dibagi kuota. BKN belum merilis angka per jabatan. Garis tipis menunjukkan rasio submit.</small></p>';
  h += '<div class="card"><div class="bars">';
  list.forEach(function (o) {
    var w = o.r ? Math.max(1, o.r.p / max * 100) : 0, ws = o.r ? Math.max(0.5, o.r.s / max * 100) : 0, l = level(o.r && o.r.p);
    h += '<div class="barrow"><span class="bl">' + esc(o.x.singkat) + '</span><span class="bt"><i class="' + l[0] + '" style="width:' + w + '%"></i><b style="width:' + ws + '%"></b></span><span class="bv">' + (o.r ? dec(o.r.p) : '-') + '</span></div>';
  });
  h += '</div></div>';
  h += '<h3>Perbarui angka pelamar</h3><p class="muted"><small>Saat BKN merilis update baru (biasanya di Instagram @bkngoidofficial), isi angkanya di sini. Data tersimpan di perangkat ini dan langsung dipakai untuk rasio dan filter.</small></p>';
  h += '<div class="card tablewrap"><table><thead><tr><th>Instansi</th><th class="num">Kuota</th><th>Pelamar</th><th>Submit</th><th>Sumber</th></tr></thead><tbody>';
  FD.ins.forEach(function (x, i) {
    var b = bknOf(i);
    h += '<tr><td>' + esc(x.singkat) + '</td><td class="num">' + nf(x.kuota) + '</td><td><input class="mini" inputmode="numeric" data-fxbkn="' + i + ':pelamar" value="' + (b ? b.pelamar : '') + '"></td><td><input class="mini" inputmode="numeric" data-fxbkn="' + i + ':submit" value="' + (b ? b.submit : '') + '"></td><td><small class="muted">' + (b ? (b.manual ? 'manual ' : 'BKN ') + tgl(b.at) : '-') + '</small>' + (X.bkn[i] ? ' <button class="btn ghost sm" data-fxbknreset="' + i + '">Pakai data BKN</button>' : '') + '</td></tr>';
  });
  h += '</tbody></table></div>';
  if (X.bknHist.length) h += '<h3>Riwayat inputmu</h3><div class="card tablewrap"><table><thead><tr><th>Waktu</th><th>Instansi</th><th class="num">Pelamar</th><th class="num">Submit</th></tr></thead><tbody>' + X.bknHist.slice(-30).reverse().map(function (x) { return '<tr><td><small>' + new Date(x.at).toLocaleString('id-ID') + '</small></td><td>' + esc(FD.ins[x.i].singkat) + '</td><td class="num">' + nf(x.pelamar) + '</td><td class="num">' + nf(x.submit) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  h += '<p class="muted"><small>Sumber awal: ' + esc(FD.meta.bknSumber) + ', ' + new Date(FD.meta.bknTanggal).toLocaleString('id-ID') + '. Kuota Kemensos memakai jumlah kebutuhan di SSCASN.</small></p>';
  return h;
}

/* ---------- GAJI ---------- */
var GP = { IIa: ['II/a (SLTA)', 2184000, 180000], IIc: ['II/c (D-III)', 2399200, 180000], IIIa: ['III/a (S-1/D-IV)', 2785700, 185000], IIIb: ['III/b (S-2)', 2903600, 185000], IIIc: ['III/c (S-3)', 3026400, 185000] };
function gajiCalc(g) {
  var p = GP[g.gol], gp = p[1] * (g.cpns ? 0.8 : 1), anak = Math.min(2, +g.anak || 0);
  var tk = (g.kawin ? 0.1 * p[1] : 0) + anak * 0.02 * p[1];
  var jiwa = 1 + (g.kawin ? 1 : 0) + anak, pangan = jiwa * 72420, umum = p[2];
  var kotor = gp + tk + pangan + umum + (+g.tukin || 0);
  var pot = (gp + tk) * 0.0475 + (gp + tk) * 0.0325 + (gp + tk + umum) * 0.01;
  return { gp: gp, tk: tk, pangan: pangan, umum: umum, tukin: +g.tukin || 0, kotor: kotor, pot: pot, bersih: kotor - pot };
}
function viewGaji() {
  var g = X.gaji, c = gajiCalc(g);
  var h = '<h2>Hitung gaji bersih (THP)</h2><p class="muted"><small>Perkiraan kasar memakai gaji pokok PP 5/2024 masa kerja 0 tahun. CPNS menerima 80% gaji pokok sampai diangkat PNS. Tunjangan kinerja (tukin) berbeda tiap instansi dan jabatan, jadi isi sendiri bila tahu. Rentang penghasilan resmi tiap formasi ada di detail formasi.</small></p>';
  h += '<div class="card"><div class="form">';
  h += '<div class="field"><label>Golongan</label><select data-fxg="gol">' + Object.keys(GP).map(function (k) { return '<option value="' + k + '"' + (g.gol === k ? ' selected' : '') + '>' + GP[k][0] + '</option>'; }).join('') + '</select></div>';
  h += '<div class="field"><label>Status</label><select data-fxg="cpns"><option value="1"' + (g.cpns ? ' selected' : '') + '>CPNS (80%)</option><option value="0"' + (!g.cpns ? ' selected' : '') + '>PNS (100%)</option></select></div>';
  h += '<div class="field"><label>Menikah</label><select data-fxg="kawin"><option value="0">Belum</option><option value="1"' + (g.kawin ? ' selected' : '') + '>Ya</option></select></div>';
  h += '<div class="field"><label>Jumlah anak (maks. 2 ditanggung)</label><input inputmode="numeric" data-fxg="anak" value="' + esc(g.anak) + '"></div>';
  h += '<div class="field"><label>Tukin per bulan (Rp)</label><input inputmode="numeric" data-fxg="tukin" value="' + esc(g.tukin) + '"></div>';
  h += '</div><div id="fx-gaji-out" style="margin-top:12px">' + gajiOut(c) + '</div></div>';
  return h;
}
function gajiOut(c) {
  return '<table class="kv"><tbody>' + kv('Gaji pokok', rp(c.gp)) + kv('Tunjangan keluarga', rp(c.tk)) + kv('Tunjangan pangan', rp(c.pangan)) + kv('Tunjangan umum', rp(c.umum)) + kv('Tunjangan kinerja', rp(c.tukin)) + kv('<strong>Penghasilan kotor</strong>', '<strong>' + rp(c.kotor) + '</strong>') + kv('Potongan (pensiun, THT, BPJS)', '- ' + rp(c.pot)) + kv('<strong>Perkiraan bersih</strong>', '<strong class="kpi sm">' + rp(c.bersih) + '</strong>') + '</tbody></table>';
}

/* ---------- interaksi ---------- */
function refreshResults() { var el = document.getElementById('fx-results'); if (el) { V.n = PAGE; el.innerHTML = results(); } var t = document.querySelector('.fx-toggle'); if (t) { var n = activeCount(); t.textContent = 'Filter' + (n ? ' (' + n + ')' : ''); } }
function rerender() { if (window.APP) window.APP.render(); }
function toggle(arr, v) { var i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }
var timer = null;
document.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return; var d = b.dataset, f = X.f;
  if (d.fx === 'filter') { X.showFilter = !X.showFilter; save(); var p = document.getElementById('fx-filter'); if (p) p.classList.toggle('open', X.showFilter); return; }
  if (d.fx === 'reset') { var keep = { sort: f.sort, grup: f.grup }; X.f = clone(F0); X.f.sort = keep.sort; X.f.grup = keep.grup; save(); rerender(); return; }
  if (d.fx === 'more') { V.n += PAGE; var el = document.getElementById('fx-results'); var y = window.scrollY; el.innerHTML = results(); window.scrollTo(0, y); return; }
  if (d.fx === 'close') { var dl = document.getElementById('fx-dialog'); if (dl) dl.close ? dl.close() : dl.removeAttribute('open'); return; }
  if (d.fx === 'favs') { openFav(); return; }
  if (d.fxd != null) { openDetail(V.last[+d.fxd]); return; }
  if (d.fxfav != null) { var g = V.last[+d.fxfav], k = favKey(g.r); if (X.fav[k]) delete X.fav[k]; else X.fav[k] = { jab: FD.jab[g.r[ROW.JAB]], ins: FD.ins[g.r[ROW.INS]].singkat, jml: g.jml, skb: FD.skb[g.r[ROW.SKB]].bobot }; save(); b.textContent = X.fav[k] ? 'Tersimpan' : 'Simpan'; var fb = document.querySelector('[data-fx="favs"]'); if (fb) fb.textContent = 'Tersimpan (' + Object.keys(X.fav).length + ')'; return; }
  if (d.fxunfav) { delete X.fav[d.fxunfav]; save(); document.querySelector('#fx-dialog .fx-dbody').innerHTML = viewFav(); return; }
  var chipMap = { fxskb: ['skb', String], fxtin: ['tesIn', String], fxtout: ['tesOut', String], fxjen: ['jen', Number], fxjf: ['jf', Number], fxins: ['ins', Number] };
  for (var ck in chipMap) if (d[ck] != null) { toggle(f[chipMap[ck][0]], chipMap[ck][1](d[ck])); b.setAttribute('aria-pressed', f[chipMap[ck][0]].indexOf(chipMap[ck][1](d[ck])) >= 0); save(); refreshResults(); return; }
  if (d.fxprodi) { f.prodi = f.prodi === d.fxprodi ? '' : d.fxprodi; save(); rerender(); return; }
  if (d.fxgrup) { f.grup = d.fxgrup; save(); rerender(); return; }
  if (d.fxisort) { V.isort = d.fxisort; rerender(); return; }
  if (d.fxgoIns != null) { X.f = clone(F0); X.f.ins = [+d.fxgoIns]; save(); window.APP.go('cari'); return; }
  if (d.fxbknreset != null) { delete X.bkn[d.fxbknreset]; save(); rerender(); return; }
});
document.addEventListener('input', function (e) {
  var t = e.target, d = t.dataset;
  if (d.fxf) {
    var v = t.value; if (['ev', 'prov', 'str'].indexOf(d.fxf) >= 0) v = +v; X.f[d.fxf] = v; save();
    clearTimeout(timer); timer = setTimeout(refreshResults, t.tagName === 'SELECT' ? 0 : 200); return;
  }
  if (d.fxg) { X.gaji[d.fxg] = t.tagName === 'SELECT' ? +t.value || (d.fxg === 'gol' ? t.value : 0) : t.value; if (d.fxg === 'gol') X.gaji.gol = t.value; save(); var o = document.getElementById('fx-gaji-out'); if (o) o.innerHTML = gajiOut(gajiCalc(X.gaji)); return; }
});
document.addEventListener('change', function (e) {
  var t = e.target, d = t.dataset;
  if (d.fxc) { X.f[d.fxc] = t.checked; save(); refreshResults(); return; }
  if (d.fxbkn) {
    var p = d.fxbkn.split(':'), i = +p[0], cur = bknOf(i) || { pelamar: 0, submit: 0 }, v = parseInt(String(t.value).replace(/\D/g, ''), 10);
    if (isNaN(v)) return;
    var m = X.bkn[i] || { pelamar: cur.pelamar, submit: cur.submit }; m[p[1]] = v; m.at = new Date().toISOString(); X.bkn[i] = m;
    X.bknHist.push({ i: i, pelamar: m.pelamar, submit: m.submit, at: m.at }); save(); rerender();
  }
});

window.FX = { views: { cari: viewCari, instansi: viewInstansi, rasio: viewRasio, gaji: viewGaji }, wide: { cari: 1, instansi: 1 }, state: X, rasio: rasio, bknOf: bknOf };
})();
