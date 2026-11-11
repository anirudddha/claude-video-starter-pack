import type {ReactNode} from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadSora} from '@remotion/google-fonts/Sora';

// Shared building blocks for Whyvine psychology reels: colours, timing helpers, captions, end card, characters.

export const {fontFamily: sora} = loadSora('normal', {weights: ['600', '800'], subsets: ['latin']});

/* ---------- time ---------- */

// All timing is absolute seconds, matching the transcript.
export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

// Smooth ease-out 0 -> 1 between two times.
export const prog = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

/* ---------- colours ---------- */

export const INK = '#1C1B26';
export const CORAL = '#FF5B4A';
export const BLUE = '#3B5BFF';
export const TEAL = '#14B8A6';
export const YELLOW = '#FFC83D';
export const CREAM = '#FFFDF8';
export const GREEN = '#214C3B';
export const FLOOR = 1300;
const CHAR_INK = '#16161D';
const SKIN = '#F2C29F';
const GRAY = '#9A9AA8';

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const [x, y] = [hex(a), hex(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};
export const span = (t: number, a: number, b: number, d = 0.5) => prog(t, a, a + d) * (1 - prog(t, b, b + d));

// Background drifts between soft tints, one per chapter.
export const blend = (moods: [number, string][], t: number) => {
  let c = moods[0][1];
  for (const [at, color] of moods) c = mix(c, color, prog(t, at - 0.3, at + 0.9));
  return c;
};

/* ---------- text ---------- */

export type Word = [text: string, at: number, opts?: {color?: string; block?: string}];

export const Line = ({y, size, words, until, weight = 800}: {y: number; size: number; words: Word[]; until?: number; weight?: number}) => {
  const t = useT();
  const out = until === undefined ? 0 : prog(t, until, until + 0.35);
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 80,
        width: 920,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: size * 0.26,
        rowGap: size * 0.1,
        fontFamily: sora,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.12,
        letterSpacing: '-0.02em',
        opacity: 1 - out,
        transform: `translateY(${-out * 24}px)`,
      }}
    >
      {words.map(([text, at, o], i) => {
        const a = prog(t, at, at + 0.5);
        const b = prog(t, at + 0.1, at + 0.55);
        return (
          <span
            key={i}
            style={{
              position: 'relative',
              display: 'inline-block',
              opacity: a,
              transform: `translateY(${(1 - a) * 28}px) scale(${0.94 + 0.06 * a})`,
              padding: o?.block ? `0 ${size * 0.14}px` : undefined,
            }}
          >
            {o?.block && (
              <span style={{position: 'absolute', inset: `${size * 0.04}px 0 0 0`, background: o.block, transform: `scaleX(${b})`, transformOrigin: 'left', borderRadius: size * 0.16}} />
            )}
            <span style={{position: 'relative', color: o?.color ?? INK}}>{text}</span>
          </span>
        );
      })}
    </div>
  );
};

// Gentle entrance: fade and settle from 85% scale, no bounce.
export const Ease = ({x, y, on, s = 1, children}: {x: number; y: number; on: number; s?: number; children: ReactNode}) =>
  on <= 0.001 ? null : (
    <g transform={`translate(${x} ${y + (1 - on) * 30}) scale(${s * (0.85 + 0.15 * on)})`} opacity={on}>
      {children}
    </g>
  );

// Whyvine sign-off: "Follow" at `follow`, logo just after, then "Notice the why." on the three spoken times.
export const EndCard = ({follow, notice}: {follow: number; notice: [number, number, number]}) => {
  const t = useT();
  const logo = follow + 0.14;
  return (
    <div style={{opacity: span(t, follow - 0.46, 999, 0.7)}}>
      <Line y={360} size={64} weight={600} words={[['Follow', follow]]} />
      <Img
        src={staticFile('icons/whyvine-logo.png')}
        style={{
          position: 'absolute',
          top: 420,
          left: 140,
          width: 800,
          height: 800,
          opacity: prog(t, logo, logo + 0.7),
          transform: `scale(${0.92 + 0.08 * prog(t, logo, logo + 0.8)})`,
        }}
      />
      <Line y={1110} size={70} words={[['Notice', notice[0]], ['the', notice[1]], ['why.', notice[2], {color: CREAM, block: GREEN}]]} />
    </div>
  );
};

/* ---------- characters ---------- */

