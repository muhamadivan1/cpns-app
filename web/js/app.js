/* Latihan SKD CPNS: logika aplikasi.
   Bergantung pada data-soal.js, data-soal-tambahan.js, data-materi.js, data-formasi.js, data-sscasn.js, data-persaingan.js. */
(function () {
'use strict';

/* ===================== KONSTANTA ===================== */
var SUBS = { TWK: { name: 'Tes Wawasan Kebangsaan', n: 30, max: 150, pg: 65 }, TIU: { name: 'Tes Intelegensia Umum', n: 35, max: 175, pg: 80 }, TKP: { name: 'Tes Karakteristik Pribadi', n: 45, max: 225, pg: 166 } };
var SUBL = ['TWK', 'TIU', 'TKP'];
var LV = ['', 'Mudah', 'Sedang', 'Sulit'];
var LAMBAT = 54; /* detik per soal, rata-rata waktu SKD 100 menit untuk 110 soal */
var KEY = 'skd-v2';
var BYID = {}; BANK.forEach(function (q) { BYID[q.id] = q; });
function ofSub(s) { return BANK.filter(function (q) { return q.s === s; }); }
function byLevel(a, b) { return (a.lv || 2) - (b.lv || 2) || (a.id < b.id ? -1 : 1); }

/* Paket try out tetap */
function paket(sub, part) {
  var all = ofSub(sub).slice().sort(byLevel), n = SUBS[sub].n;
  return (part === 1 ? all.slice(0, n) : all.slice(Math.max(0, all.length - n))).map(function (q) { return q.id; });
}
var MODES = {
  to1: { name: 'Try Out 1: Bertahap', desc: 'Dominan soal mudah sampai sedang. Cocok untuk mengukur kemampuan awal.', min: 100, build: function () { return SUBL.reduce(function (a, s) { return a.concat(shuffle(paket(s, 1))); }, []); } },
  to2: { name: 'Try Out 2: HOTS', desc: 'Dominan soal sedang sampai sulit, termasuk penalaran induktif dan matriks figural.', min: 100, build: function () { return SUBL.reduce(function (a, s) { return a.concat(shuffle(paket(s, 2))); }, []); } },
  to3: { name: 'Try Out 3: Acak seperti CAT', desc: 'Diambil acak dengan komposisi TWK dan TIU 20 persen mudah, 50 persen sedang, 30 persen sulit.', min: 100, build: function () { return SUBL.reduce(function (a, s) { return a.concat(pickLevel(s, SUBS[s].n)); }, []); } },
  mini: { name: 'Mini CAT', desc: '8 TWK, 10 TIU, dan 12 TKP dalam 27 menit, dengan tekanan waktu yang sama.', min: 27, build: function () { return pickLevel('TWK', 8).concat(pickLevel('TIU', 10), pickLevel('TKP', 12)); } },
  twk: { name: 'Fokus TWK', desc: '30 soal TWK dalam 27 menit.', min: 27, build: function () { return pickLevel('TWK', 30); } },
  tiu: { name: 'Fokus TIU', desc: '35 soal TIU dalam 35 menit.', min: 35, build: function () { return pickLevel('TIU', 35); } },
  tkp: { name: 'Fokus TKP', desc: '45 soal TKP dalam 38 menit.', min: 38, build: function () { return pickLevel('TKP', 45); } }
};
function pickLevel(s, n) {
  var pool = shuffle(ofSub(s).slice());
  if (s === 'TKP' || pool.length <= n) return pool.slice(0, n).map(id);
  var want = { 1: Math.round(n * 0.2), 3: Math.round(n * 0.3) }; want[2] = n - want[1] - want[3];
  var out = [], rest = [];
  pool.forEach(function (q) { if (want[q.lv] > 0) { out.push(q); want[q.lv]--; } else rest.push(q); });
  while (out.length < n && rest.length) out.push(rest.shift());
  return shuffle(out).map(id);
}
function id(q) { return q.id; }

/* ===================== STATE DAN PENYIMPANAN ===================== */
var D = { ans: {}, time: {}, flag: {}, wrong: {}, hist: [], prof: null, berkas: {}, theme: 'auto', sim: null };
var S = { view: 'beranda', sub: 'TWK', topic: 'Semua', lvl: 0, filter: 'semua', list: [], idx: 0, order: {}, msub: 'TWK', confirm: '', qStart: 0, rv: 'semua', review: null, fq: '', fk: 'Semua', fmode: 'sscasn', resIdx: -1, pmode: 'peta', pq: '', pk: 'Semua', pd: false, psort: 'rasio' };
function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in d) D[k] = d[k]; } catch (e) {} }
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
function prof() {
  if (!D.prof) D.prof = { nama: 'Muhamad Ivan Fadilah', s1: 'S-1 Sistem Informasi', ipk1: 3.78, s2: 'S-2 Sistem Informasi', ipk2: 3.66, usia: '', toefl: '', hr: true, jalur: 'umum', domisili: 'Jawa Barat' };
  return D.prof;
}

