/* Penyimpanan sederhana: satu objek state global yang disimpan ke AsyncStorage. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const KEY = 'cpns-app-v1';
const DEFAULT = {
  theme: 'auto',
  ans: {}, time: {}, flag: {}, wrong: {}, hist: [], sim: null, order: {}, berkas: {},
  prof: { nama: 'Muhamad Ivan Fadilah', jalur: 'umum', usia: '', prodi: 'S-1 Sistem Informasi' },
  fav: {}, bkn: {}, bknHist: [],
  gaji: { gol: 'IIIa', kawin: 0, anak: '0', tukin: '', cpns: 1 },
  calc: { twk: '16', tiu: '20', tkp: '175', skb: '70' }
};
let S = JSON.parse(JSON.stringify(DEFAULT));
let ready = false;
const subs = new Set();
let saveTimer = null;

export async function loadStore() {
  try { const t = await AsyncStorage.getItem(KEY); if (t) S = { ...S, ...JSON.parse(t) }; } catch (e) {}
  ready = true; subs.forEach(f => f(S));
}
export function getState() { return S; }
export function setState(patch) {
  S = typeof patch === 'function' ? { ...S, ...patch(S) } : { ...S, ...patch };
  subs.forEach(f => f(S));
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(S)).catch(() => {}); }, 300);
}
export function useStore() {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force(x => x + 1); subs.add(f); return () => subs.delete(f); }, []);
  return [S, setState];
}
export function isReady() { return ready; }
