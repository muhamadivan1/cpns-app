import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import { useStore } from '../store';
import { Btn, Card, Chip, H2, Kpi, P, Row, Spread, Tag, nf, dec, tgl } from '../ui';
import { FD, F0, bknOf, rasio, level, skbLabel, skbKind } from '../fx';

export default function Instansi({ goFormasi }) {
  const [mode, setMode] = useState('instansi');
  return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
    <Row style={{ marginBottom: 10 }}>
      <Chip label="Instansi" on={mode === 'instansi'} onPress={() => setMode('instansi')} />
      <Chip label="Peta persaingan" on={mode === 'peta'} onPress={() => setMode('peta')} />
      <Chip label="Perbarui angka" on={mode === 'input'} onPress={() => setMode('input')} />
    </Row>
    {mode === 'instansi' ? <List goFormasi={goFormasi} /> : mode === 'peta' ? <Peta /> : <Input />}
  </ScrollView>;
}

function List({ goFormasi }) {
  const [st, set] = useStore(); const [s, setS] = useState('rasio');
  const list = FD.ins.map((x, i) => ({ x, i, b: bknOf(i, st), r: rasio(i, st) })).sort((a, b) =>
    s === 'kuota' ? b.x.kuota - a.x.kuota : s === 'pelamar' ? (b.b ? b.b.pelamar : -1) - (a.b ? a.b.pelamar : -1) : s === 'nama' ? (a.x.singkat < b.x.singkat ? -1 : 1) : (a.r ? a.r.p : 999) - (b.r ? b.r.p : 999));
  return <View>
    <P muted small style={{ marginBottom: 8 }}>Kuota dari pengumuman resmi. Pelamar dan submit dari BKN {tgl(FD.meta.bknTanggal)} atau input manualmu.</P>
    <Row style={{ marginBottom: 10 }}>{[['rasio', 'Paling sepi'], ['kuota', 'Kuota'], ['pelamar', 'Pelamar'], ['nama', 'Nama']].map(([k, l]) => <Chip key={k} small label={l} on={s === k} onPress={() => setS(k)} />)}</Row>
    {list.map(o => { const l = level(o.r && o.r.p); return <Card key={o.i}>
      <Spread><P bold style={{ flex: 1 }}>{o.x.singkat}</P><Tag label={l[1]} kind={l[0]} /></Spread>
      <P muted small>{o.x.nama}</P>
      <Row wrap={false} style={{ gap: 6, marginVertical: 8 }}><Kpi small value={nf(o.x.kuota)} label="kuota" /><Kpi small value={o.b ? nf(o.b.pelamar) : '-'} label="pelamar" /><Kpi small value={o.b ? nf(o.b.submit) : '-'} label="submit" /></Row>
      <Row style={{ marginBottom: 6 }}>
        <Tag label={o.r ? dec(o.r.p) + ' pelamar/kursi' : 'rasio -'} kind={l[0]} />
        {o.r ? <Tag label={dec(o.r.s, 2) + ' submit/kursi'} /> : null}
        <Tag label={skbLabel({ jenis: o.x.skb.jenis, tes: o.x.skb.tes })} kind={skbKind(o.x.skb)} />
        {o.x.skb.beda ? <Tag label="beda per jabatan" /> : null}
      </Row>
      <P small>{o.x.skb.bobot}</P>
      {o.x.skb.catatan ? <P small muted>{o.x.skb.catatan}</P> : null}
      <Btn small style={{ marginTop: 10, alignSelf: 'flex-start' }} label={'Lihat ' + nf(o.x.baris) + ' formasi'} onPress={() => { set({ f: { ...F0, ins: [o.i] } }); goFormasi(); }} />
    </Card>; })}
    <P muted small>Bentuk SKB dirangkum dari pengumuman instansi yang dikutip media per 2 Des 2026. Selalu cek pengumuman resmi.</P>
  </View>;
}