/* ===================== UTIL ===================== */
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function nf(n) { return Number(n).toLocaleString('id-ID'); }
function nOpt(q) { return (q.of || q.o).length; }
function order(q) { if (!S.order[q.id]) { var a = []; for (var i = 0; i < nOpt(q); i++) a.push(i); S.order[q.id] = shuffle(a); } return S.order[q.id]; }
function points(q, c) { if (c == null) return 0; return q.s === 'TKP' ? q.o[c][1] : (c === q.a ? 5 : 0); }
function isRight(q, c) { return c != null && (q.s === 'TKP' ? q.o[c][1] >= 4 : c === q.a); }
function bestIdx(q) { if (q.s !== 'TKP') return q.a; for (var i = 0; i < q.o.length; i++) if (q.o[i][1] === 5) return i; return 0; }
function scale(s, got, max) { return Math.round(got / max * SUBS[s].max); }
function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }
function day(d) { return new Date(d + 'T00:00:00+07:00'); }
function tgl(d) { return day(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
function topics(s) { var t = {}; ofSub(s).forEach(function (q) { t[q.topic] = 1; }); return Object.keys(t).sort(); }

/* Catat hasil menjawab untuk statistik dan antrean soal salah */
function record(q, c, sec) {
  D.time[q.id] = Math.round(sec);
  var ok = isRight(q, c);
  if (!ok) D.wrong[q.id] = { streak: 0, at: Date.now() };
  else if (D.wrong[q.id]) { D.wrong[q.id].streak++; if (D.wrong[q.id].streak >= 2) delete D.wrong[q.id]; }
}
function wrongCount() { return Object.keys(D.wrong).filter(function (k) { return BYID[k]; }).length; }

/* ===================== GAMBAR FIGURAL ===================== */
var CORNER = [[20, 20], [44, 20], [44, 44], [20, 44]];
function fig(sp) {
  var s = '';
  sp.forEach(function (p) {
    var k = p[0];
    if (k === 'p') {
      var n = p[1], r = p[2], rot = p[3] || 0, f = p[4] ? 'ff' : 'fn', cx = p[5] == null ? 32 : p[5], cy = p[6] == null ? 32 : p[6];
      if (!n) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="' + f + '"/>';
      else { var pts = []; for (var i = 0; i < n; i++) { var a = (-90 + rot + i * 360 / n) * Math.PI / 180; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } s += '<polygon points="' + pts.join(' ') + '" class="' + f + '"/>'; }
    } else if (k === 'a') {
      var cy2 = p[2] || 32;
      s += '<g transform="rotate(' + p[1] + ' 32 ' + cy2 + ')"><line x1="32" y1="' + (cy2 + 16) + '" x2="32" y2="' + (cy2 - 10) + '" class="fn"/><polygon points="32,' + (cy2 - 19) + ' 25,' + (cy2 - 8) + ' 39,' + (cy2 - 8) + '" class="ff"/></g>';
    } else if (k === 'd') {
      var nd = p[1], y = p[2], gap = nd > 5 ? 7 : 8, x0 = 32 - (nd - 1) * gap / 2;
      for (var j = 0; j < nd; j++) s += '<circle cx="' + (x0 + j * gap) + '" cy="' + y + '" r="2.6" class="ff"/>';
    } else if (k === 'c') {
      var c = CORNER[p[1]]; s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="5" class="' + (p[2] ? 'ff' : 'fn') + '"/>';
    } else if (k === 't') {
      var nt = p[1], xt = 32 - (nt - 1) * 7 / 2;
      for (var m = 0; m < nt; m++) s += '<line x1="' + (xt + m * 7) + '" y1="50" x2="' + (xt + m * 7) + '" y2="60" class="fn"/>';
    }
  });
  return '<svg viewBox="0 0 64 64" class="fig" aria-hidden="true">' + s + '</svg>';
}

/* ===================== RENDER SOAL ===================== */
function renderQ(q, chosen, reveal, num, total, extra) {
  var ord = order(q), h = '<article class="card q"><div class="meta"><span>Soal ' + num + ' dari ' + total + '</span><span class="pill">' + q.s + '</span><span class="pill">' + esc(q.topic) + '</span>' + (q.lv ? '<span class="pill lv' + q.lv + '">' + LV[q.lv] + '</span>' : '') + (D.flag[q.id] ? '<span class="pill lv2">Ditandai</span>' : '') + (extra || '') + '</div><div class="qt">' + q.q + '</div>';
  if (q.stem) {
    if (q.stem.k === 'mat') {
      h += '<div class="stem mat" role="img" aria-label="Matriks gambar 3 kali 3">';
      q.stem.f.forEach(function (f) { h += '<div class="cell">' + fig(f) + '</div>'; });
      h += '<div class="cell ask">?</div></div>';
    } else {
      h += '<div class="stem" role="img" aria-label="Rangkaian gambar soal">';
      q.stem.f.forEach(function (f, i) { h += '<div class="cell">' + fig(f) + '</div>'; if (q.stem.k === 'ana') h += '<span class="sep">' + (i === 1 ? '=' : ':') + '</span>'; });
      h += '<div class="cell ask">?</div></div>';
    }
  }
  h += '<div class="opts' + (q.of ? ' figopts' : '') + '">';
  ord.forEach(function (oi, pos) {
    var L = 'ABCDE'.charAt(pos), cls = 'opt';
    if (chosen === oi) cls += ' sel';
    if (reveal) { if (q.s === 'TKP') cls += ' sc' + q.o[oi][1]; else if (oi === q.a) cls += ' ok'; else if (chosen === oi) cls += ' no'; }
    var body = q.of ? fig(q.of[oi]) : (q.s === 'TKP' ? q.o[oi][0] : q.o[oi]);
    h += '<button class="' + cls + '" data-opt="' + oi + '"' + (reveal ? ' disabled' : '') + (q.of ? ' aria-label="Pilihan gambar ' + L + '"' : '') + '><b>' + L + '</b><span>' + body + '</span>' + (reveal && q.s === 'TKP' ? '<em>Skor ' + q.o[oi][1] + '</em>' : '') + '</button>';
  });
  h += '</div>';
  if (reveal) {
    var v, c = '';
    if (q.s === 'TKP') { var sc = chosen == null ? 0 : q.o[chosen][1]; v = chosen == null ? 'Tidak dijawab, skor 0.' : 'Skor kamu ' + sc + ' dari 5.'; c = sc === 5 ? ' good' : sc < 3 ? ' bad' : ''; }
    else { var LA = 'ABCDE'.charAt(ord.indexOf(q.a)); if (chosen === q.a) { v = 'Benar. Jawabannya ' + LA + '.'; c = ' good'; } else { v = (chosen == null ? 'Tidak dijawab.' : 'Belum tepat.') + ' Jawaban yang benar ' + LA + '.'; c = ' bad'; } }
    var t = D.time[q.id], tip = '';
    if (t != null) tip = '<div class="tip">Waktu menjawab ' + t + ' detik' + (t > LAMBAT ? ', lebih lama dari rata-rata ' + LAMBAT + ' detik per soal.' : '.') + '</div>';
    h += '<div class="fb' + c + '"><strong>' + v + '</strong>' + q.e + tip + '</div>';
  }
  return h + '</article>';
}

/* ===================== BERANDA ===================== */
function subStats(s) {
  var qs = ofSub(s), done = 0, pts = 0, ok = 0;
  qs.forEach(function (q) { var c = D.ans[q.id]; if (c != null) { done++; pts += points(q, c); if (isRight(q, c)) ok++; } });
  return { n: qs.length, done: done, pts: pts, ok: ok };
}
function daysLeft(d) { return Math.ceil((day(d) - new Date()) / 86400000); }
function viewBeranda() {
  var p = prof(), reg = JADWAL[1], skd = JADWAL[7], left = daysLeft(reg[2]) + 1, skdLeft = daysLeft(skd[1]);
  var h = '<h2>Halo, ' + esc((p.nama || 'pejuang NIP').split(' ')[1] || p.nama) + '. Siap latihan SKD hari ini?</h2>';
  if (left > 0) h += '<div class="notice"><strong>Pendaftaran CPNS 2026 sedang dibuka sampai ' + tgl(reg[2]) + '.</strong> Sisa ' + left + ' hari. SKD dijadwalkan ' + tgl(skd[1]) + ' sampai ' + tgl(skd[2]) + (skdLeft > 0 ? ', sekitar ' + skdLeft + ' hari lagi' : '') + '. <a href="#cari">Cari formasi</a>, <a href="#persaingan">peta persaingan</a> atau <a href="#rasio">rasio pelamar</a>.</div>';
  if (window.FD) h += '<div class="grid two" style="margin-top:12px"><a class="card linkcard" href="#cari"><div class="muted"><small>Formasi SSCASN</small></div><div class="kpi">' + FD.meta.kebutuhan.toLocaleString('id-ID') + '</div><small class="muted">kebutuhan di ' + FD.ins.length + ' instansi. Filter per SKB, wilayah, syarat, dan rasio.</small></a><a class="card linkcard" href="#instansi"><div class="muted"><small>Persaingan per instansi</small></div><div class="kpi">' + FD.ins.filter(function (x) { return x.bkn; }).length + ' instansi</div><small class="muted">Kuota, pelamar, submit, dan pelamar per kursi.</small></a></div>';
  else if (skdLeft > 0) h += '<div class="notice">SKD dijadwalkan mulai ' + tgl(skd[1]) + ', sekitar ' + skdLeft + ' hari lagi.</div>';
  var last = D.hist[D.hist.length - 1];
  h += '<div class="grid two" style="margin-top:12px">';
  h += '<div class="card"><div class="muted"><small>Bank soal</small></div><div class="kpi">' + BANK.length + ' soal</div><small class="muted">' + ofSub('TWK').length + ' TWK, ' + ofSub('TIU').length + ' TIU, ' + ofSub('TKP').length + ' TKP, termasuk ' + BANK.filter(function (q) { return q.of; }).length + ' soal figural bergambar</small></div>';
  h += '<div class="card"><div class="muted"><small>Try out terakhir</small></div>' + (last ? '<div class="kpi">' + last.total + ' / 550</div><small class="muted">' + esc(last.name) + ', ' + new Date(last.at).toLocaleDateString('id-ID') + '</small>' : '<div class="kpi">Belum ada</div><small class="muted">Mulai dari Try Out 1 untuk mengukur titik awal.</small>') + '</div>';
  h += '</div><h3>Progres per subtes</h3><div class="grid">';
  SUBL.forEach(function (s) {
    var st = subStats(s), pct = st.n ? Math.round(st.done / st.n * 100) : 0, info;
    if (!st.done) info = 'Belum dikerjakan';
    else if (s === 'TKP') info = 'Rata-rata skor ' + (st.pts / st.done).toFixed(1).replace('.', ',') + ' dari 5';
    else info = st.ok + ' benar dari ' + st.done + ' dijawab (' + Math.round(st.ok / st.done * 100) + '%)';
    h += '<div class="card stack"><div class="spread"><strong>' + s + ' <small class="muted">' + SUBS[s].name + '</small></strong><span>' + st.done + '/' + st.n + '</span></div><div class="track"><i style="width:' + pct + '%"></i></div><div class="spread"><small class="muted">' + info + '</small><span class="row"><button class="btn ghost sm" data-msub="' + s + '" data-go="materi">Materi</button><button class="btn sm" data-sub="' + s + '">Latihan</button></span></div></div>';
  });
  h += '</div><h3>Alur belajar yang disarankan</h3><div class="card"><ol class="plain"><li>Baca <a href="#materi">rangkuman materi</a> satu subtes.</li><li>Kerjakan latihan subtes itu dan baca pembahasannya.</li><li>Ulangi <a href="#review">soal salah</a> sampai benar dua kali berturut-turut.</li><li>Kerjakan <a href="#tryout">try out</a> 110 soal dalam 100 menit, lalu lihat soal yang lambat.</li><li>Cocokkan profilmu dengan <a href="#formasi">formasi 2026</a> sebelum pendaftaran ditutup.</li></ol></div>';
  h += '<h3>Aturan SKD 2026</h3><div class="card tablewrap"><table><thead><tr><th>Subtes</th><th class="num">Soal</th><th class="num">Nilai maks</th><th class="num">Ambang umum</th></tr></thead><tbody>' + SUBL.map(function (s) { return '<tr><td>' + s + '</td><td class="num">' + SUBS[s].n + '</td><td class="num">' + SUBS[s].max + '</td><td class="num">' + SUBS[s].pg + '</td></tr>'; }).join('') + '</tbody></table><p class="muted" style="margin-top:8px"><small>110 soal dalam 100 menit. TWK dan TIU: benar 5, salah atau kosong 0. TKP: skor 1 sampai 5. Ambang batas mengikuti Kepmenpan RB 674/2026 sebagaimana dikutip pengumuman Kejaksaan RI. SKD berbobot 40% dari nilai akhir.</small></p></div>';
  h += '<footer><p>Soal disusun baru mengikuti kisi-kisi resmi, bukan soal asli CAT. Skor TKP adalah perkiraan karena kunci resminya tidak dipublikasikan. Kemajuan tersimpan di peramban perangkat ini.</p></footer>';
  return h;
}

/* ===================== MATERI ===================== */
function viewMateri() {
  var M = MATERI[S.msub], h = '<div class="seg" role="group" aria-label="Pilih subtes">';
  SUBL.forEach(function (s) { h += '<button class="chip" data-msub="' + s + '" aria-pressed="' + (S.msub === s) + '">' + s + ' (' + MATERI[s].bab.length + ' bab)</button>'; });
  h += '</div><h2>Rangkuman ' + S.msub + ': ' + SUBS[S.msub].name + '</h2><p class="muted">' + M.intro + '</p>';
  M.bab.forEach(function (b, i) {
    var t = BANK.filter(function (q) { return q.s === S.msub && b[0].toLowerCase().indexOf(q.topic.toLowerCase().split(' ')[0]) >= 0; }).length;
    h += '<details class="card bab"' + (i === 0 ? ' open' : '') + '><summary>' + (i + 1) + '. ' + b[0] + '</summary><div class="babisi">' + b[1] + '</div></details>';
  });
  h += '<div class="row" style="margin-top:16px"><button class="btn" data-sub="' + S.msub + '">Lanjut latihan ' + S.msub + '</button><button class="btn ghost" data-go="tryout">Ke try out</button></div>';
  return h;
}

/* ===================== LATIHAN ===================== */
function buildList() {
  var l = ofSub(S.sub).slice().sort(byLevel).filter(function (q) {
    var c = D.ans[q.id];
    if (S.topic !== 'Semua' && q.topic !== S.topic) return false;
    if (S.lvl && q.lv !== S.lvl) return false;
    if (S.filter === 'belum') return c == null;
    if (S.filter === 'salah') return c != null && !isRight(q, c);
    if (S.filter === 'tanda') return !!D.flag[q.id];
    return true;
  });
  S.list = l.map(id); S.idx = 0;
}
function viewLatihan() {
  var h = '<div class="seg" role="group" aria-label="Pilih subtes">';
  SUBL.forEach(function (s) { h += '<button class="chip" data-sub="' + s + '" aria-pressed="' + (S.sub === s) + '">' + s + ' (' + ofSub(s).length + ')</button>'; });
  h += '</div><div class="form" style="margin:4px 0 6px"><div class="field"><label for="sel-topic">Topik</label><select id="sel-topic" data-sel="topic">' + ['Semua'].concat(topics(S.sub)).map(function (t) { var n = t === 'Semua' ? ofSub(S.sub).length : ofSub(S.sub).filter(function (q) { return q.topic === t; }).length; return '<option value="' + esc(t) + '"' + (S.topic === t ? ' selected' : '') + '>' + esc(t === 'Semua' ? 'Semua topik' : t) + ' (' + n + ')</option>'; }).join('') + '</select></div>';
  if (S.sub !== 'TKP') h += '<div class="field"><label for="sel-lvl">Tingkat kesulitan</label><select id="sel-lvl" data-sel="lvl">' + [[0, 'Semua tingkat'], [1, 'Mudah'], [2, 'Sedang'], [3, 'Sulit']].map(function (x) { return '<option value="' + x[0] + '"' + (S.lvl === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>';
  h += '</div><div class="seg" role="group" aria-label="Saring" style="margin-top:0">';
  [['semua', 'Semua'], ['belum', 'Belum dijawab'], ['salah', S.sub === 'TKP' ? 'Skor di bawah 4' : 'Salah'], ['tanda', 'Ditandai']].forEach(function (f) { h += '<button class="chip" data-filter="' + f[0] + '" aria-pressed="' + (S.filter === f[0]) + '">' + f[1] + '</button>'; });
  h += '</div>';
  var st = subStats(S.sub);
  h += '<p class="muted" style="margin:4px 0 0"><small>Terjawab ' + st.done + ' dari ' + st.n + (st.done ? (S.sub === 'TKP' ? ', rata-rata skor ' + (st.pts / st.done).toFixed(1).replace('.', ',') : ', benar ' + st.ok) : '') + '.</small></p>';
  if (!S.list.length) return h + '<div class="card q"><p style="margin:0">Tidak ada soal pada saringan ini. Pilih saringan lain.</p></div>';
  var q = BYID[S.list[S.idx]], c = D.ans[q.id];
  if (c == null) S.qStart = Date.now();
  h += renderQ(q, c == null ? null : c, c != null, S.idx + 1, S.list.length);
  h += '<div class="navrow"><button class="btn ghost" data-act="prev"' + (S.idx === 0 ? ' disabled' : '') + '>Sebelumnya</button><button class="btn ghost" data-act="flag">' + (D.flag[q.id] ? 'Hapus tanda' : 'Tandai') + '</button>' + (c != null ? '<button class="btn ghost" data-act="retry">Ulangi soal</button>' : '') + '<button class="btn" data-act="next"' + (S.idx >= S.list.length - 1 ? ' disabled' : '') + '>Berikutnya</button></div>';
  h += '<div class="row" style="margin-top:18px"><button class="btn warn sm" data-act="resetsub">' + (S.confirm === 'sub' ? 'Ketuk lagi untuk mengulang semua soal ' + S.sub : 'Ulangi semua soal ' + S.sub) + '</button></div>';
  return h;
}

/* ===================== REVIEW (soal salah dan statistik) ===================== */
function viewReview() {
  var ids = Object.keys(D.wrong).filter(function (k) { return BYID[k]; });
  var h = '<h2>Soal salah dan statistik</h2>';
  h += '<div class="card"><div class="spread"><div><strong>' + ids.length + ' soal perlu diulang</strong><br><small class="muted">Soal keluar dari daftar setelah dijawab benar dua kali berturut-turut. Untuk TKP, skor 4 atau 5 dihitung benar.</small></div>' + (ids.length ? '<button class="btn" data-act="rvstart">Mulai ulangi</button>' : '') + '</div></div>';
  if (S.review) {
    var r = S.review;
    if (r.i >= r.ids.length) { h += '<div class="card q"><p><strong>Putaran selesai.</strong> ' + r.ok + ' dari ' + r.ids.length + ' soal dijawab benar.</p><button class="btn" data-act="rvstart">Putaran berikutnya</button></div>'; }
    else {
      var q = BYID[r.ids[r.i]], c = r.ans;
      if (c == null) S.qStart = Date.now();
      var w = D.wrong[q.id];
      h += renderQ(q, c, c != null, r.i + 1, r.ids.length, w ? '<span class="pill">Benar berturut ' + w.streak + '/2</span>' : '<span class="pill lv1">Sudah lulus</span>');
      if (c != null) h += '<div class="navrow"><span></span><button class="btn" data-act="rvnext">Berikutnya</button></div>';
    }
  }
  /* statistik per topik */
  var agg = {};
  BANK.forEach(function (q) { var c = D.ans[q.id]; if (c == null) return; var k = q.s + ' · ' + q.topic; agg[k] = agg[k] || { n: 0, ok: 0, t: 0, tn: 0 }; agg[k].n++; if (isRight(q, c)) agg[k].ok++; if (D.time[q.id] != null) { agg[k].t += D.time[q.id]; agg[k].tn++; } });
  var rows = Object.keys(agg).map(function (k) { var a = agg[k]; return [k, a.n, Math.round(a.ok / a.n * 100), a.tn ? Math.round(a.t / a.tn) : null]; }).sort(function (a, b) { return a[2] - b[2]; });
  h += '<h3>Ketepatan per topik</h3>';
  if (!rows.length) h += '<p class="muted">Belum ada data. Kerjakan latihan dulu.</p>';
  else h += '<div class="card tablewrap"><table><thead><tr><th>Topik</th><th class="num">Dijawab</th><th>Benar</th><th class="num">Rata-rata waktu</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + r[1] + '</td><td><div class="row" style="flex-wrap:nowrap"><div class="track ' + (r[2] >= 70 ? 'good' : r[2] < 50 ? 'bad' : '') + '" style="flex:1;min-width:60px"><i style="width:' + r[2] + '%"></i></div><small>' + r[2] + '%</small></div></td><td class="num">' + (r[3] == null ? '-' : r[3] + ' dtk' + (r[3] > LAMBAT ? ' <span class="tag bad">lambat</span>' : '')) + '</td></tr>'; }).join('') + '</tbody></table><p class="muted" style="margin-top:8px"><small>Topik diurutkan dari yang paling lemah. Fokuskan belajar pada baris teratas.</small></p></div>';
  h += '<h3>Riwayat try out</h3>';
  if (!D.hist.length) h += '<p class="muted">Belum ada riwayat try out.</p>';
  else {
    h += '<div class="card">' + spark(D.hist.map(function (x) { return x.total; })) + '</div><div class="card tablewrap" style="margin-top:12px"><table><thead><tr><th>Tanggal</th><th>Paket</th><th class="num">TWK</th><th class="num">TIU</th><th class="num">TKP</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>';
    D.hist.slice().reverse().forEach(function (x) { h += '<tr><td>' + new Date(x.at).toLocaleDateString('id-ID') + '</td><td>' + esc(x.name) + '</td><td class="num">' + x.TWK + '</td><td class="num">' + x.TIU + '</td><td class="num">' + x.TKP + '</td><td class="num"><strong>' + x.total + '</strong></td><td><span class="tag ' + (x.lulus ? 'good' : 'bad') + '">' + (x.lulus ? 'Lewat ambang' : 'Belum') + '</span></td></tr>'; });
    h += '</tbody></table></div>';
  }
  h += '<div class="row" style="margin-top:18px"><button class="btn warn sm" data-act="resetall">' + (S.confirm === 'all' ? 'Ketuk lagi untuk menghapus semua data latihan' : 'Hapus semua data latihan') + '</button></div>';
  return h;
}
function spark(vals) {
  var W = 600, H = 120, pad = 28, max = 550, min = 0, n = vals.length;
  var x = function (i) { return n === 1 ? W / 2 : pad + i * (W - pad * 2) / (n - 1); }, y = function (v) { return H - 16 - (v - min) / (max - min) * (H - 30); };
  var pts = vals.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); });
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="spark" role="img" aria-label="Grafik total nilai try out">';
  [0, 311, 550].forEach(function (g) { s += '<line class="' + (g === 311 ? 'pg' : 'gl') + '" x1="' + pad + '" x2="' + (W - pad) + '" y1="' + y(g) + '" y2="' + y(g) + '"/><text x="0" y="' + (y(g) + 3) + '">' + g + '</text>'; });
  if (n > 1) s += '<polygon class="ar" points="' + x(0) + ',' + y(0) + ' ' + pts.join(' ') + ' ' + x(n - 1) + ',' + y(0) + '"/><polyline class="ln" points="' + pts.join(' ') + '"/>';
  vals.forEach(function (v, i) { s += '<circle class="pt" cx="' + x(i) + '" cy="' + y(v) + '" r="' + (i === n - 1 ? 5 : 3) + '"/>'; });
  s += '<text x="' + (W - pad) + '" y="' + (y(311) - 4) + '" text-anchor="end">311 = 65 + 80 + 166</text></svg>';
  return '<small class="muted">Total nilai per try out (maksimal 550)</small>' + s;
}

/* ===================== TRY OUT ===================== */
var T = null;
function simStart(mode) {
  var ids = MODES[mode].build(), ord = {};
  ids.forEach(function (i) { delete S.order[i]; ord[i] = order(BYID[i]); });
  D.sim = { mode: mode, ids: ids, ans: {}, t: {}, flag: {}, i: 0, end: Date.now() + MODES[mode].min * 60000, done: false, order: ord };
  S.qStart = Date.now(); S.resIdx = -1; S.rv = 'semua'; save(); startTimer();
}
function startTimer() { if (T) clearInterval(T); T = setInterval(tick, 1000); }
function simScore(sm) {
  var r = {};
  SUBL.forEach(function (s) { r[s] = { n: 0, got: 0, max: 0, ok: 0 }; });
  sm.ids.forEach(function (i) { var q = BYID[i], x = r[q.s]; x.n++; x.max += 5; x.got += points(q, sm.ans[i]); if (isRight(q, sm.ans[i])) x.ok++; });
  return r;
}
function simEnd() {
  var sm = D.sim; if (!sm || sm.done) return;
  addTime(); sm.done = true;
  var r = simScore(sm), o = { at: Date.now(), name: MODES[sm.mode].name, mode: sm.mode };
  SUBL.forEach(function (s) { o[s] = r[s].max ? scale(s, r[s].got, r[s].max) : 0; });
  o.total = o.TWK + o.TIU + o.TKP;
  o.lulus = AMBANG[prof().jalur || 'umum'].cek(o);
  sm.ids.forEach(function (i) { var q = BYID[i]; record(q, sm.ans[i], sm.t[i] || 0); D.ans[i] = D.ans[i] != null ? D.ans[i] : sm.ans[i]; });
  if (sm.ids.length >= 30) D.hist.push(o);
  if (T) { clearInterval(T); T = null; }
  S.confirm = ''; save();
}
function addTime() { var sm = D.sim; if (!sm || sm.done || !S.qStart) return; var id0 = sm.ids[sm.i]; sm.t[id0] = (sm.t[id0] || 0) + (Date.now() - S.qStart) / 1000; S.qStart = Date.now(); }
function tick() {
  var el = document.getElementById('timer'); if (!el) return;
  var sm = D.sim;
  if (!sm || sm.done) { el.textContent = ''; return; }
  var left = Math.max(0, Math.round((sm.end - Date.now()) / 1000));
  el.textContent = 'Sisa ' + fmtTime(left);
  if (left <= 0) { simEnd(); if (S.view === 'tryout') render(true); }
}
function viewTryout() {
  var sm = D.sim, h;
  if (!sm) {
    h = '<h2>Try out SKD</h2><p class="muted">Kerjakan tanpa melihat pembahasan sampai selesai. Setelah itu kamu mendapat nilai skala asli, status ambang batas, kunci jawaban, pembahasan, dan daftar soal yang terlalu lama dikerjakan.</p><div class="grid">';
    ['to1', 'to2', 'to3', 'mini', 'twk', 'tiu', 'tkp'].forEach(function (k, i) {
      var m = MODES[k];
      h += '<div class="card"><div class="spread"><strong>' + m.name + '</strong><span class="tag' + (i < 3 ? '' : ' mid') + '">' + m.min + ' menit</span></div><p class="muted" style="margin:6px 0 10px"><small>' + m.desc + '</small></p><button class="btn' + (i < 3 ? '' : ' ghost') + ' sm" data-act="simstart" data-mode="' + k + '">Mulai</button></div>';
    });
    h += '</div><p class="muted" style="margin-top:12px"><small>Jawaban salah tidak mengurangi nilai, jadi jangan kosongkan soal. Jika halaman tertutup, try out yang berjalan bisa dilanjutkan di perangkat yang sama selama waktunya belum habis.</small></p>';
    return h;
  }
  var total = sm.ids.length, name = MODES[sm.mode].name;
  if (!sm.done) {
    var q = BYID[sm.ids[sm.i]], c = sm.ans[q.id], nd = Object.keys(sm.ans).length, empty = total - nd;
    h = '<p class="muted" style="margin:14px 0 0"><small>' + name + '. Terjawab ' + nd + ' dari ' + total + '.</small></p>' + renderQ(q, c == null ? null : c, false, sm.i + 1, total, sm.flag[q.id] ? '<span class="pill lv2">Ragu</span>' : '');
    h += '<div class="navrow"><button class="btn ghost" data-act="sprev"' + (sm.i === 0 ? ' disabled' : '') + '>Sebelumnya</button><button class="btn ghost" data-act="sflag">' + (sm.flag[q.id] ? 'Hapus ragu' : 'Tandai ragu') + '</button><button class="btn" data-act="snext"' + (sm.i >= total - 1 ? ' disabled' : '') + '>Berikutnya</button></div><div class="nums" aria-label="Nomor soal">';
    sm.ids.forEach(function (i, k) { h += '<button data-jump="' + k + '" class="' + (sm.ans[i] != null ? 'done' : '') + (sm.flag[i] ? ' flag' : '') + (k === sm.i ? ' cur' : '') + '">' + (k + 1) + '</button>'; });
    h += '</div><div class="row" style="margin-top:18px"><button class="btn warn" data-act="simend">' + (S.confirm === 'sim' ? (empty ? 'Masih ada ' + empty + ' soal kosong. Ketuk lagi untuk selesai' : 'Ketuk lagi untuk selesai') : 'Selesai dan lihat nilai') + '</button></div>';
    return h;
  }
  return viewHasil(sm);
}
function viewHasil(sm) {
  var r = simScore(sm), full = sm.ids.length === 110, sum = 0, p = prof(), n = {}, h, total = sm.ids.length;
  h = '<h2>Hasil ' + MODES[sm.mode].name + '</h2><div class="card tablewrap"><table><thead><tr><th>Subtes</th><th class="num">Benar</th><th class="num">' + (full ? 'Nilai' : 'Setara skala asli') + '</th><th class="num">Ambang</th><th>Status</th></tr></thead><tbody>';
  SUBL.forEach(function (s) {
    var x = r[s]; if (!x.n) { n[s] = 0; return; }
    var v = scale(s, x.got, x.max), ok = v >= SUBS[s].pg; n[s] = v; sum += v;
    h += '<tr><td>' + s + '</td><td class="num">' + (s === 'TKP' ? x.got + ' poin' : x.ok + '/' + x.n) + '</td><td class="num">' + v + ' / ' + SUBS[s].max + '</td><td class="num">' + SUBS[s].pg + '</td><td><span class="tag ' + (ok ? 'good' : 'bad') + '">' + (ok ? 'Lewat' : 'Belum') + '</span></td></tr>';
  });
  h += '<tr><td><strong>Total</strong></td><td></td><td class="num"><strong>' + sum + ' / 550</strong></td><td></td><td></td></tr></tbody></table></div>';
  if (r.TWK.n && r.TIU.n && r.TKP.n) {
    h += '<h3>Status per jenis formasi</h3><div class="card tablewrap"><table><tbody>';
    Object.keys(AMBANG).forEach(function (k) { var ok = AMBANG[k].cek(n); h += '<tr' + (k === p.jalur ? ' class="hl"' : '') + '><td>' + AMBANG[k].nama + (k === p.jalur ? ' <small class="muted">(jalurmu)</small>' : '') + '</td><td>' + AMBANG[k].aturan + '</td><td><span class="tag ' + (ok ? 'good' : 'bad') + '">' + (ok ? 'Lewat' : 'Belum') + '</span></td></tr>'; });
    h += '</tbody></table></div>';
  }
  /* soal lambat */
  var slow = sm.ids.filter(function (i) { return (sm.t[i] || 0) > LAMBAT; });
  var tt = sm.ids.reduce(function (a, i) { return a + (sm.t[i] || 0); }, 0);
  h += '<h3>Waktu</h3><div class="card"><p>Total waktu ' + fmtTime(tt) + ', rata-rata ' + Math.round(tt / total) + ' detik per soal. <strong>' + slow.length + ' soal</strong> dikerjakan lebih dari ' + LAMBAT + ' detik.</p>' + (slow.length ? '<p class="muted"><small>Nomor: ' + slow.map(function (i) { return sm.ids.indexOf(i) + 1; }).join(', ') + '. Latih tipe soal ini agar lebih cepat.</small></p>' : '') + '</div>';
  /* per topik */
  var tp = {};
  sm.ids.forEach(function (i) { var q = BYID[i], k = q.s + ' · ' + q.topic; tp[k] = tp[k] || [0, 0]; tp[k][1]++; if (isRight(q, sm.ans[i])) tp[k][0]++; });
  h += '<h3>Per topik</h3><div class="card tablewrap"><table><tbody>' + Object.keys(tp).sort(function (a, b) { return tp[a][0] / tp[a][1] - tp[b][0] / tp[b][1]; }).map(function (k) { var pc = Math.round(tp[k][0] / tp[k][1] * 100); return '<tr><td>' + esc(k) + '</td><td class="num">' + tp[k][0] + '/' + tp[k][1] + '</td><td style="width:40%"><div class="track ' + (pc >= 70 ? 'good' : pc < 50 ? 'bad' : '') + '"><i style="width:' + pc + '%"></i></div></td></tr>'; }).join('') + '</tbody></table></div>';
  h += '<div class="row" style="margin-top:14px"><button class="btn" data-act="simnew">Try out baru</button><button class="btn ghost" data-go="review">Ulangi soal salah</button></div>';
  /* kunci */
  h += '<h3>Kunci jawaban</h3><div class="nums">';
  sm.ids.forEach(function (i, k) { var q = BYID[i], ok = isRight(q, sm.ans[i]); h += '<button data-res="' + k + '" class="' + (ok ? 'r-ok' : 'r-no') + (S.resIdx === k ? ' cur' : '') + '" title="' + (ok ? 'Benar' : 'Salah') + '">' + (k + 1) + '</button>'; });
  h += '</div><div class="card tablewrap" style="margin-top:10px"><table><thead><tr><th>No</th><th>Subtes</th><th>Jawabanmu</th><th>Kunci</th><th class="num">Nilai</th><th class="num">Waktu</th></tr></thead><tbody>';
  sm.ids.forEach(function (i, k) { var q = BYID[i], o = sm.order[i] || order(q), c = sm.ans[i], key = bestIdx(q), pt = points(q, c), t = Math.round(sm.t[i] || 0); h += '<tr><td>' + (k + 1) + '</td><td>' + q.s + '</td><td>' + (c == null ? 'Kosong' : 'ABCDE'.charAt(o.indexOf(c))) + '</td><td>' + 'ABCDE'.charAt(o.indexOf(key)) + '</td><td class="num"><span class="tag ' + (pt === 5 ? 'good' : pt <= (q.s === 'TKP' ? 2 : 0) ? 'bad' : 'mid') + '">' + pt + '</span></td><td class="num">' + t + ' dtk' + (t > LAMBAT ? ' <span class="tag bad">lambat</span>' : '') + '</td></tr>'; });
  h += '</tbody></table></div>';
  /* pembahasan */
  h += '<h3>Pembahasan</h3><div class="seg">';
  [['semua', 'Semua'], ['salah', 'Hanya yang salah'], ['lambat', 'Hanya yang lambat'], ['ragu', 'Ditandai ragu']].forEach(function (f) { h += '<button class="chip" data-rv="' + f[0] + '" aria-pressed="' + (S.rv === f[0]) + '">' + f[1] + '</button>'; });
  h += '</div>';
  var shown = 0;
  sm.ids.forEach(function (i, k) {
    var q = BYID[i], c = sm.ans[i];
    if (S.rv === 'salah' && isRight(q, c)) return;
    if (S.rv === 'lambat' && !((sm.t[i] || 0) > LAMBAT)) return;
    if (S.rv === 'ragu' && !sm.flag[i]) return;
    if (S.resIdx >= 0 && S.resIdx !== k) return;
    shown++;
    var keep = D.time[i]; D.time[i] = Math.round(sm.t[i] || 0);
    h += '<div id="res-' + k + '">' + renderQ(q, c == null ? null : c, true, k + 1, total) + '</div>';
    D.time[i] = keep;
  });
  if (S.resIdx >= 0) h += '<div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="resall">Tampilkan semua pembahasan</button></div>';
  if (!shown) h += '<p class="muted">Tidak ada soal pada saringan ini.</p>';
  return h;
}

/* ===================== FORMASI ===================== */
var TI_RE = /komputer|informatika|teknologi informasi|sandiman|spbe/i;
function matchSscasn(row, p) {
  var jab = row[0], f = row[3], tot = f[0] + f[1] + f[2] + f[3], sc = 60, why = ['Menerima S-1 Sistem Informasi.'];
  if (TI_RE.test(jab)) { sc += 20; why.push('Tugasnya bidang TI, sesuai latar S1 dan S2 Sistem Informasi.'); }
  if (/sumber daya manusia|sdm/i.test(jab) && p.hr) { sc += 15; why.push('Sertifikat BNSP SDM relevan.'); }
  if (/pranata informasi diplomatik|pasar hasil perikanan|kelautan/i.test(jab)) { sc -= 10; }
  if (tot >= 100) { sc += 10; why.push('Kebutuhan besar (' + nf(tot) + ' orang).'); }
  if (/kejaksaan/i.test(row[1])) why.push('Wajib TOEFL PBT 450 atau setara saat mendaftar, tinggi badan minimal 160 cm untuk pria, dan tidak bertato.');
  if (/mahkamah agung/i.test(row[1])) why.push('Sertifikat TOEFL ITP 450 atau setara dibawa setelah lulus SKD.');
  var near = SSCASN_DEKAT.filter(function (d) { return SSCASN_S1SI[d[0]] === row; });
  if (near.length) { sc += 5; why.push('Ada penempatan di Jawa Barat atau Jakarta: ' + near.map(function (d) { return d[1]; }).slice(0, 4).join(', ') + (near.length > 4 ? ', dan lainnya' : '') + '.'); }
  if (p.jalur === 'cum' && !f[1]) why.push('Tidak ada kuota jalur cum laude di formasi ini.');
  sc = Math.max(0, Math.min(100, sc));
  return { sc: sc, lab: sc >= 85 ? 'Sangat cocok' : sc >= 70 ? 'Cocok' : 'Bisa dicoba', why: why, tot: tot };
}
function profileForm(p) {
  var h = '<div class="card"><div class="spread"><strong>Profil kamu</strong><small class="muted">Tersimpan di perangkat ini</small></div><div class="form" style="margin-top:10px">';
  h += fld('nama', 'Nama', '<input id="pf-nama" data-pf="nama" value="' + esc(p.nama) + '">');
  h += fld('s1', 'Prodi S1', '<input id="pf-s1" data-pf="s1" value="' + esc(p.s1) + '">');
  h += fld('ipk1', 'IPK S1', '<input id="pf-ipk1" data-pf="ipk1" inputmode="decimal" value="' + esc(p.ipk1) + '">');
  h += fld('s2', 'Prodi S2', '<input id="pf-s2" data-pf="s2" value="' + esc(p.s2) + '">');
  h += fld('ipk2', 'IPK S2', '<input id="pf-ipk2" data-pf="ipk2" inputmode="decimal" value="' + esc(p.ipk2) + '">');
  h += fld('usia', 'Usia saat mendaftar', '<input id="pf-usia" data-pf="usia" inputmode="numeric" placeholder="contoh: 27" value="' + esc(p.usia) + '">');
  h += fld('toefl', 'Skor TOEFL PBT/ITP', '<input id="pf-toefl" data-pf="toefl" inputmode="numeric" placeholder="belum ada" value="' + esc(p.toefl) + '">');
  h += fld('jalur', 'Jenis formasi', '<select id="pf-jalur" data-pf="jalur">' + Object.keys(AMBANG).map(function (k) { return '<option value="' + k + '"' + (p.jalur === k ? ' selected' : '') + '>' + AMBANG[k].nama + '</option>'; }).join('') + '</select>');
  h += '</div><label class="cb" style="margin-top:10px"><input type="checkbox" data-pf="hr"' + (p.hr ? ' checked' : '') + '> Punya sertifikat BNSP bidang SDM</label></div>';
  return h;
}
function fld(k, lab, inp) { return '<div class="field"><label for="pf-' + k + '">' + lab + '</label>' + inp + '</div>'; }
function checklist(p) {
  var it = [], usia = parseInt(p.usia, 10), toefl = parseInt(p.toefl, 10), ipk = parseFloat(String(p.ipk1).replace(',', '.'));
  it.push([!isNaN(ipk) && ipk >= 3, 'IPK S1 ' + (isNaN(ipk) ? 'belum diisi' : String(ipk).replace('.', ',')) + ' (Kejaksaan minimal 3,00 untuk formasi umum, Mahkamah Agung minimal 2,75)']);
  it.push([!isNaN(usia) && usia <= 35, isNaN(usia) ? 'Isi usia untuk mengecek batas 35 tahun' : 'Usia ' + usia + ' tahun, batas umum 35 tahun (Jaksa 24 tahun, Kemenkeu dan beberapa instansi lain 28 tahun)']);
  it.push([!isNaN(toefl) && toefl >= 450, isNaN(toefl) ? 'Belum punya sertifikat TOEFL. Kejaksaan dan Mahkamah Agung meminta minimal PBT/ITP 450 atau setara' : 'TOEFL ' + toefl + (toefl >= 450 ? ', memenuhi syarat 450' : ', di bawah syarat 450')]);
  it.push([true, 'Ijazah S1 dipakai untuk formasi S1. Ijazah S2 tidak bisa menggantikan ijazah S1 yang diminta']);
  return '<div class="card"><strong>Cek syarat cepat</strong><ul class="plain" style="margin-top:8px">' + it.map(function (x) { return '<li><span class="tag ' + (x[0] ? 'good' : 'bad') + '">' + (x[0] ? 'Siap' : 'Cek') + '</span> ' + x[1] + '</li>'; }).join('') + '</ul></div>';
}
function viewFormasi() {
  var p = prof(), h = '<h2>Formasi CPNS 2026 dan kecocokan profil</h2>';
  var reg = JADWAL[1], left = daysLeft(reg[2]) + 1;
  h += '<div class="notice info"><strong>' + (left > 0 ? 'Pendaftaran dibuka sampai ' + tgl(reg[2]) + ', sisa ' + left + ' hari.' : 'Pendaftaran sudah ditutup ' + tgl(reg[2]) + '.') + '</strong> Data formasi di bawah adalah salinan dari <a href="' + SSCASN_META.url + '" target="_blank" rel="noopener">halaman Daftar Formasi SSCASN</a> per ' + tgl(SSCASN_META.tanggal) + ' dan dari pengumuman resmi instansi. Instansi masih terus menambah formasi selama pendaftaran, jadi cek ulang di SSCASN sebelum memilih.</div>';
  h += '<div class="seg">';
  [['sscasn', 'Cocok untuk profilku'], ['instansi', 'Pengumuman instansi'], ['riwayat', 'Riwayat dan ambang']].forEach(function (x) { h += '<button class="chip" data-fmode="' + x[0] + '" aria-pressed="' + (S.fmode === x[0]) + '">' + x[1] + '</button>'; });
  h += '</div>';
  if (S.fmode === 'sscasn') {
    h += profileForm(p) + '<div style="margin-top:12px">' + checklist(p) + '</div>';
    var last = D.hist[D.hist.length - 1];
    h += '<div class="card" style="margin-top:12px"><strong>Kesiapan nilai SKD</strong><p style="margin:6px 0 0">' + (last ? 'Try out terakhir: TWK ' + last.TWK + ', TIU ' + last.TIU + ', TKP ' + last.TKP + ', total ' + last.total + '. ' + (AMBANG[p.jalur].cek(last) ? '<span class="tag good">Lewat ambang ' + AMBANG[p.jalur].nama + '</span>' : '<span class="tag bad">Belum lewat ambang ' + AMBANG[p.jalur].nama + '</span>') : 'Belum ada try out. Kerjakan try out penuh untuk melihat kesiapanmu.') + '</p><small class="muted">Ambang 2026 untuk jalurmu: ' + AMBANG[p.jalur].aturan + '.</small></div>';
    /* S2 */
    h += '<h3>Formasi untuk S-2 Sistem Informasi</h3><div class="notice">Ada ' + SSCASN_S2_LOKASI.length + ' lokasi untuk S-2 SI, termasuk 76 lokasi Dosen Asisten Ahli Kemenag. <button class="btn sm" data-go="persaingan" data-pmode-go="s2">Lihat semua di Persaingan</button></div>';
    SSCASN_S2SI.forEach(function (x) { h += '<div class="card"><div class="spread"><strong>' + x.jab + '</strong><span class="tag good">' + nf(x.f[0] + x.f[1]) + ' kebutuhan</span></div><p class="muted" style="margin:6px 0">' + x.ins + ', ' + x.lok + '</p><ul class="plain"><li>Umum ' + x.f[0] + ', lulusan terbaik ' + x.f[1] + '</li><li>Usia ' + x.usia + ', perkiraan gaji ' + x.gaji + '</li><li>Prodi: ' + x.prodi + '</li><li>Berkas: ' + x.berkas + '</li></ul></div>'; });
    /* S1 */
    var q = S.fq.toLowerCase(), list = SSCASN_S1SI.map(function (r) { return { r: r, m: matchSscasn(r, p) }; }).filter(function (x) { return !q || (x.r[0] + ' ' + x.r[1]).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return b.m.sc - a.m.sc || b.m.tot - a.m.tot; });
    var totAll = SSCASN_S1SI.reduce(function (a, r) { return a + r[3][0] + r[3][1] + r[3][2] + r[3][3]; }, 0);
    h += '<h3>Formasi untuk S-1 Sistem Informasi</h3><p class="muted"><small>' + SSCASN_S1SI.length + ' kombinasi jabatan dan instansi, ' + nf(totAll) + ' kebutuhan. Diurutkan dari yang paling cocok.</small></p>';
    h += '<input class="search" id="fq" type="search" placeholder="Cari jabatan atau instansi, misalnya Pranata Komputer" value="' + esc(S.fq) + '">';
    h += '<div class="grid" style="margin-top:10px">';
    list.forEach(function (x) {
      var r = x.r, m = x.m, f = r[3], c = m.sc >= 85 ? 'good' : m.sc >= 70 ? '' : 'mid';
      h += '<div class="card"><div class="spread"><strong>' + r[0] + '</strong><span class="tag ' + c + '">' + m.lab + '</span></div><p class="muted" style="margin:4px 0 8px">' + r[1] + ' · ' + nf(m.tot) + ' kebutuhan di ' + r[2] + ' lokasi</p><div class="track" style="margin-bottom:8px"><i style="width:' + m.sc + '%"></i></div><small>Umum ' + f[0] + (f[1] ? ', lulusan terbaik ' + f[1] : '') + (f[2] ? ', disabilitas ' + f[2] : '') + (f[3] ? ', Papua ' + f[3] : '') + '</small><ul class="plain" style="margin-top:6px">' + m.why.map(function (w) { return '<li><small>' + w + '</small></li>'; }).join('') + '</ul></div>';
    });
    h += '</div><p class="muted" style="margin-top:10px"><small>Skor kecocokan dihitung dari kesesuaian prodi, bidang tugas, jumlah kebutuhan, dan lokasi. Peluang lolos sebenarnya bergantung pada jumlah pelamar dan nilai SKD pesaing, yang baru terlihat setelah pendaftaran ditutup. Usia maksimal dan gaji berbeda per instansi, cek di detail formasi SSCASN.</small></p>';
  } else if (S.fmode === 'instansi') {
    var ks = ['Semua'], ins = {}; FORMASI.forEach(function (x) { if (ks.indexOf(x.kel) < 0) ks.push(x.kel); ins[x.ins] = (ins[x.ins] || 0) + x.f.reduce(function (a, b) { return a + (b || 0); }, 0); });
    h += '<p>Rincian lengkap dari dua pengumuman resmi 2026: Kejaksaan RI (' + nf(ins['Kejaksaan RI']) + ' formasi) dan Mahkamah Agung (' + nf(ins['Mahkamah Agung']) + ' formasi).</p><div class="seg">';
    ks.forEach(function (k) { h += '<button class="chip" data-fk="' + esc(k) + '" aria-pressed="' + (S.fk === k) + '">' + k + '</button>'; });
    h += '</div><div class="grid">';
    FORMASI.filter(function (x) { return S.fk === 'Semua' || x.kel === S.fk; }).forEach(function (x) {
      var tot = x.f.reduce(function (a, b) { return a + (b || 0); }, 0), si = x.prodi.some(function (pr) { return /sistem informasi/i.test(pr); });
      h += '<div class="card"><div class="spread"><strong>' + x.jab + '</strong><span class="tag">' + nf(tot) + '</span></div><p class="muted" style="margin:4px 0 8px">' + x.ins + ' · ' + x.jen + ' · ' + x.kel + (si ? ' · <span class="tag good">Menerima S-1 Sistem Informasi</span>' : '') + '</p><small>Umum ' + x.f[0] + (x.f[1] ? ', cum laude ' + x.f[1] : '') + (x.f[2] ? ', disabilitas ' + x.f[2] : '') + (x.f[3] ? ', Papua ' + x.f[3] : '') + '</small><ul class="plain" style="margin-top:6px"><li><small>Prodi: ' + x.prodi.join(', ') + '</small></li><li><small>Usia maksimal ' + x.usia + ' tahun' + (x.ipk ? ', IPK minimal ' + String(x.ipk.toFixed(2)).replace('.', ',') : '') + '</small></li>' + (x.toefl ? '<li><small>Bahasa Inggris: ' + x.toefl + '</small></li>' : '') + (x.extra ? '<li><small>' + x.extra + '</small></li>' : '') + (x.desk ? '<li><small>' + x.desk + '</small></li>' : '') + '</ul><small class="muted">Sumber: <a href="' + SUMBER[x.src].url + '" target="_blank" rel="noopener">' + SUMBER[x.src].nama + '</a></small></div>';
    });
    h += '</div>';
  } else {
    h += '<h3>Jumlah formasi nasional</h3><div class="card tablewrap"><table><thead><tr><th>Tahun</th><th>Jumlah</th><th>Keterangan</th></tr></thead><tbody>' + RIWAYAT.map(function (x) { return '<tr><td>' + x.th + '</td><td>' + x.total + '</td><td>' + x.ket + ' <small class="muted">Sumber: ' + x.src.map(function (s) { return '<a href="' + SUMBER[s].url + '" target="_blank" rel="noopener">' + SUMBER[s].nama + '</a>'; }).join(', ') + '</small></td></tr>'; }).join('') + '</tbody></table></div>';
    h += '<h3>Ambang batas SKD 2026</h3><div class="card tablewrap"><table><tbody>' + Object.keys(AMBANG).map(function (k) { return '<tr><td>' + AMBANG[k].nama + '</td><td>' + AMBANG[k].aturan + '</td></tr>'; }).join('') + '</tbody></table><p class="muted" style="margin-top:8px"><small>Kepmenpan RB 674/2026. Nilai SKD 2024 boleh dipakai ulang jika memakai NIK dan jenjang pendidikan yang sama dan memenuhi ambang 2026. Peserta yang memakai nilai 2024 tidak ikut SKD 2026.</small></p></div>';
    h += '<h3>Contoh jabatan 2024 yang menerima lulusan Sistem Informasi</h3><div class="card"><ul class="plain">' + CONTOH_2024.map(function (x) { return '<li><a href="' + x.url + '" target="_blank" rel="noopener">' + x.jab + '</a>: ' + x.ins + '</li>'; }).join('') + '</ul></div>';
  }
  return h;
}

/* ===================== ALAT ===================== */
function viewAlat() {
  var h = '<h2>Alat bantu</h2>';
  /* Kalkulator SKD */
  var k = S.calc || (S.calc = { twk: 16, tiu: 20, tkp: 175, skb: 70 });
  var nt = Math.min(30, +k.twk || 0) * 5, ni = Math.min(35, +k.tiu || 0) * 5, nk = Math.min(225, +k.tkp || 0), sum = nt + ni + nk, n = { TWK: nt, TIU: ni, TKP: nk };
  var akhir = sum / 550 * 100 * 0.4 + Math.min(100, +k.skb || 0) * 0.6;
  h += '<div class="card"><strong>Kalkulator nilai SKD</strong><div class="form" style="margin-top:10px">' +
    '<div class="field"><label for="c-twk">Jawaban benar TWK (dari 30)</label><input id="c-twk" data-calc="twk" inputmode="numeric" value="' + k.twk + '"></div>' +
    '<div class="field"><label for="c-tiu">Jawaban benar TIU (dari 35)</label><input id="c-tiu" data-calc="tiu" inputmode="numeric" value="' + k.tiu + '"></div>' +
    '<div class="field"><label for="c-tkp">Total poin TKP (45 sampai 225)</label><input id="c-tkp" data-calc="tkp" inputmode="numeric" value="' + k.tkp + '"></div>' +
    '<div class="field"><label for="c-skb">Perkiraan nilai SKB (0 sampai 100)</label><input id="c-skb" data-calc="skb" inputmode="numeric" value="' + k.skb + '"></div></div>' +
    '<div id="calc-out" style="margin-top:12px">' + calcOut(n, sum, akhir) + '</div></div>';
  /* Jadwal */
  var now = new Date();
  h += '<h3>Jadwal seleksi CPNS 2026</h3><div class="card"><ul class="tl">';
  JADWAL.forEach(function (j) { var a = day(j[1]), b = new Date(day(j[2]).getTime() + 86399000), st = now > b ? 'done' : now >= a ? 'now' : ''; h += '<li class="' + st + '"><span class="dot"></span><div><strong>' + j[0] + '</strong><br><small class="muted">' + tgl(j[1]) + ' sampai ' + tgl(j[2]) + (st === 'now' ? ' · sedang berlangsung' : '') + '</small></div></li>'; });
  h += '</ul><small class="muted">Sumber: surat Kepala BKN 7758/B-KS.04.01/SD/K/2026 sebagaimana dikutip pengumuman Kejaksaan RI dan Mahkamah Agung. Jadwal bisa berubah.</small></div>';
  /* Checklist */
  var done = BERKAS.filter(function (b) { return D.berkas[b[0]]; }).length;
  h += '<h3>Checklist berkas pendaftaran</h3><div class="card"><div class="spread"><small class="muted">' + done + ' dari ' + BERKAS.length + ' siap</small></div><div class="track" style="margin:8px 0 12px"><i style="width:' + Math.round(done / BERKAS.length * 100) + '%"></i></div>';
  BERKAS.forEach(function (b) { h += '<label class="cb" style="margin-bottom:8px"><input type="checkbox" data-berkas="' + b[0] + '"' + (D.berkas[b[0]] ? ' checked' : '') + '> <span>' + b[1] + '</span></label>'; });
  h += '</div>';
  /* Tips */
  h += '<h3>Strategi pada hari ujian</h3><div class="card"><ol class="plain"><li>Kerjakan TKP lebih dulu (sekitar 35 menit), lalu TWK (25 menit), lalu TIU (35 menit). Sisakan 5 menit untuk memastikan tidak ada soal kosong.</li><li>Soal yang membuatmu berpikir lebih dari 54 detik, tandai dan lewati dulu.</li><li>Bawa KTP asli dan kartu peserta, datang paling lambat 60 menit sebelum sesi.</li></ol></div>';
  return h;
}
function calcOut(n, sum, akhir) {
  return '<div class="tablewrap"><table><tbody><tr><td>TWK</td><td class="num">' + n.TWK + ' / 150</td><td><span class="tag ' + (n.TWK >= 65 ? 'good' : 'bad') + '">' + (n.TWK >= 65 ? 'Lewat' : 'Belum') + '</span></td></tr><tr><td>TIU</td><td class="num">' + n.TIU + ' / 175</td><td><span class="tag ' + (n.TIU >= 80 ? 'good' : 'bad') + '">' + (n.TIU >= 80 ? 'Lewat' : 'Belum') + '</span></td></tr><tr><td>TKP</td><td class="num">' + n.TKP + ' / 225</td><td><span class="tag ' + (n.TKP >= 166 ? 'good' : 'bad') + '">' + (n.TKP >= 166 ? 'Lewat' : 'Belum') + '</span></td></tr><tr><td><strong>Total SKD</strong></td><td class="num"><strong>' + sum + ' / 550</strong></td><td></td></tr><tr><td>Perkiraan nilai akhir</td><td class="num"><strong>' + akhir.toFixed(2).replace('.', ',') + '</strong></td><td><small class="muted">SKD 40% + SKB 60%</small></td></tr></tbody></table></div><p class="muted" style="margin-top:6px"><small>Perkiraan nilai akhir memakai rumus (total SKD / 550 × 100) × 40% + nilai SKB × 60%. Panselnas mengolah nilai resmi, dan sebagian instansi memakai SKB tambahan dengan bobot sendiri.</small></p>';
}

/* ===================== RENDER UTAMA ===================== */

/* ===================== PERSAINGAN ===================== */
function rasio(x, k) { return x.kuota ? x[k] / x.kuota : null; }
function rf(v) { return v == null ? '-' : v.toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 }); }
function level(v) { return v == null ? ['', 'Kuota belum pasti'] : v < 1 ? ['good', 'Sepi'] : v < 5 ? ['', 'Sedang'] : v < 15 ? ['mid', 'Ramai'] : ['bad', 'Sangat ramai']; }
function viewPersaingan() {
  var M = PERSAINGAN_META, reg = JADWAL[1], left = daysLeft(reg[2]) + 1;
  var h = '<h2>Peta persaingan CPNS 2026</h2><div class="notice info"><strong>Data pelamar BKN per ' + M.tglBkn + ':</strong> ' + nf(M.totalPelamar) + ' pelamar sudah memilih formasi dan ' + nf(M.totalSubmit) + ' sudah submit. Pendaftaran masih ' + (left > 0 ? 'berjalan ' + left + ' hari lagi' : 'ditutup') + ', jadi angka ini akan naik terus. Rasio dihitung per instansi, bukan per jabatan.</div>';
  h += '<div class="seg">';
  [['peta', 'Peta per instansi'], ['s2', 'Formasi S-2 SI (' + SSCASN_S2_LOKASI.length + ')'], ['s1', 'Formasi S-1 SI'], ['saran', 'Rekomendasi']].forEach(function (x) { h += '<button class="chip" data-pmode="' + x[0] + '" aria-pressed="' + (S.pmode === x[0]) + '">' + x[1] + '</button>'; });
  h += '</div>';
  if (S.pmode === 'peta') {
    var L = PERSAINGAN.slice().sort(function (a, b) {
      if (S.psort === 'pel') return b.pel - a.pel;
      var x = rasio(a, 'pel'), y = rasio(b, 'pel'); return (x == null) - (y == null) || x - y;
    });
    h += '<div class="row" style="margin:6px 0 10px"><label class="cb"><input type="checkbox" data-pdk="1"' + (S.pd ? ' checked' : '') + '> Hanya instansi yang punya formasi untuk S1/S2 Sistem Informasi</label><select data-psort="1"><option value="rasio"' + (S.psort === 'rasio' ? ' selected' : '') + '>Urut: paling sepi dulu</option><option value="pel"' + (S.psort === 'pel' ? ' selected' : '') + '>Urut: pelamar terbanyak</option></select></div>';
    h += '<div class="grid">';
    L.filter(function (x) { return !S.pd || x.si1 || x.si2; }).forEach(function (x) {
      var r = rasio(x, 'pel'), lv = level(r), si = (x.si1 ? 'S1 ' + nf(x.si1) : '') + (x.si1 && x.si2 ? ', ' : '') + (x.si2 ? 'S2 ' + nf(x.si2) : ''), w = r == null ? 0 : Math.min(100, r / 40 * 100);
      h += '<div class="card"><div class="spread"><strong>' + x.sk + '</strong><span class="tag ' + lv[0] + '">' + (r == null ? lv[1] : rf(r) + ' per kursi') + '</span></div><small class="muted">' + x.ins + '</small><div class="track" style="margin:8px 0"><i style="width:' + w + '%"></i></div><small>Pelamar ' + nf(x.pel) + ' · submit ' + nf(x.sub) + ' · kuota ' + (x.kuota ? nf(x.kuota) : 'belum pasti') + (r != null ? ' · ' + lv[1].toLowerCase() : '') + '</small><br><small>' + (si ? '<span class="tag good">Kursi untuk SI: ' + si + '</span>' : '<span class="muted">Tidak ada formasi untuk SI</span>') + '</small></div>';
    });
    h += '</div><p class="muted"><small>Kursi untuk SI = jumlah kebutuhan formasi yang menerima S-1 atau S-2 Sistem Informasi di SSCASN per ' + tgl(M.tglSscasn) + '. Pelamar per kursi di bawah 1 artinya pelamar masih lebih sedikit dari kuota. Kemenag baru mengumumkan formasinya 30 November, jadi pelamarnya masih sedikit. Sumber kuota: pengumuman resmi tiap instansi.</small></p>';
  } else if (S.pmode === 's2') {
    var q = S.pq.toLowerCase(), list = SSCASN_S2_LOKASI.filter(function (r) {
      return (S.pk === 'Semua' || (S.pk === 'Inti' && r.kat === 'Inti SI/TI') || (S.pk === 'Dekat' && r.dekat)) && (!q || (r.jab + ' ' + r.pt + ' ' + r.unit).toLowerCase().indexOf(q) >= 0);
    });
    var tot = list.reduce(function (a, r) { return a + r.n; }, 0);
    h += '<div class="notice"><strong>Ini yang baru: dosen Kemenag.</strong> Kemenag membuka 5.840 formasi dosen di 76 PTKN. Di SSCASN ada 76 lokasi Dosen Asisten Ahli yang menerima S-2 Sistem Informasi (311 kebutuhan), ditambah Widyaiswara Kemenkum. Syarat utama: ijazah S2 sesuai bidang, usia maksimal 35 tahun, prodi dan kampus terakreditasi saat lulus. Beberapa formasi meminta ijazah dan transkrip S1. Bobot nilai akhir SKD 40% dan SKB 60%. SKB berisi CAT, praktik dan wawancara moderasi beragama. Kebutuhan per lokasi biasanya dibagi dengan beberapa prodi lain, jadi tidak semuanya untuk lulusan SI.</div>';
    h += '<div class="seg">';
    [['Semua', 'Semua'], ['Inti', 'Prodi inti SI/TI'], ['Dekat', 'Jabar, Jakarta, Banten']].forEach(function (x) { h += '<button class="chip" data-pk="' + x[0] + '" aria-pressed="' + (S.pk === x[0]) + '">' + x[1] + '</button>'; });
    h += '</div><input class="search" id="pq" type="search" placeholder="Cari kampus atau prodi, misalnya Bandung atau Informatika" value="' + esc(S.pq) + '"><p class="muted"><small>' + list.length + ' lokasi, ' + nf(tot) + ' kebutuhan. Diurutkan dari yang paling cocok.</small></p><div class="grid">';
    list.forEach(function (r) {
      h += '<div class="card"><div class="spread"><strong>' + r.jab + '</strong><span class="tag ' + (r.sc >= 85 ? 'good' : r.sc >= 70 ? '' : 'mid') + '">' + r.n + ' kebutuhan</span></div><p style="margin:4px 0"><strong>' + esc(r.pt) + '</strong></p><p class="muted" style="margin:0 0 6px"><small>' + esc(r.unit) + '</small></p><small><span class="tag">' + r.kat + '</span> <span class="tag">' + r.jen + '</span>' + (r.dekat ? ' <span class="tag good">Dekat Bandung</span>' : '') + '</small><div class="track" style="margin-top:8px"><i style="width:' + r.sc + '%"></i></div><small class="muted">Skor kecocokan ' + r.sc + '</small></div>';
    });
    h += '</div>';
  } else if (S.pmode === 's1') {
    var by = {}; SSCASN_S1SI.forEach(function (r) { var t = r[3][0] + r[3][1] + r[3][2] + r[3][3]; by[r[1]] = (by[r[1]] || 0) + t; });
    h += '<p>' + SSCASN_S1SI.length + ' kombinasi jabatan dan instansi menerima S-1 Sistem Informasi, total ' + nf(SSCASN_S1SI.reduce(function (a, r) { return a + r[3][0] + r[3][1] + r[3][2] + r[3][3]; }, 0)) + ' kebutuhan. Daftar lengkap dengan skor kecocokan ada di menu <button class="btn ghost sm" data-go="formasi">Formasi 2026</button></p><div class="card tablewrap"><table><thead><tr><th>Jabatan</th><th>Instansi</th><th>Lokasi</th><th>Umum</th><th>Terbaik</th><th>Disabilitas</th><th>Papua</th></tr></thead><tbody>';
    SSCASN_S1SI.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3][0] + '</td><td>' + r[3][1] + '</td><td>' + r[3][2] + '</td><td>' + r[3][3] + '</td></tr>'; });
    h += '</tbody></table></div>';
  } else {
    h += saranHtml();
  }
  return h;
}
function saranHtml() {
  var it = [
    ['good', 'Pilihan 1: Dosen Asisten Ahli Kemenag', 'Memakai ijazah S2 Sistem Informasi-mu, dan di sinilah ijazah S2 paling dihargai. Kemenag punya kuota 5.840 dengan baru 2.101 pelamar per 1 Desember. Pilih lokasi dengan prodi inti SI/TI. Yang paling dekat: UIN Syarif Hidayatullah Jakarta (Sistem Informasi, 5) dan UIN Sultan Maulana Hasanuddin Banten (Informatika, 12). Ada juga UIN Sunan Gunung Djati Bandung, tapi untuk prodi Bisnis Digital (1) dan Manajemen Pendidikan Islam (4). Bersiaplah untuk SKB berbobot 60%: microteaching, wawancara, dan moderasi beragama.'],
    ['', 'Pilihan 2: PSTI Mahkamah Agung', 'Kuota besar (632 umum) dengan rasio instansi sekitar 4,5 pelamar per kursi. Pakai ijazah S1. TOEFL ITP 450 dibawa setelah SKD.'],
    ['', 'Alternatif S1 yang masih sepi: Kemendikdasmen', 'Per 1 Desember baru 475 pelamar untuk 3.187 kuota, karena formasinya baru muncul. Ada Penata Kelola Sistem dan TI (18 umum, sebagian di Pusat Data dan Teknologi Jakarta) dan Pengembang Teknologi Pembelajaran (9). Rasionya pasti naik, jadi pantau terus.'],
    ['mid', 'Hati-hati: Kemenkum, KemenHAM, BPK, BSSN', 'Rasionya 20 sampai 75 pelamar per kursi. Pranata Komputer Kemenkum (106 umum) tetap bisa dipilih, tapi kamu bersaing di instansi terpadat kedua.'],
    ['', 'Kejaksaan dan Kemlu', 'Sangat sepi karena TOEFL wajib ada saat mendaftar. Ini hanya realistis jika sertifikatmu keluar sebelum 21 Desember.'],
    ['', 'Ingat aturannya', 'Hanya satu instansi dan satu formasi, dan pilihan tidak bisa diubah setelah submit. Peluang akhir ditentukan oleh nilai SKD dan SKB, bukan hanya rasio.']
  ];
  return '<div class="grid">' + it.map(function (x) { return '<div class="card"><div class="spread"><strong>' + x[1] + '</strong><span class="tag ' + x[0] + '">' + (x[0] === 'good' ? 'Disarankan' : x[0] === 'mid' ? 'Ketat' : 'Catatan') + '</span></div><p style="margin:6px 0 0">' + x[2] + '</p></div>'; }).join('') + '</div>';
}

