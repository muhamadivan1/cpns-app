import React, { useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { Btn, Card, Chip, Field, H2, P, Row, Spread, Tag, Track, rp, Link } from '../ui';
import { GP, gajiCalc, FD } from '../fx';
import { JADWAL, BERKAS, AMBANG, day, tglD } from '../skd';

export default function Lainnya() {
  const [m, setM] = useState('gaji');
  return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
    <Row style={{ marginBottom: 10 }}>{[['gaji', 'Gaji'], ['nilai', 'Kalkulator SKD'], ['jadwal', 'Jadwal'], ['berkas', 'Berkas'], ['profil', 'Profil & tema']].map(([k, l]) => <Chip key={k} label={l} on={m === k} onPress={() => setM(k)} />)}</Row>
    {m === 'gaji' ? <Gaji /> : m === 'nilai' ? <Nilai /> : m === 'jadwal' ? <Jadwal /> : m === 'berkas' ? <Berkas /> : <Profil />}
  </ScrollView>;
}

function Gaji() {
  const [st, set] = useStore(); const g = st.gaji, c = gajiCalc(g);
  const up = p => set(s => ({ gaji: { ...s.gaji, ...p } }));
  const Line = ({ k, v, b }) => <Spread style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#8883' }}><P bold={b}>{k}</P><P bold={b}>{v}</P></Spread>;
  return <View>
    <P muted small style={{ marginBottom: 8 }}>Perkiraan kasar dari gaji pokok PP 5/2024 masa kerja 0. CPNS menerima 80% gaji pokok. Isi tukin bila tahu, karena berbeda tiap instansi.</P>
    <Card>
      <P bold>Golongan</P><Row style={{ marginVertical: 6 }}>{Object.keys(GP).map(k => <Chip key={k} small label={GP[k][0]} on={g.gol === k} onPress={() => up({ gol: k })} />)}</Row>
      <Row style={{ marginBottom: 6 }}><Chip small label="CPNS 80%" on={!!g.cpns} onPress={() => up({ cpns: 1 })} /><Chip small label="PNS 100%" on={!g.cpns} onPress={() => up({ cpns: 0 })} /><Chip small label="Belum menikah" on={!g.kawin} onPress={() => up({ kawin: 0 })} /><Chip small label="Menikah" on={!!g.kawin} onPress={() => up({ kawin: 1 })} /></Row>
      <Row><Field numeric label="Jumlah anak" value={g.anak} onChangeText={v => up({ anak: v })} /><Field numeric label="Tukin per bulan (Rp)" value={g.tukin} onChangeText={v => up({ tukin: v })} /></Row>
    </Card>
    <Card>
      <Line k="Gaji pokok" v={rp(c.gp)} /><Line k="Tunjangan keluarga" v={rp(c.tk)} /><Line k="Tunjangan pangan" v={rp(c.pangan)} /><Line k="Tunjangan umum" v={rp(c.umum)} /><Line k="Tunjangan kinerja" v={rp(c.tukin)} />
      <Line k="Penghasilan kotor" v={rp(c.kotor)} b /><Line k="Potongan" v={'- ' + rp(c.pot)} /><Line k="Perkiraan bersih" v={rp(c.bersih)} b />
    </Card>
  </View>;
}

function Nilai() {
  const [st, set] = useStore(); const k = st.calc;
  const up = p => set(s => ({ calc: { ...s.calc, ...p } }));
  const nt = Math.min(30, +k.twk || 0) * 5, ni = Math.min(35, +k.tiu || 0) * 5, nk = Math.min(225, +k.tkp || 0), sum = nt + ni + nk, akhir = sum / 550 * 100 * 0.4 + Math.min(100, +k.skb || 0) * 0.6;
  const R = ({ s, v, max, pg }) => <Spread style={{ paddingVertical: 6 }}><P>{s}</P><P>{v} / {max}</P>{pg ? <Tag label={v >= pg ? 'Lewat' : 'Belum'} kind={v >= pg ? 'good' : 'bad'} /> : <View />}</Spread>;
  return <View>
    <Card><Row style={{ alignItems: 'flex-start' }}>
      <Field numeric label="Benar TWK (dari 30)" value={k.twk} onChangeText={v => up({ twk: v })} />
      <Field numeric label="Benar TIU (dari 35)" value={k.tiu} onChangeText={v => up({ tiu: v })} />
      <Field numeric label="Poin TKP (45-225)" value={k.tkp} onChangeText={v => up({ tkp: v })} />
      <Field numeric label="Perkiraan SKB (0-100)" value={k.skb} onChangeText={v => up({ skb: v })} />
    </Row></Card>
    <Card><R s="TWK" v={nt} max={150} pg={65} /><R s="TIU" v={ni} max={175} pg={80} /><R s="TKP" v={nk} max={225} pg={166} />
      <Spread style={{ paddingVertical: 6 }}><P bold>Total SKD</P><P bold>{sum} / 550</P></Spread>
      <Spread style={{ paddingVertical: 6 }}><P bold>Perkiraan nilai akhir</P><P bold>{akhir.toFixed(2).replace('.', ',')}</P></Spread>
      <P small muted>(SKD/550×100)×40% + SKB×60%. Instansi dengan tes tambahan punya bobot SKB sendiri.</P></Card>
    <H2>Ambang batas 2026</H2>
    {Object.keys(AMBANG).map(a => <Card key={a} style={{ padding: 10 }}><P bold>{AMBANG[a].nama}</P><P small>{AMBANG[a].aturan}</P></Card>)}
  </View>;
}

function Jadwal() {
  const t = useTheme(); const now = new Date();
  return <Card>
    {JADWAL.map((j, i) => { const a = day(j[1]), b = new Date(day(j[2]).getTime() + 86399000), s = now > b ? 'done' : now >= a ? 'now' : ''; return <View key={i} style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, marginTop: 5, backgroundColor: s === 'done' ? t.good : s === 'now' ? t.mark : t.line }} />
      <View style={{ flex: 1 }}><P bold>{j[0]}</P><P small muted>{tglD(j[1])} sampai {tglD(j[2])}{s === 'now' ? ' · sedang berlangsung' : ''}</P></View>
    </View>; })}
    <P small muted>Sumber: surat Kepala BKN 7758/B-KS.04.01/SD/K/2026. Jadwal bisa berubah.</P>
  </Card>;
}

