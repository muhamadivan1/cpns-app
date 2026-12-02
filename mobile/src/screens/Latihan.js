import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useStore } from '../store';
import { Btn, Card, Chip, H2, Html, P, Row, Spread, Track } from '../ui';
import Question from '../Question';
import { BANK, BYID, MATERI, SUBL, SUBS, LV, ofSub, topics, isRight, record, subStats } from '../skd';

export default function Latihan() {
  const [mode, setMode] = useState('latihan');
  const [st] = useStore();
  const wrongN = Object.keys(st.wrong).filter(k => BYID[k]).length;
  return <View style={{ flex: 1 }}>
    <Row style={{ paddingHorizontal: 14, paddingTop: 10 }}>
      <Chip label="Latihan" on={mode === 'latihan'} onPress={() => setMode('latihan')} />
      <Chip label="Materi" on={mode === 'materi'} onPress={() => setMode('materi')} />
      <Chip label={'Soal salah' + (wrongN ? ' (' + wrongN + ')' : '')} on={mode === 'salah'} onPress={() => setMode('salah')} />
    </Row>
    {mode === 'latihan' ? <Practice /> : mode === 'materi' ? <Materi onLatihan={() => setMode('latihan')} /> : <Salah />}
  </View>;
}

function Practice() {
  const [st, set] = useStore();
  const [sub, setSub] = useState('TWK'), [topic, setTopic] = useState('Semua'), [lvl, setLvl] = useState(0), [filter, setFilter] = useState('semua'), [idx, setIdx] = useState(0);
  const t0 = useRef(Date.now());
  const list = useMemo(() => ofSub(sub).slice().sort((a, b) => (a.lv || 2) - (b.lv || 2) || (a.id < b.id ? -1 : 1)).filter(q => {
    if (topic !== 'Semua' && q.topic !== topic) return false;
    if (lvl && q.lv !== lvl) return false;
    const c = st.ans[q.id];
    if (filter === 'belum' && c != null) return false;
    if (filter === 'salah' && !(c != null && !isRight(q, c))) return false;
    if (filter === 'tanda' && !st.flag[q.id]) return false;
    return true;
  }).map(q => q.id), [sub, topic, lvl, filter]);
  useEffect(() => { setIdx(0); }, [sub, topic, lvl, filter]);
  useEffect(() => { t0.current = Date.now(); }, [idx, list]);
  const q = BYID[list[Math.min(idx, list.length - 1)]];
  const c = q ? st.ans[q.id] : null;
  const pick = oi => { if (c != null) return; const sec = (Date.now() - t0.current) / 1000; record(q, oi, sec); set(s => ({ ans: { ...s.ans, [q.id]: oi } })); };
  const ref = useRef(null);
  const go = d => { setIdx(i => Math.max(0, Math.min(list.length - 1, i + d))); ref.current && ref.current.scrollTo({ y: 0, animated: false }); };
  return <ScrollView ref={ref} contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
    <Row style={{ marginBottom: 8 }}>{SUBL.map(s => { const x = subStats(s, st); return <Chip key={s} label={s + ' ' + x.done + '/' + x.n} on={sub === s} onPress={() => { setSub(s); setTopic('Semua'); setLvl(0); }} />; })}</Row>
    <Row style={{ marginBottom: 6 }}>{['Semua'].concat(topics(sub)).map(tp => <Chip key={tp} small label={tp} on={topic === tp} onPress={() => setTopic(tp)} />)}</Row>
    {sub !== 'TKP' ? <Row style={{ marginBottom: 6 }}>{[0, 1, 2, 3].map(l => <Chip key={l} small label={l ? LV[l] : 'Semua tingkat'} on={lvl === l} onPress={() => setLvl(l)} />)}</Row> : null}
    <Row style={{ marginBottom: 10 }}>{[['semua', 'Semua'], ['belum', 'Belum dijawab'], ['salah', sub === 'TKP' ? 'Skor < 4' : 'Salah'], ['tanda', 'Ditandai']].map(([k, l]) => <Chip key={k} small label={l} on={filter === k} onPress={() => setFilter(k)} />)}</Row>
    {!q ? <P muted>Tidak ada soal pada saringan ini.</P> : <>
      <Question q={q} chosen={c} reveal={c != null} num={idx + 1} total={list.length} onPick={pick} time={st.time[q.id]} flagged={st.flag[q.id]} />
      <Row wrap={false} style={{ gap: 8 }}>
        <Btn ghost label="Sebelumnya" disabled={idx === 0} onPress={() => go(-1)} style={{ flex: 1 }} />
        <Btn ghost label={st.flag[q.id] ? 'Hapus tanda' : 'Tandai'} onPress={() => set(s => { const f = { ...s.flag }; if (f[q.id]) delete f[q.id]; else f[q.id] = 1; return { flag: f }; })} style={{ flex: 1 }} />
        <Btn label="Berikutnya" disabled={idx >= list.length - 1} onPress={() => go(1)} style={{ flex: 1 }} />
      </Row>
      {c != null ? <Btn ghost small style={{ marginTop: 10, alignSelf: 'flex-start' }} label="Ulangi soal ini" onPress={() => set(s => { const a = { ...s.ans }; delete a[q.id]; return { ans: a }; })} /> : null}
    </>}
  </ScrollView>;
}