var VIEWS = { persaingan: viewPersaingan, beranda: viewBeranda, materi: viewMateri, latihan: viewLatihan, tryout: viewTryout, review: viewReview, formasi: viewFormasi, alat: viewAlat };
if (window.FX) for (var fxk in window.FX.views) VIEWS[fxk] = window.FX.views[fxk];
function render(top) {
  var mainEl = document.getElementById('main');
  mainEl.className = 'wrap' + (window.FX && window.FX.wide[S.view] ? ' wide' : '');
  mainEl.innerHTML = (VIEWS[S.view] || viewBeranda)();
  document.querySelectorAll('nav.tabs button').forEach(function (b) {
    if (b.dataset.go === S.view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    if (b.dataset.go === 'review') { var n = wrongCount(); b.innerHTML = 'Soal Salah' + (n ? '<span class="badge">' + n + '</span>' : ''); }
  });
  tick(); themeLabel();
  if (top) window.scrollTo(0, 0);
}
function go(v, keep) {
  if (!VIEWS[v]) v = 'beranda';
  if (S.view === 'tryout' && v !== 'tryout') addTime();
  S.view = v; S.confirm = '';
  if (v === 'latihan' && !keep) buildList();
  if (v === 'tryout' && D.sim && !D.sim.done) S.qStart = Date.now();
  try { if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); } catch (e) {}
  render(true);
}