export type Mood = 'happy' | 'flat' | 'unsure';

// Optional acting props (all default to a still, front-facing pose):
// look: eyes -1 (left) .. 1 (right); blink: 0 open .. 1 shut; tilt: head roll in degrees;
// nod: head drop in px; talk: 0..1 open mouth.
export const Person = ({shirt = BLUE, hair = CHAR_INK, mood = 'happy', gray = false, look = 0, blink = 0, tilt = 0, nod = 0, talk = 0, brow, raise = 0, helmet}: {
  shirt?: string;
  hair?: string;
  mood?: Mood;
  gray?: boolean;
  look?: number;
  blink?: number;
  tilt?: number;
  nod?: number;
  talk?: number;
  brow?: number; // eyebrows: -1 angry .. 1 worried. Omit for no brows.
  raise?: number; // 0..1 lifts the brows (surprise)
  helmet?: string; // colour of a soldier's helmet
}) => {
  const skin = gray ? '#C9C9D3' : SKIN;
  const top = gray ? GRAY : shirt;
  const h = gray ? '#7C7C8A' : hair;
  const eye = Math.max(0.8, 6 * (1 - blink));
  return (
    <g>
      <path d="M -78 0 L -78 -92 Q -78 -158 0 -158 Q 78 -158 78 -92 L 78 0 Z" fill={top} />
      <g transform={`translate(0 ${nod}) rotate(${tilt} 0 -165)`}>
        <circle cy={-218} r={56} fill={skin} />
        <path d="M -58 -222 Q -60 -286 0 -286 Q 62 -286 58 -222 Q 30 -262 -58 -222 Z" fill={h} />
        {brow !== undefined &&
          [-1, 1].map((side) => (
            <path
              key={side}
              d={`M ${side * 30 + look * 6} ${-238 - raise * 9} L ${side * 10 + look * 6} ${-238 - raise * 9}`}
              stroke={CHAR_INK}
              strokeWidth={6}
              strokeLinecap="round"
              transform={`rotate(${side * brow * 14} ${side * 20 + look * 6} ${-238 - raise * 9})`}
            />
          ))}
        {helmet && <path d="M -66 -232 Q -64 -300 0 -300 Q 64 -300 66 -232 L 78 -226 L -78 -226 Z" fill={helmet} />}
        <ellipse cx={-20 + look * 8} cy={-216} rx={6} ry={eye} fill={CHAR_INK} />
        <ellipse cx={20 + look * 8} cy={-216} rx={6} ry={eye} fill={CHAR_INK} />
        {talk > 0.05 ? (
          <ellipse cx={look * 4} cy={-190} rx={11} ry={3 + 9 * talk} fill={CHAR_INK} />
        ) : (
          <>
            {mood === 'happy' && <path d="M -18 -194 Q 0 -178 18 -194" fill="none" stroke={CHAR_INK} strokeWidth={6} strokeLinecap="round" />}
            {mood === 'flat' && <path d="M -14 -190 L 14 -190" stroke={CHAR_INK} strokeWidth={6} strokeLinecap="round" />}
            {mood === 'unsure' && <path d="M -16 -188 Q 0 -198 16 -186" fill="none" stroke={CHAR_INK} strokeWidth={6} strokeLinecap="round" />}
          </>
        )}
        {mood === 'happy' && !gray && (
          <>
            <circle cx={-34} cy={-198} r={9} fill={CORAL} opacity={0.45} />
            <circle cx={34} cy={-198} r={9} fill={CORAL} opacity={0.45} />
          </>
        )}
      </g>
    </g>
  );
};

export const Desk = ({w = 340, c = CHAR_INK}: {w?: number; c?: string}) => (
  <g>
    <rect x={-w / 2} y={0} width={w} height={24} rx={8} fill={c} />
    <rect x={-w / 2 + 24} y={24} width={18} height={150} fill={c} />
    <rect x={w / 2 - 42} y={24} width={18} height={150} fill={c} />
  </g>
);

export const Laptop = ({c = '#2A2A36', glow = '#8FB2FF'}: {c?: string; glow?: string}) => (
  <g>
    <rect x={-70} y={-96} width={140} height={92} rx={10} fill={c} />
    <rect x={-60} y={-86} width={120} height={72} rx={6} fill={glow} />
    <rect x={-90} y={-6} width={180} height={12} rx={6} fill={c} />
  </g>
);
