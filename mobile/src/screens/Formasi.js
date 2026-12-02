import React, { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, Switch, Text, TextInput, View, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useStore } from '../store';
import { Btn, Card, Chip, Field, H2, Kpi, P, Row, Spread, Tag, nf, dec, jt, rp, tgl, title } from '../ui';
import { FD, F0, JENJANG, SKBJ, filtered, grouped, sorted, activeCount, rasio, bknOf, level, skbLabel, skbKind, favKey } from '../fx';

const SORTS = [['butuh', 'Kebutuhan'], ['rasio', 'Paling sepi'], ['gaji', 'Gaji'], ['lokasi', 'Lokasi'], ['nama', 'Nama']];

export default function Formasi() {
  const t = useTheme();
  const [st, set] = useStore();
  const f = { ...F0, ...(st.f || {}) };
  const setF = patch => set(s => ({ f: { ...F0, ...(s.f || {}), ...patch } }));
  const [showFilter, setShowFilter] = useState(false);
  const [detail, setDetail] = useState(null);
  const [showFav, setShowFav] = useState(false);
  const df = useDeferredValue(f);
  const key = JSON.stringify(df) + JSON.stringify(st.bkn);
  const { gs, tot, insN } = useMemo(() => {
    const rows = filtered(df, st);
    const insN = new Set(rows.map(r => r[1])).size;
    return { gs: sorted(grouped(rows, df.grup), df.sort, st), tot: rows.reduce((a, r) => a + r[7], 0), insN };
  }, [key]);
  const n = activeCount(f);

  const header = <View>
    <P muted small style={{ marginBottom: 8 }}>{nf(FD.meta.baris)} baris formasi SSCASN, diambil {tgl(FD.meta.diambil)}. Rasio per instansi dari data BKN {tgl(FD.meta.bknTanggal)}.</P>
    <TextInput value={f.q} onChangeText={q => setF({ q })} placeholder="Cari jabatan, instansi, lokasi" placeholderTextColor={t.muted}
      style={{ borderWidth: 1, borderColor: t.line, borderRadius: 10, padding: 10, color: t.ink, backgroundColor: t.surface, marginBottom: 8 }} />
    <Row style={{ marginBottom: 8 }}>
      <Btn small label={'Filter' + (n ? ' (' + n + ')' : '')} onPress={() => setShowFilter(true)} />
      <Chip small label="Per jabatan" on={f.grup === 'jab'} onPress={() => setF({ grup: 'jab' })} />
      <Chip small label="Per lokasi" on={f.grup === 'lok'} onPress={() => setF({ grup: 'lok' })} />
      <Chip small label={'Tersimpan ' + Object.keys(st.fav || {}).length} onPress={() => setShowFav(true)} />
    </Row>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 10 }}>
      {SORTS.map(([k, l]) => <Chip key={k} small label={'Urut: ' + l} on={f.sort === k} onPress={() => setF({ sort: k })} />)}
    </ScrollView>
    <Row wrap={false} style={{ gap: 8, marginBottom: 10 }}>
      <Kpi value={nf(tot)} label="kebutuhan" small /><Kpi value={nf(gs.length)} label={f.grup === 'jab' ? 'jabatan' : 'lokasi'} small /><Kpi value={insN} label="instansi" small />
    </Row>
  </View>;

  return <View style={{ flex: 1 }}>
    <FlatList data={gs} keyExtractor={g => g.key} ListHeaderComponent={header} contentContainerStyle={{ padding: 14, paddingBottom: 40 }}
      initialNumToRender={8} windowSize={7} maxToRenderPerBatch={10}
      ListEmptyComponent={<P muted>Tidak ada formasi yang cocok. Kurangi filter.</P>}
      renderItem={({ item }) => <FCard g={item} grup={f.grup} st={st} onOpen={() => setDetail(item)} />} />
    <FilterModal visible={showFilter} onClose={() => setShowFilter(false)} f={f} setF={setF} reset={() => set({ f: { ...F0, sort: f.sort, grup: f.grup } })} count={tot} />
    <Modal visible={!!detail} animationType="slide" onRequestClose={() => setDetail(null)}>{detail ? <Detail g={detail} st={st} set={set} onClose={() => setDetail(null)} /> : null}</Modal>
    <Modal visible={showFav} animationType="slide" onRequestClose={() => setShowFav(false)}><FavList st={st} set={set} onClose={() => setShowFav(false)} /></Modal>
  </View>;
}

