import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from './theme';
import { Card, Html, Row, Tag } from './ui';
import Fig from './Fig';
import { LV, LAMBAT, orderOf } from './skd';

/* Satu soal: stem, pilihan, dan pembahasan bila reveal. */
export default function Question({ q, chosen, reveal, num, total, onPick, time, flagged }) {
  const t = useTheme();
  const ord = orderOf(q);
  const isTkp = q.s === 'TKP';
  return <Card>
    <Row style={{ marginBottom: 8 }}>
      <Text style={{ color: t.muted, fontSize: 13 }}>Soal {num} dari {total}</Text>
      <Tag label={q.s} /><Tag label={q.topic} />{q.lv ? <Tag label={LV[q.lv]} kind={q.lv === 3 ? 'bad' : q.lv === 1 ? 'good' : 'mid'} /> : null}
      {flagged ? <Tag label="Ditandai" kind="mid" /> : null}
    </Row>
    <Html html={q.q} />
    {q.stem ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8, justifyContent: 'center', alignItems: 'center', ...(q.stem.k === 'mat' ? { width: 3 * 74, alignSelf: 'center' } : null) }}>
      {q.stem.f.map((f, i) => <React.Fragment key={i}>
        <View style={{ borderWidth: 1, borderColor: t.line, borderRadius: 8, padding: 3, backgroundColor: t.surface2 }}><Fig sp={f} size={q.stem.k === 'mat' ? 60 : 54} /></View>
        {q.stem.k === 'ana' ? <Text style={{ color: t.ink, fontWeight: '700' }}>{i === 1 ? '=' : ':'}</Text> : null}
      </React.Fragment>)}
      <View style={{ borderWidth: 1, borderColor: t.accent, borderStyle: 'dashed', borderRadius: 8, width: q.stem.k === 'mat' ? 68 : 62, height: q.stem.k === 'mat' ? 68 : 62, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22, fontWeight: '800', color: t.accent }}>?</Text></View>
    </View> : null}
    <View style={{ gap: 8, marginTop: 8, ...(q.of ? { flexDirection: 'row', flexWrap: 'wrap' } : null) }}>
      {ord.map((oi, pos) => {
        const L = 'ABCDE'.charAt(pos);
        let bc = t.line, bg = t.surface;
        if (chosen === oi) { bc = t.accent; bg = t.accentSoft; }
        if (reveal) {
          if (isTkp) { const sc = q.o[oi][1]; if (sc === 5) { bc = t.good; bg = t.goodSoft; } else if (chosen === oi && sc < 3) { bc = t.bad; bg = t.badSoft; } }
          else if (oi === q.a) { bc = t.good; bg = t.goodSoft; } else if (chosen === oi) { bc = t.bad; bg = t.badSoft; }
        }
        return <Pressable key={oi} disabled={reveal} onPress={() => onPick && onPick(oi)} style={({ pressed }) => [{ borderWidth: 1.5, borderColor: bc, backgroundColor: bg, borderRadius: 10, padding: 10, flexDirection: q.of ? 'column' : 'row', alignItems: q.of ? 'center' : 'flex-start', gap: 8, opacity: pressed ? 0.8 : 1 }, q.of && { width: '30%', minWidth: 90 }]}>
          <Text style={{ fontWeight: '800', color: t.accent, width: 18 }}>{L}</Text>
          {q.of ? <Fig sp={q.of[oi]} size={56} /> : <View style={{ flex: 1 }}><Html html={isTkp ? q.o[oi][0] : q.o[oi]} /></View>}
          {reveal && isTkp ? <Text style={{ color: t.muted, fontSize: 12 }}>Skor {q.o[oi][1]}</Text> : null}
        </Pressable>;
      })}
    </View>
    {reveal ? <Explain q={q} chosen={chosen} ord={ord} time={time} /> : null}
  </Card>;
}

function Explain({ q, chosen, ord, time }) {
  const t = useTheme();
  let v, kind;
  if (q.s === 'TKP') { const sc = chosen == null ? 0 : q.o[chosen][1]; v = chosen == null ? 'Tidak dijawab, skor 0.' : 'Skor kamu ' + sc + ' dari 5.'; kind = sc === 5 ? 'good' : sc < 3 ? 'bad' : ''; }
  else { const LA = 'ABCDE'.charAt(ord.indexOf(q.a)); if (chosen === q.a) { v = 'Benar. Jawabannya ' + LA + '.'; kind = 'good'; } else { v = (chosen == null ? 'Tidak dijawab.' : 'Belum tepat.') + ' Jawaban yang benar ' + LA + '.'; kind = 'bad'; } }
  const bg = kind === 'good' ? t.goodSoft : kind === 'bad' ? t.badSoft : t.accentSoft;
  return <View style={{ backgroundColor: bg, borderRadius: 10, padding: 12, marginTop: 12 }}>
    <Text style={{ fontWeight: '800', color: t.ink, marginBottom: 4 }}>{v}</Text>
    <Html html={q.e} />
    {time != null ? <Text style={{ color: t.muted, fontSize: 12, marginTop: 6 }}>Waktu menjawab {time} detik{time > LAMBAT ? ', lebih lama dari rata-rata ' + LAMBAT + ' detik per soal.' : '.'}</Text> : null}
  </View>;
}
