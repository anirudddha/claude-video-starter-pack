import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/google-fonts/CourierPrime';
import {CORAL, INK, SPARK, YELLOW, prog, sora, useT} from './kit';

// Shared look for the celebrity "case files" series (first made for celeb01, MrBeast, deleted 2026-12-04):
// dark desk, paper sheets that slide in and out, polaroid photo prints, red stamps, tags, pins.
// See series-guides/celebrity-case-files.md for how they are used.

export const {fontFamily: mono} = loadFont('normal', {weights: ['400', '700'], subsets: ['latin']});
export const DESK = '#1D2033';
export const MANILA = '#E2C48A';
export const PAPER = '#FBF7EE';
export const RED = '#C8322B';
export const CORK = '#B98A5C';
export const PURPLE = '#8B6CFF';

/* ---------- helpers ---------- */

export const smooth = (k: number) => k * k * (3 - 2 * k);
// a sheet slides in from the right and out to the left
export const slide = (t: number, [a, b]: readonly [number, number]) => {
  const i = 1 - smooth(prog(t, a - 0.05, a + 0.5));
  const o = smooth(prog(t, b - 0.05, b + 0.45));
  return {dx: i * 1100 - o * 1100, rot: i * 7 - o * 7, on: t > a - 0.1 && t < b + 0.5};
};
export const typed = (text: string, t: number, t0: number, cps = 32) => text.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
export const T = ({x = 0, y = 0, s = 26, c = INK, a = 'middle', w = 700, f = mono, children, o = 1}: {x?: number; y?: number; s?: number; c?: string; a?: 'middle' | 'start' | 'end'; w?: number; f?: string; children: ReactNode; o?: number}) => (
  <text x={x} y={y + s * 0.35} textAnchor={a} fontFamily={f} fontWeight={w} fontSize={s} fill={c} opacity={o}>{children}</text>
);
export const Pin = ({x, y, c = RED}: {x: number; y: number; c?: string}) => (
  <g transform={`translate(${x} ${y})`}><circle r={13} fill={c} stroke={INK} strokeWidth={3} /><circle cx={-4} cy={-4} r={4} fill="#fff" opacity={0.6} /></g>
);
export const Stamp = ({x, y, text, at, rot = -10, s = 1, c = RED}: {x: number; y: number; text: string; at: number; rot?: number; s?: number; c?: string}) => {
  const t = useT();
  const k = prog(t, at, at + 0.16);
  if (k <= 0) return null;
  const w = text.length * 34 * s + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1.5 - 0.5 * k)})`} opacity={0.9 * k}>
      <rect x={-w / 2} y={-46} width={w} height={92} rx={10} fill="none" stroke={c} strokeWidth={8} />
      <rect x={-w / 2 + 10} y={-36} width={w - 20} height={72} rx={6} fill="none" stroke={c} strokeWidth={3} />
      <T s={52} c={c}>{text}</T>
    </g>
  );
};
// A paper sheet on the desk with an exhibit header.
export const Sheet = ({cx, cy, w, h, dx, rot, label, cite, children}: {cx: number; cy: number; w: number; h: number; dx: number; rot: number; label: string; cite: string; children: ReactNode}) => (
  <g transform={`translate(${cx + dx} ${cy}) rotate(${rot})`}>
    <rect x={-w / 2 + 16} y={-h / 2 + 22} width={w} height={h} rx={8} fill="#000" opacity={0.35} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={PAPER} />
    {Array.from({length: Math.floor(h / 44)}, (_, i) => <path key={i} d={`M ${-w / 2 + 30} ${-h / 2 + 120 + i * 44} L ${w / 2 - 30} ${-h / 2 + 120 + i * 44}`} stroke="#E6DFCF" strokeWidth={2} />)}
    <T x={-w / 2 + 36} y={-h / 2 + 44} s={34} c={RED} a="start">{label}</T>
    <T x={w / 2 - 36} y={-h / 2 + 46} s={22} c="#6E6A80" a="end" w={400}>{cite}</T>
    <path d={`M ${-w / 2 + 30} ${-h / 2 + 82} L ${w / 2 - 30} ${-h / 2 + 82}`} stroke={INK} strokeWidth={3} />
    <g transform={`translate(0 ${-h / 2})`}>{children}</g>
  </g>
);
// Rotate a point around (cx, cy) by deg and shift by dx (for placing HTML photos on a sliding sheet).
export const place = (x: number, y: number, cx: number, cy: number, deg: number, dx: number) => {
  const r = (deg * Math.PI) / 180;
  return [cx + dx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r), cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r)];
};
// A clipped print of a real photo (HTML so Remotion waits for the image). x, y = centre.
export const Print = ({src, x, y, w, h, rot = 0, tag, pos = '50% 30%', zoom = 1, o = 1, clip = true}: {src: string; x: number; y: number; w: number; h: number; rot?: number; tag: string; pos?: string; zoom?: number; o?: number; clip?: boolean}) => {
  if (o <= 0.01) return null;
  const style: CSSProperties = {position: 'absolute', left: x - w / 2, top: y - (h + 72) / 2, width: w, padding: '14px 14px 0', background: '#FBF8F1', boxShadow: '0 20px 44px rgba(0,0,0,.5)', transform: `rotate(${rot}deg)`, opacity: o, boxSizing: 'border-box'};
  return (
    <div style={style}>
      <div style={{width: w - 28, height: h, overflow: 'hidden', background: '#222'}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${zoom})`, filter: 'saturate(0.8) contrast(1.06) sepia(0.1)'}} />
      </div>
      <div style={{height: 58, lineHeight: '58px', textAlign: 'center', fontFamily: mono, fontWeight: 700, fontSize: 22, color: INK, letterSpacing: '0.06em'}}>{tag}</div>
      {clip && (
        <svg width={60} height={110} viewBox="0 0 60 110" style={{position: 'absolute', top: -40, left: 34}}>
          <path d="M 18 100 L 18 20 A 12 12 0 0 1 42 20 L 42 86 A 8 8 0 0 1 26 86 L 26 30" fill="none" stroke="#9AA0B4" strokeWidth={6} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
export const sparkles = (cx: number, cy: number, r: number, t: number, o: number, n = 5) =>
  o < 0.01 ? null : Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + t * 0.6;
    return <path key={i} d={SPARK} transform={`translate(${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r * 0.8}) scale(${(0.5 + 0.25 * Math.sin(t * 4 + i)) * o})`} fill={YELLOW} stroke={INK} strokeWidth={2.5} />;
  });
