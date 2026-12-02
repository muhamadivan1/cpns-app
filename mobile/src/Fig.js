/* Gambar soal figural, versi react-native-svg dari fungsi fig() di web. */
import React from 'react';
import Svg, { Circle, Polygon, Line, G } from 'react-native-svg';
import { useTheme } from './theme';

const CORNER = [[20, 20], [44, 20], [44, 44], [20, 44]];
export default function Fig({ sp, size = 64 }) {
  const t = useTheme();
  const ff = { fill: t.ink, stroke: t.ink, strokeWidth: 2.5 };
  const fn = { fill: 'none', stroke: t.ink, strokeWidth: 2.5 };
  const out = []; let k = 0;
  (sp || []).forEach(p => {
    const kind = p[0];
    if (kind === 'p') {
      const n = p[1], r = p[2], rot = p[3] || 0, st = p[4] ? ff : fn, cx = p[5] == null ? 32 : p[5], cy = p[6] == null ? 32 : p[6];
      if (!n) out.push(<Circle key={k++} cx={cx} cy={cy} r={r} {...st} />);
      else { const pts = []; for (let i = 0; i < n; i++) { const a = (-90 + rot + i * 360 / n) * Math.PI / 180; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } out.push(<Polygon key={k++} points={pts.join(' ')} {...st} />); }
    } else if (kind === 'a') {
      const cy2 = p[2] || 32;
      out.push(<G key={k++} transform={'rotate(' + p[1] + ' 32 ' + cy2 + ')'}><Line x1="32" y1={cy2 + 16} x2="32" y2={cy2 - 10} {...fn} /><Polygon points={'32,' + (cy2 - 19) + ' 25,' + (cy2 - 8) + ' 39,' + (cy2 - 8)} {...ff} /></G>);
    } else if (kind === 'd') {
      const nd = p[1], y = p[2], gap = nd > 5 ? 7 : 8, x0 = 32 - (nd - 1) * gap / 2;
      for (let j = 0; j < nd; j++) out.push(<Circle key={k++} cx={x0 + j * gap} cy={y} r={2.6} {...ff} />);
    } else if (kind === 'c') {
      const c = CORNER[p[1]]; out.push(<Circle key={k++} cx={c[0]} cy={c[1]} r={5} {...(p[2] ? ff : fn)} />);
    } else if (kind === 't') {
      const nt = p[1], xt = 32 - (nt - 1) * 7 / 2;
      for (let m = 0; m < nt; m++) out.push(<Line key={k++} x1={xt + m * 7} y1="50" x2={xt + m * 7} y2="60" {...fn} />);
    }
  });
  return <Svg width={size} height={size} viewBox="0 0 64 64">{out}</Svg>;
}