const FCard = React.memo(function FCard({ g, grup, st, onOpen }) {
  const t = useTheme(); const r = g.r, i = r[1], sk = FD.skb[r[16]], x = rasio(i, st);
  const loc = grup === 'jab' ? nf(g.rows.length) + ' lokasi' : FD.lok[r[6]].split(' | ').slice(-2).join(' · ');
  return <Card onPress={onOpen}>
    <Spread style={{ alignItems: 'flex-start' }}>
      <View style={{ flex: 1 }}><P bold>{title(FD.jab[r[2]])}</P><P muted small numberOfLines={2}>{FD.ins[i].singkat} · {loc}{r[0] ? ' · ' + FD.event[r[0]] : ''}</P></View>
      <Text style={{ fontSize: 20, fontWeight: '800', color: t.ink }}>{nf(g.jml)}</Text>
    </Spread>
    <Row style={{ marginTop: 8 }}>
      <Tag label={skbLabel(sk)} kind={skbKind(sk)} />
      <Tag label={x ? dec(x.p) + ' pelamar/kursi' : 'rasio -'} kind={level(x && x.p)[0]} />
      <Tag label={jt(g.gmin) + ' – ' + jt(g.gmax)} />
      <Tag label={'Usia ' + r[8] + '–' + r[9]} />
      {FD.flags.filter(fl => r[17] & fl[0]).map(fl => <Tag key={fl[0]} label={fl[1]} />)}
      {r[12] ? <Tag label="Butuh STR" /> : null}
    </Row>
    <P muted small style={{ marginTop: 6 }}>{Object.keys(g.jf).map(j => title(FD.jf[j]) + ' ' + nf(g.jf[j])).join(', ')} · {FD.grp[r[4]]}</P>
  </Card>;
});

function Sec({ title: tt, children, hint }) { return <View style={{ marginBottom: 14 }}><P bold style={{ marginBottom: 6 }}>{tt}</P>{children}{hint ? <P muted small style={{ marginTop: 4 }}>{hint}</P> : null}</View>; }
function tog(arr, v) { return arr.indexOf(v) >= 0 ? arr.filter(x => x !== v) : [...arr, v]; }