export const Bill = ({x, y, r}: {x: number; y: number; r: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-60} y={-28} width={120} height={56} rx={6} fill="#8CCB8A" stroke={INK} strokeWidth={3} /><circle r={16} fill="none" stroke={INK} strokeWidth={3} /><T s={22} f={sora} w={800}>$</T></g>
);
export const Brain = ({glow, t}: {glow: number; t: number}) => (
  <g>
    <path d="M -150 60 Q -215 16 -178 -58 Q -188 -146 -96 -156 Q -42 -214 28 -166 Q 114 -198 150 -128 Q 220 -96 182 -10 Q 208 70 124 92 Q 64 134 0 96 Q -80 134 -150 60 Z" fill="#FFB3C7" stroke={INK} strokeWidth={6} />
    <path d="M -100 -40 Q -60 -90 -10 -60 M 20 -110 Q 60 -60 110 -80 M -120 30 Q -60 0 -20 40 M 40 10 Q 90 50 140 20" fill="none" stroke="#E58AA6" strokeWidth={6} strokeLinecap="round" />
    <circle cx={10} cy={10} r={30 + 26 * glow} fill={YELLOW} opacity={0.25 + 0.55 * glow * (0.8 + 0.2 * Math.sin(t * 8))} />
    <circle cx={10} cy={10} r={18} fill="#FF9F1C" stroke={INK} strokeWidth={4} opacity={0.4 + 0.6 * glow} />
  </g>
);
export const Gift = ({s = 1}: {s?: number}) => (
  <g transform={`scale(${s})`}><rect x={-30} y={-26} width={60} height={50} rx={6} fill={CORAL} stroke={INK} strokeWidth={4} /><rect x={-34} y={-38} width={68} height={16} rx={4} fill={CORAL} stroke={INK} strokeWidth={4} /><path d="M 0 -38 L 0 24" stroke={YELLOW} strokeWidth={8} /><path d="M 0 -38 Q -20 -60 -26 -44 Q -20 -36 0 -38 Q 20 -60 26 -44 Q 20 -36 0 -38" fill={YELLOW} stroke={INK} strokeWidth={3} /></g>
);
export const Tag = ({x, y, text, c = PAPER, tc = INK, on = 1, w}: {x: number; y: number; text: string; c?: string; tc?: string; on?: number; w?: number}) => {
  if (on <= 0.01) return null;
  const ww = w ?? text.length * 19 + 70;
  return (
    <g transform={`translate(${x} ${y + (1 - on) * 30}) rotate(${-2 + (text.length % 4)})`} opacity={on}>
      <rect x={-ww / 2 + 8} y={-30} width={ww} height={64} rx={8} fill="#000" opacity={0.3} />
      <rect x={-ww / 2} y={-34} width={ww} height={64} rx={8} fill={c} stroke={INK} strokeWidth={3} />
      <T y={-2} s={30} c={tc}>{text}</T>
    </g>
  );
};

/* ---------- background ---------- */

export const Desk = ({t}: {t: number}) => (
  <AbsoluteFill style={{background: DESK}}>
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 22}, (_, i) => <path key={i} d={`M -20 ${560 + i * 64 + Math.sin(i * 1.7) * 14} Q 540 ${560 + i * 64 + Math.cos(i) * 22} 1100 ${560 + i * 64 - Math.sin(i) * 12}`} fill="none" stroke="#262A40" strokeWidth={3} />)}
      <circle cx={540} cy={1150} r={900} fill="url(#lamp)" />
      <defs>
        <radialGradient id="lamp"><stop offset="0" stopColor="#FFE9B8" stopOpacity={0.16} /><stop offset="1" stopColor="#FFE9B8" stopOpacity={0} /></radialGradient>
        <radialGradient id="vig"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      </defs>
      {Array.from({length: 18}, (_, i) => { const x = (i * 211 + t * (8 + (i % 5) * 3)) % 1080; const y = 600 + ((i * 337 + t * (5 + (i % 3) * 4)) % 1300); return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#FFF3D6" opacity={0.12 + 0.08 * Math.sin(t + i)} />; })}
      <rect width={1080} height={1920} fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);