function Berkas() {
  const [st, set] = useStore(); const done = BERKAS.filter(b => st.berkas[b[0]]).length;
  return <Card>
    <P muted small>{done} dari {BERKAS.length} siap</P>
    <View style={{ marginVertical: 8 }}><Track pct={done / BERKAS.length * 100} /></View>
    {BERKAS.map(b => <Spread key={b[0]} style={{ marginBottom: 8 }}><P style={{ flex: 1 }}>{b[1]}</P><Switch value={!!st.berkas[b[0]]} onValueChange={v => set(s => { const n = { ...s.berkas }; if (v) n[b[0]] = 1; else delete n[b[0]]; return { berkas: n }; })} /></Spread>)}
  </Card>;
}

function Profil() {
  const [st, set] = useStore(); const p = st.prof;
  const up = x => set(s => ({ prof: { ...s.prof, ...x } }));
  return <View>
    <Card>
      <Field label="Nama" value={p.nama} onChangeText={v => up({ nama: v })} />
      <Field numeric label="Usia saat mendaftar" value={p.usia} onChangeText={v => up({ usia: v })} />
      <P bold style={{ marginTop: 6 }}>Jalur ambang SKD</P>
      <Row style={{ marginTop: 6 }}>{Object.keys(AMBANG).map(k => <Chip key={k} small label={AMBANG[k].nama} on={p.jalur === k} onPress={() => up({ jalur: k })} />)}</Row>
    </Card>
    <Card><P bold>Tema</P><Row style={{ marginTop: 6 }}>{[['auto', 'Otomatis'], ['light', 'Terang'], ['dark', 'Gelap']].map(([k, l]) => <Chip key={k} label={l} on={st.theme === k} onPress={() => set({ theme: k })} />)}</Row></Card>
    <Card><P bold>Tentang data</P><P small muted>Formasi: <Link url={FD.meta.sumber} label="SSCASN BKN" />, diambil {new Date(FD.meta.diambil).toLocaleString('id-ID')}. Pelamar: {FD.meta.bknSumber}. Bentuk SKB dirangkum dari pengumuman instansi. Semua data bisa berubah.</P></Card>
  </View>;
}
