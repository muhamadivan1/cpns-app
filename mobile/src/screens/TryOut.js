import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { useStore, setState, getState } from '../store';
import { Btn, Card, Chip, H2, Kpi, P, Row, Spread, Tag } from '../ui';
import Question from '../Question';
import { BYID, MODES, SUBL, SUBS, LAMBAT, AMBANG, simStart, simEnd, simScore, scale, fmtTime, isRight, points, cek } from '../skd';

/* catat waktu soal aktif ke sm.t */
function addTime(qStart) {
  const sm = getState().sim; if (!sm || sm.done || !qStart.current) return;
  const id = sm.ids[sm.i], add = (Date.now() - qStart.current) / 1000; qStart.current = Date.now();
  setState({ sim: { ...sm, t: { ...sm.t, [id]: (sm.t[id] || 0) + add } } });
}

export default function TryOut() {
  const t = useTheme(); const [st, set] = useStore(); const sm = st.sim;
  const [, tick] = useState(0); const [confirm, setConfirm] = useState(false);
  const qStart = useRef(Date.now()); const ref = useRef(null);
  useEffect(() => { qStart.current = Date.now(); }, [sm && sm.i]);
  useEffect(() => {
    if (!sm || sm.done) return;
    const h = setInterval(() => { tick(x => x + 1); if (Date.now() >= getState().sim.end) { addTime(qStart); simEnd(); } }, 1000);
    return () => clearInterval(h);
  }, [sm && sm.done, sm && sm.start]);

  if (!sm) return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
    <P muted style={{ marginBottom: 10 }}>Kerjakan tanpa melihat pembahasan sampai selesai. Hasilnya: nilai skala asli, status ambang batas, kunci, pembahasan, dan soal yang terlalu lama.</P>
    {Object.keys(MODES).map((k, i) => <Card key={k}>
      <Spread><P bold style={{ flex: 1 }}>{MODES[k].name}</P><Tag label={MODES[k].min + ' menit'} kind={i < 3 ? '' : 'mid'} /></Spread>
      <P muted small style={{ marginVertical: 6 }}>{MODES[k].desc}</P>
      <Btn small ghost={i >= 3} style={{ alignSelf: 'flex-start' }} label="Mulai" onPress={() => simStart(k)} />
    </Card>)}
    <P muted small>Jawaban salah tidak mengurangi nilai, jadi jangan kosongkan soal.</P>
  </ScrollView>;

  const total = sm.ids.length;
  if (!sm.done) {
    const q = BYID[sm.ids[sm.i]], c = sm.ans[q.id], nd = Object.keys(sm.ans).length, left = Math.max(0, (sm.end - Date.now()) / 1000);
    const setSm = patch => set(s => ({ sim: { ...s.sim, ...patch } }));
    const jump = i => { addTime(qStart); set(s => ({ sim: { ...s.sim, i } })); ref.current && ref.current.scrollTo({ y: 0, animated: false }); };
    return <View style={{ flex: 1 }}>
      <Spread style={{ paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: t.surface }}>
        <P small muted>{MODES[sm.mode].name} · {nd}/{total}</P>
        <Text style={{ color: left < 300 ? t.bad : t.mark, fontWeight: '800', fontSize: 16 }}>Sisa {fmtTime(left)}</Text>
      </Spread>
      <ScrollView ref={ref} contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
        <Question q={q} chosen={c} reveal={false} num={sm.i + 1} total={total} flagged={sm.flag[q.id]} onPick={oi => setSm({ ans: { ...sm.ans, [q.id]: oi } })} />
        <Row wrap={false} style={{ gap: 8 }}>
          <Btn ghost label="Sebelumnya" disabled={sm.i === 0} onPress={() => jump(sm.i - 1)} style={{ flex: 1 }} />
          <Btn ghost label={sm.flag[q.id] ? 'Hapus ragu' : 'Ragu'} onPress={() => { const f = { ...sm.flag }; if (f[q.id]) delete f[q.id]; else f[q.id] = 1; setSm({ flag: f }); }} style={{ flex: 1 }} />
          <Btn label="Berikutnya" disabled={sm.i >= total - 1} onPress={() => jump(sm.i + 1)} style={{ flex: 1 }} />
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 14 }}>
          {sm.ids.map((id, k) => { const done = sm.ans[id] != null, fl = sm.flag[id], cur = k === sm.i; return <Pressable key={id} onPress={() => jump(k)} style={{ width: 38, height: 34, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderWidth: cur ? 2 : 1, borderColor: cur ? t.accent : fl ? t.mark : t.line, backgroundColor: done ? t.accentSoft : t.surface }}><Text style={{ color: t.ink, fontSize: 12, fontWeight: done ? '700' : '400' }}>{k + 1}</Text></Pressable>; })}
        </View>
        <Btn warn style={{ marginTop: 18 }} label={confirm ? (total - nd ? 'Masih ada ' + (total - nd) + ' soal kosong. Ketuk lagi untuk selesai' : 'Ketuk lagi untuk selesai') : 'Selesai dan lihat nilai'} onPress={() => { if (!confirm) { setConfirm(true); return; } setConfirm(false); addTime(qStart); simEnd(); }} />
      </ScrollView>
    </View>;
  }
  return <Hasil sm={sm} st={st} set={set} />;
}

