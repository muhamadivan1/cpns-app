/* Logika latihan dan try out, sama dengan web/js/app.js. */
import L from './data/learn.json';
import { getState, setState } from './store';

export const { BANK, MATERI, JADWAL, BERKAS, AMBANG } = L;
export const SUBS = { TWK: { name: 'Tes Wawasan Kebangsaan', n: 30, max: 150, pg: 65 }, TIU: { name: 'Tes Intelegensia Umum', n: 35, max: 175, pg: 80 }, TKP: { name: 'Tes Karakteristik Pribadi', n: 45, max: 225, pg: 166 } };
export const SUBL = ['TWK', 'TIU', 'TKP'];
export const LV = ['', 'Mudah', 'Sedang', 'Sulit'];
export const LAMBAT = 54;
export const BYID = {}; BANK.forEach(q => { BYID[q.id] = q; });
export const ofSub = s => BANK.filter(q => q.s === s);
export const topics = s => [...new Set(ofSub(s).map(q => q.topic))].sort();
export function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const byLevel = (a, b) => (a.lv || 2) - (b.lv || 2) || (a.id < b.id ? -1 : 1);
function paket(sub, part) { const all = ofSub(sub).slice().sort(byLevel), n = SUBS[sub].n; return (part === 1 ? all.slice(0, n) : all.slice(Math.max(0, all.length - n))).map(q => q.id); }
function pickLevel(s, n) {
  const pool = shuffle(ofSub(s).slice());
  if (s === 'TKP' || pool.length <= n) return pool.slice(0, n).map(q => q.id);
  const want = { 1: Math.round(n * 0.2), 3: Math.round(n * 0.3) }; want[2] = n - want[1] - want[3];
  const out = [], rest = [];
  pool.forEach(q => { if (want[q.lv] > 0) { out.push(q); want[q.lv]--; } else rest.push(q); });
  while (out.length < n && rest.length) out.push(rest.shift());
  return shuffle(out).map(q => q.id);
}
export const MODES = {
  to1: { name: 'Try Out 1: Bertahap', desc: 'Dominan soal mudah sampai sedang.', min: 100, build: () => SUBL.reduce((a, s) => a.concat(shuffle(paket(s, 1))), []) },
  to2: { name: 'Try Out 2: HOTS', desc: 'Dominan soal sedang sampai sulit, termasuk figural.', min: 100, build: () => SUBL.reduce((a, s) => a.concat(shuffle(paket(s, 2))), []) },
  to3: { name: 'Try Out 3: Acak seperti CAT', desc: 'Komposisi 20% mudah, 50% sedang, 30% sulit.', min: 100, build: () => SUBL.reduce((a, s) => a.concat(pickLevel(s, SUBS[s].n)), []) },
  mini: { name: 'Mini CAT', desc: '8 TWK, 10 TIU, 12 TKP dalam 27 menit.', min: 27, build: () => pickLevel('TWK', 8).concat(pickLevel('TIU', 10), pickLevel('TKP', 12)) },
  twk: { name: 'Fokus TWK', desc: '30 soal TWK dalam 27 menit.', min: 27, build: () => pickLevel('TWK', 30) },
  tiu: { name: 'Fokus TIU', desc: '35 soal TIU dalam 35 menit.', min: 35, build: () => pickLevel('TIU', 35) },
  tkp: { name: 'Fokus TKP', desc: '45 soal TKP dalam 38 menit.', min: 38, build: () => pickLevel('TKP', 45) }
};
export const nOpt = q => (q.of || q.o).length;
export const points = (q, c) => (c == null ? 0 : q.s === 'TKP' ? q.o[c][1] : c === q.a ? 5 : 0);
export const isRight = (q, c) => c != null && (q.s === 'TKP' ? q.o[c][1] >= 4 : c === q.a);
export const bestIdx = q => { if (q.s !== 'TKP') return q.a; for (let i = 0; i < q.o.length; i++) if (q.o[i][1] === 5) return i; return 0; };
export const scale = (s, got, max) => Math.round(got / max * SUBS[s].max);
export const fmtTime = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); };
export const day = d => new Date(d + 'T00:00:00+07:00');
export const tglD = d => day(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
export const daysLeft = d => Math.ceil((day(d) - new Date()) / 86400000);
export const CEK = { umum: o => o.TWK >= 65 && o.TIU >= 80 && o.TKP >= 166, cum: o => o.total >= 311 && o.TIU >= 85, dis: o => o.total >= 286 && o.TIU >= 60, papua: o => o.total >= 286 && o.TIU >= 60 };
export const cek = (jalur, o) => (CEK[jalur] || CEK.umum)(o);

const ORD = {};
export function orderOf(q) {
  const st = getState();
  if (st.sim && st.sim.order && st.sim.order[q.id]) return st.sim.order[q.id];
  if (!ORD[q.id]) ORD[q.id] = shuffle([...Array(nOpt(q)).keys()]);
  return ORD[q.id];
}
export function record(q, c, sec) {
  setState(s => {
    const time = { ...s.time, [q.id]: Math.round(sec) }, wrong = { ...s.wrong };
    if (!isRight(q, c)) wrong[q.id] = { streak: 0, at: Date.now() };
    else if (wrong[q.id]) { const st = wrong[q.id].streak + 1; if (st >= 2) delete wrong[q.id]; else wrong[q.id] = { ...wrong[q.id], streak: st }; }
    return { time, wrong };
  });
}
export function subStats(s, st) {
  const qs = ofSub(s); let done = 0, ok = 0, pts = 0;
  qs.forEach(q => { const c = st.ans[q.id]; if (c != null) { done++; pts += points(q, c); if (isRight(q, c)) ok++; } });
  return { n: qs.length, done, ok, pts };
}
export function simScore(sm) {
  const r = {}; SUBL.forEach(s => { r[s] = { n: 0, got: 0, max: 0, ok: 0 }; });
  sm.ids.forEach(i => { const q = BYID[i], x = r[q.s]; x.n++; x.max += 5; x.got += points(q, sm.ans[i]); if (isRight(q, sm.ans[i])) x.ok++; });
  return r;
}
export function simStart(mode) {
  const ids = MODES[mode].build(), order = {};
  ids.forEach(i => { order[i] = shuffle([...Array(nOpt(BYID[i])).keys()]); });
  setState(s => ({ sim: { mode, ids, i: 0, ans: {}, flag: {}, t: {}, order, start: Date.now(), end: Date.now() + MODES[mode].min * 60000, done: false }, order: { ...s.order, ...order } }));
}
export function simEnd() {
  const st = getState(), sm = st.sim; if (!sm || sm.done) return;
  const r = simScore(sm), o = { at: Date.now(), name: MODES[sm.mode].name, mode: sm.mode };
  SUBL.forEach(s => { o[s] = r[s].max ? scale(s, r[s].got, r[s].max) : 0; });
  o.total = o.TWK + o.TIU + o.TKP; o.lulus = cek(st.prof.jalur, o);
  sm.ids.forEach(i => { const q = BYID[i]; record(q, sm.ans[i], sm.t[i] || 0); });
  setState(s => {
    const ans = { ...s.ans }; sm.ids.forEach(i => { if (ans[i] == null && sm.ans[i] != null) ans[i] = sm.ans[i]; });
    return { ans, sim: { ...sm, done: true }, hist: sm.ids.length >= 30 ? [...s.hist, o] : s.hist };
  });
}
