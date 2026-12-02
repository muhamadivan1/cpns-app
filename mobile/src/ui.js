import React from 'react';
import { Pressable, Text, View, TextInput, Linking } from 'react-native';
import { useTheme } from './theme';

export const nf = n => Number(n || 0).toLocaleString('id-ID');
export const dec = (n, k = 1) => (n == null || !isFinite(n) ? '-' : n.toFixed(k).replace('.', ','));
export const rp = n => (n ? 'Rp' + nf(Math.round(n)) : '-');
export const jt = n => (n ? (n / 1e6).toFixed(2).replace('.', ',') + ' jt' : '-');
export const tgl = iso => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
export const title = s => String(s).toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (m, a, b) => a + b.toUpperCase());

export function H1({ children, style }) { const t = useTheme(); return <Text style={[{ fontSize: 24, fontWeight: '800', color: t.ink, marginTop: 8, marginBottom: 6 }, style]}>{children}</Text>; }
export function H2({ children, style }) { const t = useTheme(); return <Text style={[{ fontSize: 17, fontWeight: '700', color: t.ink, marginTop: 16, marginBottom: 6 }, style]}>{children}</Text>; }
export function P({ children, muted, small, bold, style, ...p }) { const t = useTheme(); return <Text {...p} style={[{ color: muted ? t.muted : t.ink, fontSize: small ? 13 : 15, lineHeight: small ? 19 : 22, fontWeight: bold ? '700' : '400' }, style]}>{children}</Text>; }
export function Card({ children, style, onPress }) {
  const t = useTheme(); const s = [{ backgroundColor: t.surface, borderColor: t.line, borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 }, style];
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => [s, pressed && { opacity: 0.8 }]}>{children}</Pressable> : <View style={s}>{children}</View>;
}
export function Row({ children, style, wrap = true }) { return <View style={[{ flexDirection: 'row', flexWrap: wrap ? 'wrap' : 'nowrap', gap: 6, alignItems: 'center' }, style]}>{children}</View>; }
export function Spread({ children, style }) { return <View style={[{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }, style]}>{children}</View>; }
export function Btn({ label, onPress, ghost, small, warn, disabled, style }) {
  const t = useTheme();
  const bg = disabled ? t.line : warn ? t.bad : ghost ? 'transparent' : t.accent;
  return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [{ backgroundColor: bg, borderColor: ghost ? t.line : bg, borderWidth: 1, borderRadius: 10, paddingVertical: small ? 6 : 10, paddingHorizontal: small ? 12 : 16, alignItems: 'center', opacity: pressed ? 0.75 : 1 }, style]}>
    <Text style={{ color: ghost ? t.accent : warn ? '#fff' : t.accentInk, fontWeight: '700', fontSize: small ? 13 : 15 }}>{label}</Text>
  </Pressable>;
}
export function Chip({ label, on, onPress, small }) {
  const t = useTheme();
  return <Pressable onPress={onPress} style={{ borderWidth: 1, borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : t.surface, borderRadius: 99, paddingVertical: small ? 4 : 6, paddingHorizontal: small ? 10 : 13 }}>
    <Text style={{ color: on ? t.accentInk : t.ink, fontWeight: '600', fontSize: small ? 12 : 13 }}>{label}</Text>
  </Pressable>;
}
export function Tag({ label, kind }) {
  const t = useTheme();
  const c = { good: [t.goodSoft, t.good], bad: [t.badSoft, t.bad], mid: [t.markSoft, t.mark] }[kind] || [t.accentSoft, t.accent];
  return <View style={{ backgroundColor: c[0], borderRadius: 99, paddingHorizontal: 9, paddingVertical: 2 }}><Text style={{ color: c[1], fontSize: 12, fontWeight: '700' }}>{label}</Text></View>;
}
export function Kpi({ value, label, small }) {
  const t = useTheme();
  return <View style={{ flex: 1, backgroundColor: t.surface, borderColor: t.line, borderWidth: 1, borderRadius: 10, padding: 10 }}>
    <Text style={{ color: t.ink, fontSize: small ? 17 : 21, fontWeight: '800' }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
    <Text style={{ color: t.muted, fontSize: 12 }}>{label}</Text>
  </View>;
}
export function Field({ label, value, onChangeText, placeholder, numeric, style }) {
  const t = useTheme();
  return <View style={[{ marginBottom: 8, flex: 1, minWidth: 140 }, style]}>
    {label ? <Text style={{ color: t.ink, fontWeight: '600', fontSize: 13, marginBottom: 4 }}>{label}</Text> : null}
    <TextInput value={String(value ?? '')} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={t.muted} keyboardType={numeric ? 'numeric' : 'default'}
      style={{ borderWidth: 1, borderColor: t.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: t.ink, backgroundColor: t.surface }} />
  </View>;
}
export function Track({ pct, kind }) {
  const t = useTheme(); const c = kind === 'good' ? t.good : kind === 'bad' ? t.bad : kind === 'mid' ? t.mark : t.accent;
  return <View style={{ height: 8, backgroundColor: t.accentSoft, borderRadius: 99, overflow: 'hidden' }}><View style={{ width: Math.max(0, Math.min(100, pct)) + '%', height: '100%', backgroundColor: c, borderRadius: 99 }} /></View>;
}
export function Notice({ children, info }) {
  const t = useTheme();
  return <View style={{ borderLeftWidth: 4, borderLeftColor: info ? t.accent : t.mark, backgroundColor: info ? t.accentSoft : t.markSoft, padding: 10, borderTopRightRadius: 10, borderBottomRightRadius: 10, marginBottom: 10 }}>{children}</View>;
}
export function Link({ url, label }) { const t = useTheme(); return <Text style={{ color: t.accent, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(url)}>{label || url}</Text>; }

/* ---------- HTML sederhana ke Text (untuk materi, soal, pembahasan) ---------- */
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ', '&times;': '×', '&divide;': '÷', '&radic;': '√', '&le;': '≤', '&ge;': '≥', '&minus;': '−', '&rarr;': '→', '&hellip;': '…' };
const unent = s => s.replace(/&[a-z#0-9]+;/gi, m => ENT[m] || m);
function inline(html, base, t, k) {
  const parts = []; const re = /<(b|strong|i|em|sup|sub|code)>([\s\S]*?)<\/\1>/gi; let last = 0, m, n = 0;
  const strip = s => unent(s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));
  while ((m = re.exec(html))) {
    if (m.index > last) parts.push(strip(html.slice(last, m.index)));
    const tag = m[1].toLowerCase();
    const st = tag === 'b' || tag === 'strong' ? { fontWeight: '700' } : tag === 'i' || tag === 'em' ? { fontStyle: 'italic' } : tag === 'sup' ? { fontSize: 11 } : { fontFamily: 'monospace' };
    parts.push(<Text key={k + '-' + n++} style={st}>{(tag === 'sup' ? '^' : '') + strip(m[2])}</Text>);
    last = re.lastIndex;
  }
  if (last < html.length) parts.push(strip(html.slice(last)));
  return parts;
}
export function Html({ html, small, muted }) {
  const t = useTheme();
  const base = { color: muted ? t.muted : t.ink, fontSize: small ? 13 : 15, lineHeight: small ? 20 : 23 };
  const src = String(html || '');
  const blocks = []; let i = 0;
  const re = /<(p|ul|ol|table|div|h3|h4)[^>]*>([\s\S]*?)<\/\1>/gi; let last = 0, m;
  const push = (node) => blocks.push(node);
  const text = (s, key, extra) => { if (s.replace(/<[^>]+>/g, '').trim()) push(<Text key={key} style={[base, { marginBottom: 6 }, extra]}>{inline(s.trim(), base, t, key)}</Text>); };
  while ((m = re.exec(src))) {
    if (m.index > last) text(src.slice(last, m.index), 'x' + i++);
    const tag = m[1].toLowerCase(), body = m[2];
    if (tag === 'ul' || tag === 'ol') {
      const items = body.match(/<li[^>]*>[\s\S]*?<\/li>/gi) || [];
      items.forEach((li, j) => push(<View key={'l' + i + '-' + j} style={{ flexDirection: 'row', marginBottom: 4, paddingRight: 8 }}><Text style={[base, { width: 22 }]}>{tag === 'ol' ? j + 1 + '.' : '•'}</Text><Text style={[base, { flex: 1 }]}>{inline(li.replace(/<\/?li[^>]*>/gi, ''), base, t, 'li' + i + j)}</Text></View>));
    } else if (tag === 'table') {
      const rows = body.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
      push(<View key={'t' + i} style={{ borderWidth: 1, borderColor: t.line, borderRadius: 8, marginVertical: 6 }}>{rows.map((r, j) => {
        const cells = (r.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi) || []).map(c => c.replace(/<\/?t[hd][^>]*>/gi, ''));
        return <View key={j} style={{ flexDirection: 'row', borderTopWidth: j ? 1 : 0, borderTopColor: t.line }}>{cells.map((c, x) => <Text key={x} style={[base, { flex: 1, padding: 6, fontSize: 13, fontWeight: /<th/i.test(r) ? '700' : '400' }]}>{inline(c, base, t, 'c' + j + x)}</Text>)}</View>;
      })}</View>);
    } else if (tag === 'h3' || tag === 'h4') text(body, 'h' + i, { fontWeight: '700', fontSize: 16 });
    else if (tag === 'div' && /<(p|ul|ol|table)/i.test(body)) push(<Html key={'d' + i} html={body} small={small} muted={muted} />);
    else text(body, 'p' + i);
    last = re.lastIndex; i++;
  }
  if (last < src.length) text(src.slice(last), 'e' + i);
  return <View>{blocks}</View>;
}
