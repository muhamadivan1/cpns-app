import React from 'react';
import { ScrollView, View } from 'react-native';
import { useStore } from '../store';
import { Btn, Card, H1, H2, Kpi, Notice, P, Row, Spread, Tag, Track, nf, dec } from '../ui';
import { FD, rasio } from '../fx';
import { BANK, JADWAL, SUBL, SUBS, daysLeft, tglD, subStats } from '../skd';

export default function Home({ go }) {
  const [st] = useStore();
  const reg = JADWAL[1], skd = JADWAL.find(j => /SKD/.test(j[0]) && /laksana|Pelaksanaan/i.test(j[0])) || JADWAL[7];
  const left = daysLeft(reg[2]) + 1, skdLeft = daysLeft(skd[1]);
  const last = st.hist[st.hist.length - 1];
  const nama = (st.prof.nama || 'pejuang NIP').split(' ')[1] || st.prof.nama;
  const favs = Object.keys(st.fav || {});
  return <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }}>
    <H1>Halo, {nama}.</H1>
    {left > 0 ? <Notice><P bold>Pendaftaran CPNS 2026 dibuka sampai {tglD(reg[2])}, sisa {left} hari.</P><P small>SKD {tglD(skd[1])} sampai {tglD(skd[2])}{skdLeft > 0 ? ', sekitar ' + skdLeft + ' hari lagi' : ''}.</P></Notice>
      : skdLeft > 0 ? <Notice><P>SKD mulai {tglD(skd[1])}, sekitar {skdLeft} hari lagi.</P></Notice> : null}
    <Row wrap={false} style={{ gap: 8, marginBottom: 10 }}>
      <Kpi value={nf(FD.meta.kebutuhan)} label={'kebutuhan, ' + FD.ins.length + ' instansi'} />
      <Kpi value={last ? last.total + '/550' : '-'} label="try out terakhir" />
    </Row>
    <Card onPress={() => go('formasi')}><P bold>Cari formasi</P><P muted small>{nf(FD.meta.baris)} baris SSCASN. Filter per jurusan, SKB hanya CAT, tes tambahan, wilayah, syarat, usia, gaji, dan rasio pelamar.</P></Card>
    <Card onPress={() => go('instansi')}><P bold>Instansi dan persaingan</P><P muted small>Kuota, pelamar, submit, dan pelamar per kursi tiap instansi. Bisa diperbarui sendiri.</P></Card>
    {favs.length ? <><H2>Formasi tersimpan</H2>{favs.slice(0, 4).map(k => { const v = st.fav[k], ii = FD.ins.findIndex(x => x.singkat === v.ins), x = ii >= 0 ? rasio(ii, st) : null; return <Card key={k} style={{ padding: 10 }}><P bold>{v.jab}</P><P small muted>{v.ins} · {nf(v.jml)} kebutuhan · {x ? dec(x.p) + ' pelamar/kursi' : '-'}</P></Card>; })}</> : null}
    <H2>Progres latihan</H2>
    {SUBL.map(s => { const x = subStats(s, st), pct = Math.round(x.done / x.n * 100); return <Card key={s} style={{ padding: 12 }}>
      <Spread><P bold>{s} <P small muted>{SUBS[s].name}</P></P><P>{x.done}/{x.n}</P></Spread>
      <View style={{ marginVertical: 6 }}><Track pct={pct} /></View>
      <P small muted>{x.done ? (s === 'TKP' ? 'Rata-rata skor ' + dec(x.pts / x.done) : 'Benar ' + Math.round(x.ok / x.done * 100) + '%') : 'Belum dikerjakan'}</P>
    </Card>; })}
    <Row style={{ marginTop: 4 }}><Btn label="Latihan soal" onPress={() => go('latihan')} /><Btn ghost label="Try out" onPress={() => go('tryout')} /></Row>
    <P muted small style={{ marginTop: 14 }}>Bank soal {BANK.length} soal disusun baru mengikuti kisi-kisi, bukan soal asli CAT. Data formasi salinan SSCASN, cek ulang sebelum mendaftar.</P>
  </ScrollView>;
}
