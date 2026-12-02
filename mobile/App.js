import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadStore, useStore, isReady } from './src/store';
import { useTheme } from './src/theme';
import Home from './src/screens/Home';
import Formasi from './src/screens/Formasi';
import Instansi from './src/screens/Instansi';
import Latihan from './src/screens/Latihan';
import TryOut from './src/screens/TryOut';
import Lainnya from './src/screens/Lainnya';

const TABS = [
  ['beranda', 'Beranda', '⌂'],
  ['formasi', 'Formasi', '⌕'],
  ['instansi', 'Instansi', '▤'],
  ['latihan', 'Latihan', '✎'],
  ['tryout', 'Try Out', '◷'],
  ['lainnya', 'Lainnya', '⋯']
];

function Shell() {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const [st] = useStore();
  const [tab, setTab] = useState('beranda');
  const running = st.sim && !st.sim.done;
  const titles = { beranda: 'CPNS 2026', formasi: 'Cari Formasi', instansi: 'Instansi & Persaingan', latihan: 'Latihan SKD', tryout: 'Try Out SKD', lainnya: 'Alat & Pengaturan' };
  return <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: ins.top }}>
    <StatusBar style={t.dark ? 'light' : 'dark'} />
    <View style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Text style={{ fontSize: 18, fontWeight: '800', color: t.ink }}>{titles[tab]}</Text>
    </View>
    <View style={{ flex: 1 }}>
      {tab === 'beranda' ? <Home go={setTab} /> : tab === 'formasi' ? <Formasi /> : tab === 'instansi' ? <Instansi goFormasi={() => setTab('formasi')} /> : tab === 'latihan' ? <Latihan /> : tab === 'tryout' ? <TryOut /> : <Lainnya />}
    </View>
    <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.surface, paddingBottom: ins.bottom }}>
      {TABS.map(([k, l, ic]) => { const on = tab === k; return <Pressable key={k} onPress={() => setTab(k)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8 }}>
        <Text style={{ fontSize: 18, color: on ? t.accent : t.muted }}>{ic}</Text>
        <Text style={{ fontSize: 11, fontWeight: on ? '800' : '500', color: on ? t.accent : t.muted }}>{l}{k === 'tryout' && running ? ' •' : ''}</Text>
      </Pressable>; })}
    </View>
  </View>;
}

export default function App() {
  const [ok, setOk] = useState(isReady());
  useEffect(() => { loadStore().then(() => setOk(true)); }, []);
  return <SafeAreaProvider>{ok ? <Shell /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator /></View>}</SafeAreaProvider>;
}