function Peta() {
  const t = useTheme(); const [st] = useStore();
  const list = FD.ins.map((x, i) => ({ x, i, b: bknOf(i, st), r: rasio(i, st) })).sort((a, b) => (b.r ? b.r.p : -1) - (a.r ? a.r.p : -1));
  const max = Math.max(...list.map(o => (o.r ? o.r.p : 0))) || 1;
  let tp = 0, ts = 0, tk = 0; list.forEach(o => { if (o.b) { tp += o.b.pelamar; ts += o.b.submit; } tk += o.x.kuota; });
  const col = k => (k === 'good' ? t.good : k === 'mid' ? t.mark : k === 'bad' ? t.bad : t.accent);
  return <View>
    <Row wrap={false} style={{ gap: 6, marginBottom: 10 }}><Kpi small value={nf(tp)} label="pelamar" /><Kpi small value={nf(ts)} label="submit" /><Kpi small value={nf(tk)} label="kuota" /></Row>
    <P muted small style={{ marginBottom: 8 }}>Pelamar per kursi per instansi. Garis tipis di bawah batang adalah rasio submit.</P>
    <Card>{list.map(o => { const l = level(o.r && o.r.p); return <View key={o.i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
      <Text numberOfLines={1} style={{ width: 92, color: t.ink, fontSize: 12 }}>{o.x.singkat}</Text>
      <View style={{ flex: 1, height: 16, backgroundColor: t.surface2, borderRadius: 4, overflow: 'hidden' }}>
        <View style={{ width: (o.r ? Math.max(1, o.r.p / max * 100) : 0) + '%', height: '100%', backgroundColor: col(l[0]), borderRadius: 4 }} />
        <View style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: (o.r ? Math.max(0.5, o.r.s / max * 100) : 0) + '%', backgroundColor: t.ink, opacity: 0.6 }} />
      </View>
      <Text style={{ width: 38, textAlign: 'right', color: t.ink, fontWeight: '700', fontSize: 12 }}>{o.r ? dec(o.r.p) : '-'}</Text>
    </View>; })}</Card>
    <P muted small>Sumber: {FD.meta.bknSumber}.</P>
  </View>;
}

function Input() {
  const t = useTheme(); const [st, set] = useStore();
  const upd = (i, k, v) => {
    const n = parseInt(String(v).replace(/\D/g, ''), 10); if (isNaN(n)) return;
    set(s => { const cur = bknOf(i, s) || { pelamar: 0, submit: 0 }; const m = { ...(s.bkn[i] || { pelamar: cur.pelamar, submit: cur.submit }), [k]: n, at: new Date().toISOString() }; return { bkn: { ...s.bkn, [i]: m }, bknHist: [...s.bknHist, { i, pelamar: m.pelamar, submit: m.submit, at: m.at }].slice(-200) }; });
  };
  const inp = { borderWidth: 1, borderColor: t.line, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5, color: t.ink, backgroundColor: t.surface, width: 90 };
  return <View>
    <P muted small style={{ marginBottom: 10 }}>Saat BKN merilis update jumlah pelamar (biasanya di Instagram @bkngoidofficial), isi angkanya di sini. Tersimpan di HP ini dan langsung dipakai untuk rasio dan filter.</P>
    {FD.ins.map((x, i) => { const b = bknOf(i, st); return <Card key={i} style={{ padding: 10 }}>
      <Spread><P bold>{x.singkat}</P><P small muted>kuota {nf(x.kuota)}</P></Spread>
      <Row style={{ marginTop: 6 }}>
        <P small>Pelamar</P><TextInput key={'p' + (b ? b.pelamar : '')} defaultValue={b ? String(b.pelamar) : ''} keyboardType="numeric" onEndEditing={e => upd(i, 'pelamar', e.nativeEvent.text)} style={inp} />
        <P small>Submit</P><TextInput key={'s' + (b ? b.submit : '')} defaultValue={b ? String(b.submit) : ''} keyboardType="numeric" onEndEditing={e => upd(i, 'submit', e.nativeEvent.text)} style={inp} />
      </Row>
      <Spread style={{ marginTop: 4 }}><P small muted>{b ? (b.manual ? 'manual ' : 'BKN ') + tgl(b.at) : '-'}</P>{st.bkn[i] ? <Btn ghost small label="Pakai data BKN" onPress={() => set(s => { const n = { ...s.bkn }; delete n[i]; return { bkn: n }; })} /> : null}</Spread>
    </Card>; })}
  </View>;
}
