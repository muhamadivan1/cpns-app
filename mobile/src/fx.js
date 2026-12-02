/* Logika formasi: sama dengan web/js/fx.js, versi modul. */
import FD from './data/fd.json';
export { FD };

export const ROW = { EV: 0, INS: 1, JAB: 2, JF: 3, GRP: 4, PEND: 5, LOK: 6, JML: 7, UMIN: 8, UMAX: 9, GMIN: 10, GMAX: 11, STR: 12, DIS: 13, DESC: 14, SY: 15, SKB: 16, FL: 17 };
export const JENJANG = [['SLTA', /^SLTA/], ['D-III', /Diploma III/], ['D-IV', /Diploma IV/], ['S-1', /S-1/], ['Profesi', /Profesi/], ['S-2', /S-2/], ['S-3', /S-3/], ['Spesialis', /Spesialis/]];
export const SKBJ = { cat: 'Hanya CAT BKN', noncat: 'Ada tes non-CAT', belum: 'Belum dirinci' };
export const F0 = { q: '', prodi: '', ev: -1, ins: [], jen: [], jf: [], prov: -1, skb: [], tesIn: [], tesOut: [], noToefl: false, noSehat: false, noNikah: false, noSkck: false, str: 0, dis: false, usia: '', gaji: '', butuh: '', rasio: '', sort: 'butuh', grup: 'jab' };

const LC = { jab: FD.jab.map(s => s.toLowerCase()), lok: FD.lok.map(s => s.toLowerCase()), ins: FD.ins.map(x => (x.nama + ' ' + x.singkat).toLowerCase()), pend: FD.pend.map(s => s.toLowerCase()) };
const GRPJ = FD.grp.map(g => JENJANG.map(j => j[1].test(g)));

export function bknOf(i, st) {
  const m = st.bkn && st.bkn[i], b = FD.ins[i].bkn;
  if (m && m.pelamar != null) return { pelamar: +m.pelamar, submit: +m.submit || 0, at: m.at, manual: true };
  return b ? { pelamar: b[0], submit: b[1], at: FD.meta.bknTanggal, manual: false } : null;
}
export function rasio(i, st) { const b = bknOf(i, st), k = FD.ins[i].kuota; return b && k ? { p: b.pelamar / k, s: b.submit / k } : null; }
export function level(r) { return r == null ? ['', 'Belum ada data'] : r < 1 ? ['good', 'Sepi'] : r < 5 ? ['', 'Sedang'] : r < 20 ? ['mid', 'Ramai'] : ['bad', 'Sangat ramai']; }
export function skbLabel(sk) { const tes = sk.tes.map(t => FD.tes[t]).join(', '); return sk.jenis === 'cat' && !sk.tes.length ? 'SKB full CAT' : sk.jenis === 'cat' ? 'CAT + ' + tes : sk.jenis === 'noncat' ? 'SKB + ' + tes : 'SKB belum dirinci'; }
export function skbKind(sk) { return sk.jenis === 'cat' ? 'good' : sk.jenis === 'noncat' ? 'mid' : ''; }