function FilterModal({ visible, onClose, f, setF, reset, count }) {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const [provOpen, setProvOpen] = useState(false);
  const [pq, setPq] = useState('');
  const pendSug = useMemo(() => { if (pq.length < 3) return []; const q = pq.toLowerCase(); return FD.pend.filter(p => p.toLowerCase().includes(q)).slice(0, 8); }, [pq]);
  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: ins.top }}>
      <Spread style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
        <Btn ghost small label="Atur ulang" onPress={reset} />
        <P bold>Filter</P>
        <Btn small label={'Lihat ' + nf(count)} onPress={onClose} />
      </Spread>
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Sec title="Jurusan atau prodi saya" hint="Cocokkan dengan nama pendidikan di SSCASN. Ketik sebagian, misalnya 'sistem informasi'.">
          <Field value={f.prodi} onChangeText={v => { setF({ prodi: v }); setPq(v); }} placeholder="contoh: S-1 Sistem Informasi" />
          {pendSug.length ? <Row>{pendSug.map(p => <Chip key={p} small label={p} onPress={() => { setF({ prodi: p }); setPq(''); }} />)}</Row> : null}
          <Row>{['S-1 Sistem Informasi', 'S-2 Sistem Informasi', 'Informatika'].map(p => <Chip key={p} small label={p} on={f.prodi === p} onPress={() => setF({ prodi: f.prodi === p ? '' : p })} />)}</Row>
        </Sec>
        <Sec title="Jenis seleksi"><Row><Chip small label="Semua" on={f.ev < 0} onPress={() => setF({ ev: -1 })} />{FD.event.map((e, i) => <Chip key={i} small label={e.replace('Seleksi CASN ', '')} on={f.ev === i} onPress={() => setF({ ev: i })} />)}</Row></Sec>
        <Sec title="Tahap SKB" hint="Hanya CAT berarti tanpa psikotes, wawancara, kesamaptaan, atau praktik.">
          <Row>{Object.keys(SKBJ).map(k => <Chip key={k} small label={SKBJ[k]} on={f.skb.includes(k)} onPress={() => setF({ skb: tog(f.skb, k) })} />)}</Row>
        </Sec>
        <Sec title="Harus ada tes"><Row>{Object.keys(FD.tes).map(k => <Chip key={k} small label={FD.tes[k]} on={f.tesIn.includes(k)} onPress={() => setF({ tesIn: tog(f.tesIn, k) })} />)}</Row></Sec>
        <Sec title="Tanpa tes"><Row>{Object.keys(FD.tes).map(k => <Chip key={k} small label={'Tanpa ' + FD.tes[k].toLowerCase()} on={f.tesOut.includes(k)} onPress={() => setF({ tesOut: tog(f.tesOut, k) })} />)}</Row></Sec>
        <Sec title="Jenjang pendidikan"><Row>{JENJANG.map((j, i) => <Chip key={i} small label={j[0]} on={f.jen.includes(i)} onPress={() => setF({ jen: tog(f.jen, i) })} />)}</Row></Sec>
        <Sec title="Jenis formasi"><Row>{FD.jf.map((j, i) => <Chip key={i} small label={title(j)} on={f.jf.includes(i)} onPress={() => setF({ jf: tog(f.jf, i) })} />)}</Row></Sec>
        <Sec title="Instansi"><Row>{FD.ins.map((x, i) => ({ x, i })).sort((a, b) => (a.x.singkat < b.x.singkat ? -1 : 1)).map(o => <Chip key={o.i} small label={o.x.singkat} on={f.ins.includes(o.i)} onPress={() => setF({ ins: tog(f.ins, o.i) })} />)}</Row></Sec>
        <Sec title="Provinsi penempatan" hint="Ditebak dari teks lokasi. Kantor pusat dan regional dipisah.">
          <Btn ghost small label={f.prov >= 0 ? FD.prov[f.prov] : 'Semua provinsi'} onPress={() => setProvOpen(!provOpen)} />
          {provOpen ? <Row style={{ marginTop: 8 }}><Chip small label="Semua" on={f.prov < 0} onPress={() => { setF({ prov: -1 }); setProvOpen(false); }} />{FD.prov.map((p, i) => <Chip key={i} small label={p} on={f.prov === i} onPress={() => { setF({ prov: i }); setProvOpen(false); }} />)}</Row> : null}
        </Sec>
        <Sec title="Syarat pendaftaran">
          {[['noToefl', 'Tanpa sertifikat bahasa asing saat daftar'], ['noSehat', 'Tanpa surat sehat/BMI'], ['noNikah', 'Tanpa syarat belum menikah'], ['noSkck', 'Tanpa SKCK'], ['dis', 'Terbuka untuk disabilitas']].map(([k, l]) =>
            <Spread key={k} style={{ marginBottom: 4 }}><P style={{ flex: 1 }}>{l}</P><Switch value={!!f[k]} onValueChange={v => setF({ [k]: v })} /></Spread>)}
          <Row style={{ marginTop: 4 }}>{[[0, 'STR: semua'], [1, 'Butuh STR'], [2, 'Tanpa STR']].map(([v, l]) => <Chip key={v} small label={l} on={f.str === v} onPress={() => setF({ str: v })} />)}</Row>
        </Sec>
        <Sec title="Angka">
          <Row style={{ alignItems: 'flex-start' }}>
            <Field numeric label="Usia saya" value={f.usia} onChangeText={v => setF({ usia: v })} />
            <Field numeric label="Gaji maks. min (juta)" value={f.gaji} onChangeText={v => setF({ gaji: v })} />
            <Field numeric label="Kebutuhan min" value={f.butuh} onChangeText={v => setF({ butuh: v })} />
            <Field numeric label="Rasio instansi maks" value={f.rasio} onChangeText={v => setF({ rasio: v })} />
          </Row>
        </Sec>
      </ScrollView>
    </View>
  </Modal>;
}