function Hasil({ sm, st, set }) {
  const [rv, setRv] = useState('salah'); const [lim, setLim] = useState(10);
  const r = simScore(sm), o = {}; SUBL.forEach(s => { o[s] = r[s].max ? scale(s, r[s].got, r[s].max) : 0; }); o.total = o.TWK + o.TIU + o.TKP;
  const jalur = st.prof.jalur || 'umum', lulus = cek(jalur, o);
  const list = sm.ids.map((id, k) => ({ id, k })).filter(({ id }) => { const q = BYID[id], c = sm.ans[id]; if (rv === 'salah') return !isRight(q, c); if (rv === 'lambat') return (sm.t[id] || 0) > LAMBAT; if (rv === 'ragu') return sm.flag[id]; return true; });
  return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
    <H2 style={{ marginTop: 0 }}>Hasil {MODES[sm.mode].name}</H2>
    <Row wrap={false} style={{ gap: 6, marginBottom: 8 }}>{SUBL.map(s => <Kpi key={s} small value={o[s] + '/' + SUBS[s].max} label={s + (r[s].max ? (o[s] >= SUBS[s].pg ? ' lewat' : ' belum') : '')} />)}</Row>
    <Card><Spread><P bold style={{ fontSize: 22 }}>{o.total} / 550</P><Tag label={lulus ? 'Lewat ambang' : 'Belum lewat ambang'} kind={lulus ? 'good' : 'bad'} /></Spread><P small muted>Ambang {AMBANG[jalur] ? AMBANG[jalur].nama : 'umum'}: {AMBANG[jalur] ? AMBANG[jalur].aturan : ''}</P></Card>
    <Row style={{ marginBottom: 10 }}>
      <Btn small label="Try out baru" onPress={() => set({ sim: null })} />
    </Row>
    <H2>Pembahasan</H2>
    <Row style={{ marginBottom: 10 }}>{[['salah', 'Yang salah'], ['lambat', 'Yang lambat'], ['ragu', 'Ditandai ragu'], ['semua', 'Semua']].map(([k, l]) => <Chip key={k} small label={l} on={rv === k} onPress={() => { setRv(k); setLim(10); }} />)}</Row>
    {!list.length ? <P muted>Tidak ada soal pada saringan ini.</P> : list.slice(0, lim).map(({ id, k }) => <Question key={id} q={BYID[id]} chosen={sm.ans[id]} reveal num={k + 1} total={sm.ids.length} time={Math.round(sm.t[id] || 0)} />)}
    {list.length > lim ? <Btn ghost label={'Tampilkan 10 lagi (' + (list.length - lim) + ')'} onPress={() => setLim(lim + 10)} /> : null}
  </ScrollView>;
}