function prodiSet(q) {
  if (!q) return null; const t = q.toLowerCase().split(/\s+/).filter(Boolean), s = {};
  LC.pend.forEach((p, i) => { if (t.every(w => p.indexOf(w) >= 0)) s[i] = 1; }); return s;
}
export function filtered(f, st) {
  const toks = f.q.toLowerCase().split(/\s+/).filter(Boolean), ps = prodiSet(f.prodi);
  const ins = f.ins.length ? Object.fromEntries(f.ins.map(i => [i, 1])) : null;
  const usia = parseInt(f.usia, 10), gaji = parseFloat(String(f.gaji).replace(',', '.')) * 1e6, butuh = parseInt(f.butuh, 10), rmax = parseFloat(String(f.rasio).replace(',', '.'));
  const rc = {};
  return FD.rows.filter(r => {
    if (f.ev >= 0 && r[0] !== f.ev) return false;
    if (ins && !ins[r[1]]) return false;
    if (f.jf.length && f.jf.indexOf(r[3]) < 0) return false;
    if (f.jen.length && !f.jen.some(j => GRPJ[r[4]][j])) return false;
    if (f.prov >= 0 && FD.lokProv[r[6]] !== f.prov) return false;
    const sk = FD.skb[r[16]];
    if (f.skb.length && f.skb.indexOf(sk.jenis) < 0) return false;
    if (f.tesIn.length && !f.tesIn.every(t => sk.tes.indexOf(t) >= 0)) return false;
    if (f.tesOut.length && f.tesOut.some(t => sk.tes.indexOf(t) >= 0)) return false;
    const fl = r[17];
    if (f.noToefl && fl & 1) return false;
    if (f.noSehat && fl & 2) return false;
    if (f.noNikah && fl & 8) return false;
    if (f.noSkck && fl & 16) return false;
    if (f.str === 1 && !r[12]) return false;
    if (f.str === 2 && r[12]) return false;
    if (f.dis && r[13] !== 1) return false;
    if (!isNaN(usia) && (usia > r[9] || usia < r[8])) return false;
    if (!isNaN(gaji) && r[11] < gaji) return false;
    if (!isNaN(butuh) && r[7] < butuh) return false;
    if (!isNaN(rmax)) { const i = r[1]; if (rc[i] === undefined) { const x = rasio(i, st); rc[i] = x ? x.p : Infinity; } if (rc[i] > rmax) return false; }
    if (ps && !r[5].some(p => ps[p])) return false;
    if (toks.length) { const hay = LC.jab[r[2]] + ' ' + LC.ins[r[1]] + ' ' + LC.lok[r[6]]; if (!toks.every(t => hay.indexOf(t) >= 0)) return false; }
    return true;
  });
}
export function grouped(rows, grup) {
  if (grup !== 'jab') return rows.map(r => ({ key: r[0] + ':' + r[1] + ':' + r[2] + ':' + r[6] + ':' + r[3], rows: [r], r, jml: r[7], gmin: r[10], gmax: r[11], jf: { [r[3]]: r[7] } }));
  const m = {}, out = [];
  rows.forEach(r => {
    const k = r[0] + ':' + r[1] + ':' + r[2];
    let g = m[k]; if (!g) { g = m[k] = { key: k, rows: [], r, jml: 0, gmin: Infinity, gmax: 0, jf: {} }; out.push(g); }
    g.rows.push(r); g.jml += r[7]; g.jf[r[3]] = (g.jf[r[3]] || 0) + r[7];
    if (r[10]) g.gmin = Math.min(g.gmin, r[10]); g.gmax = Math.max(g.gmax, r[11]);
  });
  out.forEach(g => { if (g.gmin === Infinity) g.gmin = 0; });
  return out;
}
export function sorted(gs, s, st) {
  const rr = {}; const ra = i => { if (rr[i] === undefined) { const x = rasio(i, st); rr[i] = x ? x.p : 999; } return rr[i]; };
  return gs.sort((a, b) => {
    if (s === 'gaji') return b.gmax - a.gmax || b.jml - a.jml;
    if (s === 'rasio') return ra(a.r[1]) - ra(b.r[1]) || b.jml - a.jml;
    if (s === 'nama') return FD.jab[a.r[2]] < FD.jab[b.r[2]] ? -1 : 1;
    if (s === 'lokasi') return b.rows.length - a.rows.length;
    return b.jml - a.jml;
  });
}
export function activeCount(f) { let n = 0; for (const k in F0) { if (k === 'sort' || k === 'grup' || k === 'q') continue; if (JSON.stringify(f[k]) !== JSON.stringify(F0[k])) n++; } return n; }
export const favKey = r => r[0] + ':' + FD.ins[r[1]].singkat + ':' + FD.jab[r[2]];

/* gaji */
export const GP = { IIa: ['II/a (SLTA)', 2184000, 180000], IIc: ['II/c (D-III)', 2399200, 180000], IIIa: ['III/a (S-1/D-IV)', 2785700, 185000], IIIb: ['III/b (S-2)', 2903600, 185000], IIIc: ['III/c (S-3)', 3026400, 185000] };
export function gajiCalc(g) {
  const p = GP[g.gol] || GP.IIIa, gp = p[1] * (g.cpns ? 0.8 : 1), anak = Math.min(2, +g.anak || 0);
  const tk = (g.kawin ? 0.1 * p[1] : 0) + anak * 0.02 * p[1];
  const pangan = (1 + (g.kawin ? 1 : 0) + anak) * 72420, umum = p[2], tukin = +g.tukin || 0;
  const kotor = gp + tk + pangan + umum + tukin, pot = (gp + tk) * 0.08 + (gp + tk + umum) * 0.01;
  return { gp, tk, pangan, umum, tukin, kotor, pot, bersih: kotor - pot };
}