function Detail({ g, st, set, onClose }) {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const r = g.r, i = r[1], I = FD.ins[i], sk = FD.skb[r[16]], b = bknOf(i, st), x = rasio(i, st), fk = favKey(r), fav = st.fav && st.fav[fk];
  const [allLok, setAllLok] = useState(false);
  const rows = g.rows.slice().sort((a, c) => c[7] - a[7]);
  const KV = ({ k, children }) => <View style={{ flexDirection: 'row', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: t.line, gap: 10 }}><Text style={{ width: 110, color: t.muted, fontWeight: '600', fontSize: 13 }}>{k}</Text><View style={{ flex: 1 }}>{children}</View></View>;
  return <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: ins.top }}>
    <Spread style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Btn ghost small label="Tutup" onPress={onClose} />
      <Btn small label={fav ? 'Tersimpan' : 'Simpan'} onPress={() => set(s => { const fv = { ...(s.fav || {}) }; if (fv[fk]) delete fv[fk]; else fv[fk] = { jab: FD.jab[r[2]], ins: I.singkat, jml: g.jml, skb: sk.bobot }; return { fav: fv }; })} />
    </Spread>
    <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 60 }}>
      <P bold style={{ fontSize: 20, lineHeight: 26 }}>{title(FD.jab[r[2]])}</P>
      <P muted>{I.nama} · {FD.event[r[0]]}</P>
      <Row wrap={false} style={{ gap: 8, marginVertical: 12 }}>
        <Kpi small value={nf(g.jml)} label="kebutuhan" /><Kpi small value={jt(g.gmax)} label="penghasilan maks" /><Kpi small value={x ? dec(x.p) : '-'} label="pelamar/kursi" />
      </Row>
      <KV k="Pendidikan"><P>{FD.grp[r[4]]}</P></KV>
      <KV k="Prodi diterima"><Row>{r[5].map(p => <Tag key={p} label={FD.pend[p]} />)}</Row></KV>
      <KV k="Usia"><P>{r[8]} sampai {r[9]} tahun</P></KV>
      <KV k="Penghasilan"><P>{rp(r[10])} sampai {rp(r[11])}</P></KV>
      <KV k="Tahap SKB"><Tag label={skbLabel(sk)} kind={skbKind(sk)} /><P small style={{ marginTop: 4 }}>{sk.bobot}</P>{I.skb.catatan ? <P small muted>{I.skb.catatan}</P> : null}</KV>
      <KV k="Persaingan">{b ? <><P>{nf(b.pelamar)} pelamar, {nf(b.submit)} submit, kuota {nf(I.kuota)}</P><P small muted>{b.manual ? 'Input manual ' : 'Data BKN '}{tgl(b.at)}. Angka per jabatan belum dirilis BKN.</P></> : <P muted>Belum ada data</P>}</KV>
      <KV k="STR"><P>{r[12] ? 'Wajib' : 'Tidak'}</P></KV>
      <H2>Uraian tugas</H2><P>{FD.desc[r[14]] || '-'}</P>
      <H2>Dokumen yang diunggah</H2>
      {r[15].map((s, k) => { const tx = FD.syarat[s]; return <View key={k} style={{ flexDirection: 'row', gap: 6, marginBottom: 6 }}><P>{k + 1}.</P><P style={{ flex: 1 }}>{tx[0] === '~' ? '(Opsional) ' : ''}{tx.replace(/^~/, '').replace(/<[^>]+>/g, '')}</P></View>; })}
      <H2>Lokasi ({nf(rows.length)})</H2>
      {(allLok ? rows.slice(0, 400) : rows.slice(0, 15)).map((q, k) => <View key={k} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: t.line }}>
        <Spread><P small style={{ flex: 1 }}>{FD.lok[q[6]]}</P><P bold>{nf(q[7])}</P></Spread>
        <P small muted>{FD.prov[FD.lokProv[q[6]]]} · {title(FD.jf[q[3]])}</P>
      </View>)}
      {rows.length > 15 && !allLok ? <Btn ghost small style={{ marginTop: 8 }} label={'Tampilkan semua lokasi'} onPress={() => setAllLok(true)} /> : null}
      <Btn style={{ marginTop: 16 }} label="Buka SSCASN untuk mendaftar" onPress={() => Linking.openURL(FD.meta.sumber)} />
    </ScrollView>
  </View>;
}

function FavList({ st, set, onClose }) {
  const t = useTheme(); const ins = useSafeAreaInsets(); const keys = Object.keys(st.fav || {});
  return <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: ins.top }}>
    <Spread style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: t.line }}><P bold>Formasi tersimpan</P><Btn ghost small label="Tutup" onPress={onClose} /></Spread>
    <ScrollView contentContainerStyle={{ padding: 14 }}>
      {!keys.length ? <P muted>Belum ada. Buka detail formasi lalu tekan Simpan.</P> : keys.map(k => { const v = st.fav[k]; const ii = FD.ins.findIndex(x => x.singkat === v.ins); const x = ii >= 0 ? rasio(ii, st) : null; return <Card key={k}>
        <P bold>{title(v.jab)}</P><P muted small>{v.ins} · {nf(v.jml)} kebutuhan · {x ? dec(x.p) + ' pelamar/kursi' : 'rasio -'}</P><P small style={{ marginTop: 4 }}>{v.skb}</P>
        <Btn ghost small style={{ marginTop: 8, alignSelf: 'flex-start' }} label="Hapus" onPress={() => set(s => { const fv = { ...s.fav }; delete fv[k]; return { fav: fv }; })} />
      </Card>; })}
      <P muted small>Kamu hanya boleh memilih satu formasi di SSCASN dan tidak bisa diubah setelah submit.</P>
    </ScrollView>
  </View>;
}