function Materi({ onLatihan }) {
  const [sub, setSub] = useState('TWK'), [open, setOpen] = useState(0);
  const M = MATERI[sub];
  return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
    <Row style={{ marginBottom: 10 }}>{SUBL.map(s => <Chip key={s} label={s + ' (' + MATERI[s].bab.length + ' bab)'} on={sub === s} onPress={() => { setSub(s); setOpen(0); }} />)}</Row>
    <Card><Html html={M.intro} /></Card>
    {M.bab.map((b, i) => <Card key={i} onPress={() => setOpen(open === i ? -1 : i)}>
      <Spread><P bold style={{ flex: 1 }}>{i + 1}. {b[0]}</P><P muted>{open === i ? '−' : '+'}</P></Spread>
      {open === i ? <View style={{ marginTop: 8 }}><Html html={b[1]} /></View> : null}
    </Card>)}
    <Btn label={'Lanjut latihan ' + sub} onPress={onLatihan} />
  </ScrollView>;
}

function Salah() {
  const [st, set] = useStore();
  const ids = Object.keys(st.wrong).filter(k => BYID[k]);
  const [rv, setRv] = useState(null);
  const t0 = useRef(Date.now());
  const agg = {};
  BANK.forEach(q => { const c = st.ans[q.id]; if (c == null) return; const k = q.s + ' · ' + q.topic; agg[k] = agg[k] || { n: 0, ok: 0 }; agg[k].n++; if (isRight(q, c)) agg[k].ok++; });
  const rows = Object.keys(agg).map(k => [k, agg[k].n, Math.round(agg[k].ok / agg[k].n * 100)]).sort((a, b) => a[2] - b[2]);
  if (rv) {
    const q = BYID[rv.ids[rv.i]];
    return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
      <P muted small style={{ marginBottom: 8 }}>Ulangi sampai benar dua kali berturut-turut. Benar di sesi ini: {rv.ok}.</P>
      {q ? <Question q={q} chosen={rv.ans} reveal={rv.ans != null} num={rv.i + 1} total={rv.ids.length} onPick={oi => { record(q, oi, (Date.now() - t0.current) / 1000); setRv({ ...rv, ans: oi, ok: rv.ok + (isRight(q, oi) ? 1 : 0) }); }} time={st.time[q.id]} /> : <P>Selesai.</P>}
      <Row wrap={false} style={{ gap: 8 }}>
        <Btn ghost label="Berhenti" onPress={() => setRv(null)} style={{ flex: 1 }} />
        <Btn label={rv.i >= rv.ids.length - 1 ? 'Selesai' : 'Berikutnya'} disabled={rv.ans == null} onPress={() => { t0.current = Date.now(); if (rv.i >= rv.ids.length - 1) setRv(null); else setRv({ ...rv, i: rv.i + 1, ans: null }); }} style={{ flex: 1 }} />
      </Row>
    </ScrollView>;
  }
  return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
    <Card><P bold>{ids.length} soal perlu diulang</P><P muted small>Soal keluar dari daftar setelah dijawab benar dua kali berturut-turut.</P>
      {ids.length ? <Btn style={{ marginTop: 10 }} label="Mulai ulangi" onPress={() => { t0.current = Date.now(); setRv({ ids: ids.slice().sort(() => Math.random() - 0.5), i: 0, ans: null, ok: 0 }); }} /> : null}
    </Card>
    <H2>Statistik per topik</H2>
    {!rows.length ? <P muted>Belum ada jawaban.</P> : rows.map(r => <View key={r[0]} style={{ marginBottom: 8 }}>
      <Spread><P small style={{ flex: 1 }}>{r[0]}</P><P small bold>{r[2]}% ({r[1]})</P></Spread>
      <Track pct={r[2]} kind={r[2] >= 70 ? 'good' : r[2] < 50 ? 'bad' : ''} />
    </View>)}
    <H2>Riwayat try out</H2>
    {!st.hist.length ? <P muted>Belum ada try out penuh.</P> : st.hist.slice().reverse().map((x, i) => <Card key={i} style={{ padding: 10 }}>
      <Spread><P bold>{x.total} / 550</P><P small muted>{new Date(x.at).toLocaleDateString('id-ID')}</P></Spread>
      <P small muted>{x.name} · TWK {x.TWK} · TIU {x.TIU} · TKP {x.TKP} · {x.lulus ? 'Lewat ambang' : 'Belum lewat ambang'}</P>
    </Card>)}
  </ScrollView>;
}
