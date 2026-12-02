import { useColorScheme } from 'react-native';
import { useStore } from './store';

const light = { bg: '#f2f4f7', surface: '#ffffff', surface2: '#f7f9fb', ink: '#14202b', muted: '#5b6876', line: '#d9e0e7', accent: '#1b4f8a', accentInk: '#ffffff', accentSoft: '#e2ebf6', mark: '#a96c06', markSoft: '#fbf1dc', good: '#18794a', goodSoft: '#e1f2e8', bad: '#b0352d', badSoft: '#f8e4e2', dark: false };
const dark = { bg: '#0e141a', surface: '#172029', surface2: '#1c2731', ink: '#e6ecf2', muted: '#97a4b1', line: '#2a3642', accent: '#86b5ec', accentInk: '#0e141a', accentSoft: '#1d2e41', mark: '#e6b04e', markSoft: '#33280f', good: '#63c895', goodSoft: '#163326', bad: '#f08e84', badSoft: '#3a1e1c', dark: true };

export function useTheme() {
  const sys = useColorScheme();
  const [st] = useStore();
  const mode = st.theme || 'auto';
  return mode === 'dark' || (mode === 'auto' && sys === 'dark') ? dark : light;
}
