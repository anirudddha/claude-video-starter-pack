import type {ComponentProps, ReactNode} from 'react';
import {Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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

// x / w: the text column (defaults fit a 1080-wide reel; landscape videos pass a wider column).
export const Line = ({y, size, words, until, weight = 800, x = 80, w = 920}: {y: number; size: number; words: Word[]; until?: number; weight?: number; x?: number; w?: number}) => {
  const t = useT();
  const out = until === undefined ? 0 : prog(t, until, until + 0.35);
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: x,
        width: w,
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
// tail: a different last line instead of "Notice the why." (e.g. "so you don't miss the next part.").
export const EndCard = ({follow, notice, tail}: {follow: number; notice?: [number, number, number]; tail?: Word[]}) => {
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
      {tail ? (
        <Line y={1110} size={56} words={tail} />
      ) : (
        notice && <Line y={1110} size={70} words={[['Notice', notice[0]], ['the', notice[1]], ['why.', notice[2], {color: CREAM, block: GREEN}]]} />
      )}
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

// The coworker: Person with long hair.
export const Them = (props: ComponentProps<typeof Person>) => (
  <g>
    <path d="M -62 -236 Q -74 -130 -66 -112 L 66 -112 Q 74 -130 62 -236 Z" fill={props.gray ? '#7C7C8A' : '#3B2A20'} />
    <Person shirt={CORAL} hair="#3B2A20" {...props} />
  </g>
);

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

/* ---------- acting, staging and camera ---------- */

export type Win = [from: number, to: number, value: number];

// Eased keyframes: [time, value] pairs, smooth move between each pair (e.g. a walking route).
export const track = (t: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, from] = keys[i - 1];
    const [b, to] = keys[i];
    if (t >= a) v = from + (to - from) * prog(t, a, b);
  }
  return v;
};

// Acting helpers. pose([[from, to, value]]) eases each value in and out of its window.
export const acting = (t: number) => {
  const pose = (windows: Win[]) => windows.reduce((sum, [a, b, v]) => sum + span(t, a, b, 0.3) * v, 0);
  return {
    pose,
    blinkOf: (offset: number) => {
      const k = (t + offset) % 3.6;
      return k < 0.14 ? 1 - Math.abs(k - 0.07) / 0.07 : 0;
    },
    talking: (windows: Win[]) => pose(windows) * Math.abs(Math.sin(t * 13)),
    nodding: (windows: Win[]) => pose(windows) * Math.max(0, Math.sin(t * 9)),
    breathe: (k: number) => 1 + 0.012 * Math.sin(t * 2.2 + k),
  };
};

// Stage camera: shots are [from, to, zoom, focus x]; it scales around (focus, centerY). Text sits outside it.
export const stageCamera = (t: number, shots: [number, number, number, number][], centerY: number, extraZoom = 0) => {
  const zoom = 1 + shots.reduce((sum, [a, b, z]) => sum + span(t, a, b, 0.6) * z, 0) + extraZoom;
  const focus = 540 + shots.reduce((sum, [a, b, , x]) => sum + span(t, a, b, 0.6) * (x - 540), 0);
  return `translate(${focus} ${centerY}) scale(${zoom}) translate(${-focus} ${-centerY})`;
};

export const STAR = 'M 0 -20 L 6 -7 L 20 -6 L 9 4 L 12 19 L 0 11 L -12 19 L -9 4 L -20 -6 L -6 -7 Z';
export const SPARK = 'M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z';

// Soft white circles drifting behind everything.
export const Blobs = ({t}: {t: number}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    {[[160, 380, 180], [930, 620, 140], [120, 1180, 120], [960, 1560, 200], [560, 1750, 130]].map(([x, y, r], i) => (
      <circle key={i} cx={x + Math.sin(t * 0.35 + i * 1.7) * 40} cy={y + Math.cos(t * 0.3 + i) * 30} r={r} fill="#FFFFFF" opacity={0.32} />
    ))}
  </svg>
);

/* ---------- sound effects ---------- */

// One cue = [time in seconds, file name in 01_raw/sfx (no extension), volume 0..1].
// Files are peak-levelled to -3 dB, so 0.15-0.35 sits under the voice.
export type Cue = [at: number, name: string, volume?: number];

// gain scales every cue at once: the one knob to turn if the effects feel too loud or too quiet.
export const Sfx = ({cues, gain = 1}: {cues: Cue[]; gain?: number}) => {
  const {fps} = useVideoConfig();
  return (
    <>
      {cues.map(([at, name, volume = 0.25], i) => (
        <Sequence key={i} from={Math.round(at * fps)} layout="none">
          <Audio src={staticFile(`sfx/${name}.mp3`)} volume={Math.min(1, volume * gain)} />
        </Sequence>
      ))}
    </>
  );
};

// Background music. keys = [time in seconds, volume] points; volume moves in a straight line between them.
// Keep it far under the voice (about 0.1-0.13 while someone speaks) and lift it only where nobody talks.
export const Music = ({src, keys, loop = false}: {src: string; keys: [number, number][]; loop?: boolean}) => {
  const {fps} = useVideoConfig();
  return (
    <Audio
      src={staticFile(src)}
      loop={loop}
      volume={(f) => interpolate(f / fps, keys.map((k) => k[0]), keys.map((k) => k[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
  );
};

/* ---------- shared props (first drawn for Parts 4 and 5, reused since) ---------- */

export const HEART = 'M 0 22 C -44 -4 -36 -42 -10 -38 C -3 -37 0 -31 0 -28 C 0 -31 3 -37 10 -38 C 36 -42 44 -4 0 22 Z';

// Characters who walk get legs. Origin = bottom of the torso; feet land LEG px lower.
export const LEG = 146;
export const Legs = ({swing = 0, c = '#2A2A36'}: {swing?: number; c?: string}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 30} -8) rotate(${s * swing})`}>
        <rect x={-14} y={0} width={28} height={LEG - 4} rx={13} fill={c} />
        <ellipse cx={s * 6} cy={LEG - 6} rx={22} ry={11} fill={INK} />
      </g>
    ))}
  </g>
);

// Hand-held props (origin = torso bottom).
export const Phone = ({glow = '#8FB2FF'}: {glow?: string}) => (
  <g transform="translate(52 -92) rotate(-8)">
    <rect x={-20} y={-34} width={40} height={68} rx={8} fill={INK} />
    <rect x={-15} y={-27} width={30} height={52} rx={4} fill={glow} />
    <circle cx={-6} cy={22} r={15} fill="#F2C29F" />
  </g>
);
export const Mug = ({c = CREAM}: {c?: string}) => (
  <g>
    <path d="M -20 -34 L 20 -34 L 16 0 L -16 0 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 20 -26 q 14 2 0 16" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

export const Dots = ({c = INK}: {c?: string}) => (
  <g>
    {[-16, 0, 16].map((x) => <circle key={x} cx={x} r={5} fill={c} />)}
  </g>
);
export const ClockFace = () => (
  <g>
    <circle r={26} fill={CREAM} stroke={INK} strokeWidth={5} />
    <path d="M 0 0 L 0 -15 M 0 0 L 12 6" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);

// Chai glass and tiffin box.
export const Chai = () => (
  <g>
    {[-5, 6].map((x) => <path key={x} d={`M ${x} -38 q 5 -8 0 -16 q -5 -8 0 -16`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.35} />)}
    <path d="M -16 -32 L 16 -32 L 12 0 L -12 0 Z" fill="#C98A4B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -15 -26 L 15 -26" stroke={CREAM} strokeWidth={4} opacity={0.6} />
  </g>
);
export const Tiffin = () => (
  <g>
    <rect x={-40} y={-30} width={80} height={30} rx={8} fill="#B8BCC8" stroke={INK} strokeWidth={3} />
    <rect x={-33} y={-25} width={30} height={18} rx={4} fill={YELLOW} />
    <rect x={3} y={-25} width={30} height={18} rx={4} fill={TEAL} />
  </g>
);

// The manager (series cast): blue shirt, grey hair, ink tie.
export const Boss = (props: ComponentProps<typeof Person>) => (
  <g>
    <Person shirt={BLUE} hair="#9A9AA8" {...props} />
    <path d="M -10 -158 L 10 -158 L 6 -110 L 0 -98 L -6 -110 Z" fill={INK} />
  </g>
);

/* ---------- full figure with arms, bubbles (first drawn for Part 15) ---------- */

export type Hand = [x: number, y: number];
// A full figure with arms. Origin = torso bottom. Hands are in the same space (shoulders at +-64, -118).
export const Figure = ({who = 'you', legs = true, swing = 0, hands = [[-92, -24], [92, -24]], big = 1, children, ...p}: {who?: 'you' | 'crush' | 'other' | 'boss'; swing?: number; hands?: [Hand, Hand]; big?: number; legs?: boolean; children?: ReactNode} & ComponentProps<typeof Person>) => {
  const c = p.gray ? '#9A9AA8' : p.shirt ?? (who === 'crush' ? CORAL : who === 'boss' ? BLUE : TEAL);
  return (
    <g>
      {legs && <Legs swing={swing} />}
      {who === 'crush' ? <Them {...p} /> : who === 'boss' ? <Boss {...p} /> : <Person {...p} shirt={c} />}
      {hands.map(([x, y], i) => {
        const s = i ? 1 : -1;
        return (
          <g key={i}>
            <path d={`M ${s * 64} -118 Q ${s * 98} ${(y - 118) / 2 + 10} ${x} ${y}`} fill="none" stroke={INK} strokeWidth={32} strokeLinecap="round" opacity={0.16} />
            <path d={`M ${s * 64} -118 Q ${s * 98} ${(y - 118) / 2 + 10} ${x} ${y}`} fill="none" stroke={c} strokeWidth={28} strokeLinecap="round" />
            <circle cx={x} cy={y} r={17 * big} fill={SKIN} stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}
      {children}
    </g>
  );
};

export const Bubble = ({w = 200, h = 80, fill = CREAM, tail = 0, children}: {w?: number; h?: number; fill?: string; tail?: number; children: ReactNode}) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.4} fill={fill} stroke={INK} strokeWidth={4} />
    {tail !== 0 && <path d={`M ${tail * 10} ${h / 2 - 3} L ${tail * 36} ${h / 2 + 24} L ${tail * 44} ${h / 2 - 3}`} fill={fill} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {children}
  </g>
);
export const T = ({s = 30, y = 0, c = INK, children}: {s?: number; y?: number; c?: string; children: ReactNode}) => (
  <text y={y + s * 0.36} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={s} fill={c}>{children}</text>
);


/* ---------- generated captions (first used in Part 18) ---------- */

// CAPS: [sentence, size]; "word^c" puts a colour block behind a word (b blue, c coral, t teal, y yellow, k ink).
// Every word is checked against the transcript; a caption fades 0.3 s before the next one's first word but keeps its last word up 0.32 s,
// and if the voice is too quick the next caption's words are held back.
const COL: Record<string, string> = {b: BLUE, c: CORAL, t: TEAL, y: YELLOW, k: INK};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');

export type Cap = {words: Word[]; until: number; size: number};
export const buildCaptions = (WORDS: [string, number, number][], CAPS: [string, number][], FOLLOW: number): Cap[] => {
  let i = 0;
  const caps: Cap[] = CAPS.map(([text, size]) => ({
    size,
    until: 0,
    words: text.split(' ').map((tok): Word => {
      const [txt, c] = tok.split('^');
      const w = WORDS[i++];
      if (norm(w[0]) !== norm(txt)) throw new Error(`caption word "${txt}" != transcript "${w[0]}"`);
      return [txt, w[1], c ? {color: CREAM, block: COL[c]} : undefined];
    }),
  }));
  // Fade 0.3 s before the next caption's first word, but keep the last word up 0.32 s; if the voice is too quick, hold the next words back.
  caps.forEach((c, k) => {
    const last = c.words[c.words.length - 1][1];
    const next = caps[k + 1]?.words[0][1] ?? FOLLOW - 0.46;
    c.until = Math.max(next - 0.3, last + 0.32);
    const n = caps[k + 1];
    if (n) n.words = n.words.map(([tx, at, o], j) => [tx, Math.max(at, c.until + 0.28 + j * 0.08), o]);
  });
  return caps;
};
// The words after `name` (e.g. "so you don't miss the next part." after "Follow Whyvine").
export const tailAfter = (WORDS: [string, number, number][], name: string): Word[] => WORDS.slice(WORDS.findIndex((w) => w[0] === name) + 1).map(([tx, at]): Word => [tx, at]);

/* ---------- hand-held props (origin = the hand) ---------- */

export const Heart = ({s = 1, c = CORAL}: {s?: number; c?: string}) => <path d={HEART} transform={`scale(${s})`} fill={c} stroke={INK} strokeWidth={3 / s} />;

export const MugHeld = ({x, y, steam = 0, t = 0}: {x: number; y: number; steam?: number; t?: number}) => (
  <g transform={`translate(${x} ${y})`}>
    {steam > 0.01 &&
      [-6, 7].map((dx, i) => (
        <path key={dx} d={`M ${dx} -44 q 6 -9 0 -18 q -6 -9 0 -18`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.3 * steam * (0.6 + 0.4 * Math.sin(t * 3 + i))} />
      ))}
    <path d="M -20 -34 L 20 -34 L 17 4 Q 16 10 10 10 L -10 10 Q -16 10 -17 4 Z" fill={CREAM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={-33} rx={17} ry={4} fill="#2B1A12" />
    <path d="M 20 -24 q 15 2 0 18" fill="none" stroke={INK} strokeWidth={4} />
    <circle cy={6} r={15} fill={SKIN} stroke={INK} strokeWidth={2.5} />
  </g>
);

export const PhoneHeld = ({x, y, glow = '#8FB2FF', children}: {x: number; y: number; glow?: string; children?: ReactNode}) => (
  <g transform={`translate(${x} ${y}) rotate(-6)`}>
    <rect x={-22} y={-40} width={44} height={74} rx={9} fill={INK} />
    <rect x={-17} y={-33} width={34} height={58} rx={5} fill={glow} />
    {children}
    <circle cx={-8} cy={26} r={15} fill={SKIN} stroke={INK} strokeWidth={2.5} />
  </g>
);


export const Envelope = ({s = 1}: {s?: number}) => (
  <g transform={`scale(${s})`}>
    <rect x={-30} y={-20} width={60} height={40} rx={5} fill={CREAM} stroke={INK} strokeWidth={4} />
    <path d="M -28 -17 L 0 4 L 28 -17" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <text x={0} y={16} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={12} fill={BLUE}>RE:</text>
  </g>
);


/* ---------- small staging helpers (first shared in Part 22) ---------- */

// A hand that eases to targets inside time windows: moves = [from, to, [x, y]].
export const hand = (t: number, base: Hand, moves: [number, number, Hand][]): Hand => {
  let [x, y] = base;
  for (const [a, b, [tx, ty]] of moves) {
    const k = span(t, a, b, 0.3);
    x += (tx - base[0]) * k;
    y += (ty - base[1]) * k;
  }
  return [x, y];
};
export const shadow = (x: number, y: number, rx = 100) => <ellipse cx={x} cy={y} rx={rx} ry={14} fill={INK} opacity={0.1} />;