/* ===================== TEMA ===================== */
function applyTheme() { var r = document.documentElement; if (D.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', D.theme); }
function themeLabel() { var b = document.getElementById('theme'); if (b) { b.textContent = { auto: 'Otomatis', light: 'Terang', dark: 'Gelap' }[D.theme]; b.setAttribute('aria-label', 'Ganti tema, sekarang ' + b.textContent); } }

/* ===================== INTERAKSI ===================== */
function onClick(ev) {
  var b = ev.target.closest('button'); if (!b) return;
  var d = b.dataset, act = d.act, sm = D.sim;
  if (b.id === 'theme') { D.theme = { auto: 'light', light: 'dark', dark: 'auto' }[D.theme]; applyTheme(); save(); themeLabel(); return; }
  if (d.msub && d.go) { S.msub = d.msub; go('materi'); return; }
  if (d.pmodeGo) S.pmode = d.pmodeGo;
  if (d.go) { go(d.go); return; }
  if (d.msub) { S.msub = d.msub; render(true); return; }
  if (d.sub) { S.sub = d.sub; S.topic = 'Semua'; S.lvl = 0; S.filter = 'semua'; go('latihan'); return; }
  if (d.topic) { S.topic = d.topic; buildList(); render(); return; }
  if (d.lvl != null) { S.lvl = +d.lvl; buildList(); render(); return; }
  if (d.filter) { S.filter = d.filter; S.confirm = ''; buildList(); render(); return; }
  if (d.fmode) { S.fmode = d.fmode; render(); return; }
  if (d.pmode) { S.pmode = d.pmode; render(); return; }
  if (d.pk) { S.pk = d.pk; render(); return; }
  if (d.fk) { S.fk = d.fk; render(); return; }
  if (d.rv) { S.rv = d.rv; S.resIdx = -1; render(); return; }
  if (d.res != null) { S.resIdx = +d.res; S.rv = 'semua'; render(); var el = document.getElementById('res-' + d.res); if (el) el.scrollIntoView({ block: 'start' }); return; }
  if (d.opt != null) {
    var oi = +d.opt, sec = (Date.now() - S.qStart) / 1000;
    if (S.view === 'tryout' && sm && !sm.done) { sm.ans[sm.ids[sm.i]] = oi; save(); }
    else if (S.view === 'latihan') { var qid = S.list[S.idx]; if (D.ans[qid] == null) { D.ans[qid] = oi; record(BYID[qid], oi, sec); save(); } }
    else if (S.view === 'review' && S.review && S.review.ans == null) { var rq = BYID[S.review.ids[S.review.i]]; S.review.ans = oi; if (isRight(rq, oi)) S.review.ok++; record(rq, oi, sec); D.ans[rq.id] = oi; save(); }
    render(); return;
  }
  if (d.jump != null) { addTime(); sm.i = +d.jump; S.confirm = ''; save(); render(true); return; }
  if (!act) return;
  if (act === 'prev' && S.idx > 0) S.idx--;
  else if (act === 'next' && S.idx < S.list.length - 1) S.idx++;
  else if (act === 'flag') { var fid = S.list[S.idx]; if (D.flag[fid]) delete D.flag[fid]; else D.flag[fid] = 1; save(); render(); return; }
  else if (act === 'retry') { delete D.ans[S.list[S.idx]]; delete S.order[S.list[S.idx]]; save(); }
  else if (act === 'sprev' && sm.i > 0) { addTime(); sm.i--; save(); }
  else if (act === 'snext' && sm.i < sm.ids.length - 1) { addTime(); sm.i++; save(); }
  else if (act === 'sflag') { var sid = sm.ids[sm.i]; if (sm.flag[sid]) delete sm.flag[sid]; else sm.flag[sid] = 1; save(); render(); return; }
  else if (act === 'simstart') simStart(d.mode || 'to3');
  else if (act === 'simnew') { D.sim = null; save(); }
  else if (act === 'resall') { S.resIdx = -1; }
  else if (act === 'simend') { if (S.confirm !== 'sim') { S.confirm = 'sim'; render(); return; } simEnd(); }
  else if (act === 'rvstart') { var ids = shuffle(Object.keys(D.wrong).filter(function (k) { return BYID[k]; })); ids.forEach(function (i) { delete S.order[i]; }); S.review = { ids: ids, i: 0, ans: null, ok: 0 }; }
  else if (act === 'rvnext') { S.review.i++; S.review.ans = null; }
  else if (act === 'resetsub') { if (S.confirm !== 'sub') { S.confirm = 'sub'; render(); return; } ofSub(S.sub).forEach(function (q) { delete D.ans[q.id]; delete S.order[q.id]; }); save(); S.filter = 'semua'; buildList(); }
  else if (act === 'resetall') { if (S.confirm !== 'all') { S.confirm = 'all'; render(); return; } D.ans = {}; D.time = {}; D.flag = {}; D.wrong = {}; D.hist = []; D.sim = null; S.order = {}; S.review = null; save(); }
  S.confirm = ''; render(true);
}
function onInput(ev) {
  var el = ev.target, d = el.dataset;
  if (el.id === 'pq') { S.pq = el.value; var pp = el.selectionStart; render(); var m = document.getElementById('pq'); if (m) { m.focus(); try { m.setSelectionRange(pp, pp); } catch (e) {} } return; }
  if (el.id === 'fq') { S.fq = el.value; var pos = el.selectionStart; render(); var n = document.getElementById('fq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } return; }
  if (d.calc) { S.calc[d.calc] = el.value; var k = S.calc, nt = Math.min(30, +k.twk || 0) * 5, ni = Math.min(35, +k.tiu || 0) * 5, nk = Math.min(225, +k.tkp || 0); document.getElementById('calc-out').innerHTML = calcOut({ TWK: nt, TIU: ni, TKP: nk }, nt + ni + nk, (nt + ni + nk) / 550 * 100 * 0.4 + Math.min(100, +k.skb || 0) * 0.6); return; }
  if (d.pf && el.type !== 'checkbox' && el.tagName === 'INPUT') { prof()[d.pf] = el.value; save(); }
}
function onChange(ev) {
  var el = ev.target, d = el.dataset;
  if (d.pdk) { S.pd = el.checked; render(); return; }
  if (d.psort) { S.psort = el.value; render(); return; }
  if (d.sel === 'topic') { S.topic = el.value; buildList(); render(); return; }
  if (d.sel === 'lvl') { S.lvl = +el.value; buildList(); render(); return; }
  if (d.pf) { prof()[d.pf] = el.type === 'checkbox' ? el.checked : el.value; save(); render(); return; }
  if (d.berkas) { if (el.checked) D.berkas[d.berkas] = 1; else delete D.berkas[d.berkas]; save(); render(); }
}
function init() {
  load(); applyTheme();
  if (D.sim && !D.sim.done) { Object.keys(D.sim.order || {}).forEach(function (i) { S.order[i] = D.sim.order[i]; }); startTimer(); }
  else if (D.sim) Object.keys(D.sim.order || {}).forEach(function (i) { S.order[i] = D.sim.order[i]; });
  var v = (location.hash || '').replace('#', '');
  S.view = VIEWS[v] ? v : 'beranda';
  buildList(); S.qStart = Date.now();
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  window.addEventListener('hashchange', function () { var x = (location.hash || '').replace('#', ''); if (VIEWS[x] && x !== S.view) go(x); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && S.view === 'tryout') { addTime(); save(); } else if (!document.hidden) S.qStart = Date.now(); });
  render(true);
  if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
}
window.APP = { render: function () { render(); }, go: go };
window.SKD = { BANK: BANK, BYID: BYID, MODES: MODES, isRight: isRight, points: points, simScore: simScore, D: D, S: S, paket: paket };
if (typeof document !== 'undefined') init();
})();
