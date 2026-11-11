import {AbsoluteFill, Audio, interpolate, staticFile} from 'remotion';
import {Alert, Bubble, Captions, HALO_SECONDS, HEAD, Halo, LX, RX, VOICE} from './halo';
import {BLUE, CORAL, CREAM, Desk, Ease, FLOOR, INK, Laptop, Person, TEAL, YELLOW, blend, mix, prog, sora, span, useT} from './kit';

// Office Psychology Part 2: the halo effect (final, "version C"). Captions, shared parts and thumbnail art live in ./halo.tsx.

type Win = [from: number, to: number, value: number];

// Eased keyframes: [time, value] pairs, smooth move between each pair.
const track = (t: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, from] = keys[i - 1];
    const [b, to] = keys[i];
    if (t >= a) v = from + (to - from) * prog(t, a, b);
  }
  return v;
};

// Boss route: [start time, end time, x]. Walks between spots, off-screen at x 1200.
const BOSS_ROUTE: [number, number][] = [
  [0, 1200], [0.75, 1200], [1.6, 470], [2.3, 470], [2.85, 610], [7.1, 610], [7.9, 1200],
  [33.3, 1200], [34.2, 540], [36.0, 540], [36.5, 610], [38.2, 610], [38.7, 470], [39.95, 470], [40.9, 1200],
];

// Stage camera: [from, to, zoom, focus x]. Text is outside the camera and never moves.
const SHOTS: [number, number, number, number][] = [
  [1.15, 2.3, 0.12, 430],
  [2.4, 4.6, 0.12, 700],
  [12.9, 14.3, 0.16, RX],
  [14.3, 32.8, 0.06, RX],
  [36.1, 38.3, 0.1, 700],
  [38.4, 40.2, 0.1, 400],
  [42.2, 43.8, 0.14, LX],
];

// No mint chapter here: the 1920 study is its own flashback layer with a paper tint.
const MOODS: [number, string][] = [
  [0, '#F7F1E5'],
  [7.9, '#E2E7FF'],
  [10.5, '#FFF0C7'],
  [33.3, '#FFE0EB'],
  [40.3, '#EDE6FF'],
  [44.2, '#FDE4D6'],
  [47.4, '#F4EFE7'],
];

const STAR = 'M 0 -20 L 6 -7 L 20 -6 L 9 4 L 12 19 L 0 11 L -12 19 L -9 4 L -20 -6 L -6 -7 Z';
const SX = 250; // the 1920 soldier

const Blobs = ({t}: {t: number}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    {[[160, 380, 180], [930, 620, 140], [120, 1180, 120], [960, 1560, 200], [560, 1750, 130]].map(([x, y, r], i) => (
      <circle key={i} cx={x + Math.sin(t * 0.35 + i * 1.7) * 40} cy={y + Math.cos(t * 0.3 + i) * 30} r={r} fill="#FFFFFF" opacity={0.32} />
    ))}
  </svg>
);

const Stage = () => {
  const t = useT();
  const people = span(t, 0.2, 47.3, 0.7);
  const breathe = (k: number) => 1 + 0.012 * Math.sin(t * 2.2 + k);
  const pose = (windows: Win[]) => windows.reduce((sum, [a, b, v]) => sum + span(t, a, b, 0.3) * v, 0);
  const blinkOf = (offset: number) => {
    const k = (t + offset) % 3.6;
    return k < 0.14 ? 1 - Math.abs(k - 0.07) / 0.07 : 0;
  };
  const talking = (windows: Win[]) => pose(windows) * Math.abs(Math.sin(t * 13));
  const nodding = (windows: Win[]) => pose(windows) * Math.max(0, Math.sin(t * 9));

  // Extra push into the favourite's halo, which then opens into the flashback.
  const zoom = 1 + SHOTS.reduce((sum, [a, b, z]) => sum + span(t, a, b, 0.6) * z, 0) + 0.16 * span(t, 18.9, 32.8, 1.0);
  const focus = 540 + SHOTS.reduce((sum, [a, b, , x]) => sum + span(t, a, b, 0.6) * (x - 540), 0);
  const camera = `translate(${focus} ${HEAD}) scale(${zoom}) translate(${-focus} ${-HEAD})`;

  const bossX = track(t, BOSS_ROUTE);
  const walking = Math.abs(track(t + 0.05, BOSS_ROUTE) - bossX) > 2;
  const bossBob = walking ? -Math.abs(Math.sin(t * 11)) * 12 : 0;

  const jolt = 16 * span(t, 0.36, 0.75, 0.15);
  const leftWorried = (t > 1.2 && t < 5.0) || (t > 38.6 && t < 40.6);
  const mistake = span(t, 0.36, 4.6, 0.4);
  const screen = (on: number) => mix('#8FB2FF', '#FF8A80', on);
  const leftTyping = pose([[0, 0.3, 1], [8.0, 12.8, 1], [14.3, 19.6, 1]]);
  const rightTyping = pose([[0, 0.3, 1], [5.0, 12.8, 1], [19.0, 19.6, 1]]);
  const sweat = pose([[1.4, 4.6, 1], [38.8, 40.3, 1]]);
  const lift = 14 * span(t, 42.3, 43.2, 0.3);
  const rays = span(t, 42.2, 47.3, 0.8);
  const star = span(t, 15.12, 47.3, 0.5);
  const myStar = span(t, 43.4, 47.3, 0.5);
  const gold = prog(t, 43.2, 43.9);
  const papers = Math.floor(interpolate(t, [38.6, 39.9], [0, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const pattern = prog(t, 39.64, 40.0) * (1 - prog(t, 40.2, 40.6));

  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="halo2-glow">
          <stop offset="0" stopColor={YELLOW} stopOpacity={0.4} />
          <stop offset="1" stopColor={YELLOW} stopOpacity={0} />
        </radialGradient>
      </defs>

      <g opacity={people} transform={camera}>
        <rect x={60} y={FLOOR + 148} width={960} height={10} rx={5} fill={INK} opacity={0.12} />
        {[LX, RX].map((x) => <ellipse key={x} cx={x} cy={FLOOR + 152} rx={140} ry={16} fill={INK} opacity={0.1} />)}
        <ellipse cx={bossX} cy={FLOOR + 150} rx={80} ry={12} fill={INK} opacity={0.1 * (bossX < 1100 ? 1 : 0)} />
        <ellipse cx={RX} cy={HEAD} rx={230} ry={230} fill="url(#halo2-glow)" opacity={span(t, 12.9, 47.3, 0.8)} />

        <g transform={`translate(${LX} ${HEAD - 60}) rotate(${t * 12})`} opacity={rays * 0.5}>
          {Array.from({length: 12}, (_, i) => (
            <path key={i} d="M -18 -150 L 18 -150 L 6 -60 L -6 -60 Z" fill={YELLOW} transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <ellipse cx={LX} cy={HEAD} rx={230} ry={230} fill="url(#halo2-glow)" opacity={rays} />

        <g transform={`translate(${bossX} ${FLOOR + 10 + bossBob}) scale(1.02 ${breathe(3)})`}>
          <Person
            shirt={BLUE}
            hair="#5B5B6B"
            mood={(t > 1.15 && t < 2.3) || (t > 38.4 && t < 40) ? 'flat' : 'happy'}
            look={pose([[1.15, 2.35, -1], [2.9, 7.1, 1], [36.5, 38.2, 1], [38.7, 40.0, -1]])}
            tilt={pose([[2.9, 4.6, 5], [38.7, 40.0, -4]])}
            blink={blinkOf(1.3)}
            talk={talking([[1.65, 2.25, 1], [2.9, 3.6, 1], [36.5, 37.8, 1], [38.75, 39.8, 1]])}
            nod={nodding([[3.0, 3.9, 6], [36.6, 37.4, 6]])}
            brow={pose([[1.15, 2.3, -1], [38.4, 40.0, -1]])}
            raise={pose([[2.9, 3.8, 0.6]])}
          />
          <path d="M 0 -150 L -12 -130 L 0 -70 L 12 -130 Z" fill={INK} />
          <g transform="translate(-52 -88) rotate(-8)">
            <rect x={-32} y={-42} width={64} height={84} rx={8} fill="#C8A274" />
            <rect x={-25} y={-33} width={50} height={68} rx={4} fill={CREAM} />
            <rect x={-13} y={-48} width={26} height={12} rx={4} fill={INK} />
            <path d="M -16 -16 L 16 -16 M -16 -2 L 16 -2 M -16 12 L 8 12" stroke={INK} strokeWidth={4} opacity={0.4} strokeLinecap="round" />
          </g>
        </g>

        <g transform={`translate(${LX} ${FLOOR - lift - jolt}) scale(1 ${breathe(0)})`}>
          <Person
            shirt={TEAL}
            mood={leftWorried ? 'unsure' : 'happy'}
            look={pose([[1.15, 4.7, 1], [5.1, 7.9, 1], [8.2, 10.4, 0.7], [12.9, 14.2, 0.9], [33.6, 40.2, 0.9], [44.3, 47.4, 1]])}
            tilt={pose([[5.1, 7.9, -7], [10.8, 12.2, 4], [12.9, 14.2, 6], [42.2, 43.4, -5]])}
            nod={pose([[38.6, 40.2, 6]]) + nodding([[44.6, 46.4, 5]])}
            blink={blinkOf(0)}
            brow={pose([[1.15, 5.0, 1], [38.6, 40.4, 1]])}
            raise={pose([[0.36, 1.0, 1], [12.9, 13.8, 0.7], [42.2, 43.4, 1]])}
          />
        </g>
        <g transform={`translate(${RX} ${FLOOR - jolt}) scale(1 ${breathe(1.7)})`}>
          <Person
            shirt={CORAL}
            hair="#7A3E1E"
            look={pose([[1.15, 4.7, -1], [8.2, 10.4, -0.7], [33.6, 40.2, -0.8], [44.3, 47.4, -1]])}
            tilt={pose([[3.0, 4.6, 4], [15.0, 19.4, -5], [34.3, 36.0, 3]])}
            nod={nodding([[3.3, 4.1, 5], [44.8, 46.6, 5]])}
            talk={talking([[37.3, 37.9, 0.7]])}
            blink={blinkOf(2.1)}
            brow={pose([[34.3, 36.0, -0.35]])}
            raise={pose([[0.36, 1.0, 1], [12.9, 14.0, 1]])}
          />
        </g>
        <g transform={`translate(${LX + 64} ${HEAD - 34 - lift + sweat * 10})`} opacity={sweat}>
          <path d="M 0 -18 Q 13 0 0 10 Q -13 0 0 -18 Z" fill="#7CC4FF" />
        </g>

        <g transform={`translate(${LX} ${FLOOR - 32})`}>
          <Desk w={230} />
          <g transform="translate(0 -2)"><Laptop glow={mix(screen(mistake), '#FFE08A', gold)} /></g>
          <g transform={`translate(0 -52) scale(${myStar}) rotate(${Math.sin(t * 2 + 1) * 8})`} opacity={myStar}>
            <path d={STAR} fill={YELLOW} stroke={INK} strokeWidth={2} />
          </g>
          {Array.from({length: papers}, (_, i) => (
            <rect key={i} x={-112 + i * 3} y={-10 - i * 9} width={56} height={8} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={2} transform={`rotate(${(i % 2 ? 4 : -3)} -84 ${-10 - i * 9})`} />
          ))}
        </g>
        <g transform={`translate(${RX} ${FLOOR - 32})`}>
          <Desk w={230} />
          <g transform="translate(0 -2)"><Laptop glow={screen(mistake)} /></g>
          <g transform={`translate(0 -52) scale(${star}) rotate(${Math.sin(t * 2) * 8})`} opacity={star}>
            <path d="M 0 -20 L 6 -7 L 20 -6 L 9 4 L 12 19 L 0 11 L -12 19 L -9 4 L -20 -6 L -6 -7 Z" fill={YELLOW} stroke={INK} strokeWidth={2} />
          </g>
        </g>

        {[0, 1].map((side) =>
          [-30, 30].map((dx) => {
            const typing = side ? rightTyping : leftTyping;
            return (
              <circle
                key={`${side}${dx}`}
                cx={(side ? RX : LX) + dx}
                cy={FLOOR - 44 - typing * Math.abs(Math.sin(t * 11 + dx)) * 7}
                r={15}
                fill="#F2C29F"
                opacity={typing}
              />
            );
          }),
        )}

        <Halo x={RX} on={prog(t, 12.92, 13.7)} t={t} />
        <Halo x={LX} on={prog(t, 42.2, 43.2)} t={t} />
        {[[RX, 12.92], [LX, 42.2]].map(([x, at]) =>
          [[-110, -40], [105, -70], [-70, -150], [90, 30]].map(([dx, dy], i) => {
            const k = span(t, at + i * 0.15, at + 1.4 + i * 0.15, 0.3);
            return k > 0.01 ? (
              <path key={`${x}${i}`} transform={`translate(${x + dx} ${HEAD - 112 + dy}) scale(${k}) rotate(${t * 60})`} d="M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z" fill={YELLOW} />
            ) : null;
          }),
        )}

        <Bubble x={330} y={880} w={250} tail={110} on={span(t, 1.65, 2.3, 0.3)}>
          <path d="M -90 0 l 20 -22 l 20 22 l 20 -22 l 20 22 l 20 -22 l 20 22 l 20 -22 l 20 22" fill="none" stroke={CORAL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </Bubble>
        <Bubble x={730} y={880} w={300} tail={-130} on={span(t, 2.9, 4.6, 0.35)}>
          <text y={14} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={40} fill={TEAL}>It's okay!</text>
        </Bubble>

        {[0, 2].map((i) => (
          <path
            key={i}
            d={`M ${RX} ${HEAD - 280} L ${RX + (i - 1) * 120} ${HEAD - 250}`}
            stroke={TEAL}
            strokeWidth={5}
            strokeDasharray="10 9"
            opacity={span(t, 17.2 + i * 0.5, 19.4, 0.4)}
          />
        ))}
        {[0, 1, 2].map((i) => (
          <Ease key={i} x={RX + (i - 1) * 120} y={HEAD - 250 + (i === 1 ? -30 : 0)} on={span(t, i === 1 ? 15.12 : 17.36 + i * 0.5, 19.4, 0.4)} s={0.85}>
            <circle r={40} fill={i === 1 ? YELLOW : TEAL} />
            {i === 1 ? (
              <path d="M 0 -24 L 7 -8 L 24 -7 L 11 4 L 15 21 L 0 12 L -15 21 L -11 4 L -24 -7 L -7 -8 Z" fill={CREAM} />
            ) : (
              <path d="M -16 2 L -4 14 L 18 -12" fill="none" stroke={CREAM} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </Ease>
        ))}

        <Bubble x={RX + 60} y={830} w={210} tail={-60} on={span(t, 37.3, 40.2, 0.4)}>
          <text y={14} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={40} fill={INK} opacity={0.6}>oops</text>
        </Bubble>
        <path d={`M ${LX - 110} 900 L ${LX} 870 L ${LX + 110} 900`} fill="none" stroke={CORAL} strokeWidth={6} strokeDasharray="12 10" opacity={pattern} />
        {[0, 1, 2].map((i) => (
          <Alert key={i} x={LX - 110 + i * 110} y={900 - (i % 2) * 30} on={span(t, 38.9 + i * 0.25, 40.2, 0.35)} />
        ))}
      </g>

    </svg>
  );
};

// 1920 flashback: opens out of the favourite's halo, closes back into the soldier's halo.
const Flashback = () => {
  const t = useT();
  if (t < 19.4 || t > 33.7) return null;
  const open = prog(t, 19.45, 20.35);
  const close = prog(t, 32.9, 33.65);
  const opening = t < 26;
  const cx = opening ? RX : SX;
  const cy = opening ? HEAD - 135 : HEAD - 112;
  const r = (70 + 2300 * open) * (1 - close);
  const ring = (open > 0 && open < 0.98) || (close > 0.02 && close < 1) ? 1 : 0;
  const blinkOf = (offset: number) => {
    const k = (t + offset) % 3.6;
    return k < 0.14 ? 1 - Math.abs(k - 0.07) / 0.07 : 0;
  };
  const rows: [string, number][] = [['Good-looking', 26.0], ['Smarter', 27.78], ['More loyal', 28.76], ['Better leader', 29.7]];
  const haloOn = prog(t, 26.0, 26.7);

  return (
    <>
      <AbsoluteFill style={{background: '#EFE6D2', clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <radialGradient id="c-soldier-glow">
              <stop offset="0" stopColor={YELLOW} stopOpacity={0.45} />
              <stop offset="1" stopColor={YELLOW} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={60} y={FLOOR + 148} width={960} height={10} rx={5} fill={INK} opacity={0.12} />
          <ellipse cx={SX} cy={FLOOR + 152} rx={110} ry={14} fill={INK} opacity={0.1} />
          <ellipse cx={SX} cy={HEAD} rx={220} ry={220} fill="url(#c-soldier-glow)" opacity={haloOn} />
          <g transform={`translate(${SX} ${FLOOR}) scale(1 ${1 + 0.012 * Math.sin(t * 2.2)})`}>
            <Person shirt="#7A8C45" hair="#3B3B2E" helmet="#5F6F34" look={0.7} blink={blinkOf(0.8)} brow={0} raise={0.8 * span(t, 26.0, 27.2, 0.3)} />
          </g>
          <Halo x={SX} on={haloOn} t={t} />
          {[[-100, -40], [95, -70], [-60, -150], [80, 30]].map(([dx, dy], i) => {
            const k = span(t, 26.0 + i * 0.15, 27.4 + i * 0.15, 0.3);
            return k > 0.01 ? <path key={i} transform={`translate(${SX + dx} ${HEAD - 112 + dy}) scale(${k}) rotate(${t * 60})`} d="M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z" fill={YELLOW} /> : null;
          })}

          <text x={710} y={930} textAnchor="middle" fontFamily={sora} fontWeight={600} fontSize={34} fill={INK} opacity={0.7 * prog(t, 20.6, 21.3)}>Officers rate a soldier</text>
          {rows.map(([label, at], i) => {
            const y = 1010 + i * 108;
            const p = prog(t, at, at + 0.7);
            const spread = prog(t, 31.1 + i * 0.25, 31.6 + i * 0.25);
            return (
              <g key={label}>
                <path d={`M ${SX + 70} ${HEAD - 112} L 420 ${y}`} stroke={YELLOW} strokeWidth={5} strokeDasharray="10 9" opacity={0.9 * spread} />
                <text x={420} y={y + 12} fontFamily={sora} fontWeight={800} fontSize={34} fill={INK} opacity={0.35 + 0.65 * p}>{label}</text>
                <rect x={730} y={y - 21} width={245} height={42} rx={21} fill={INK} opacity={0.08} />
                <rect x={730} y={y - 21} width={Math.max(42, 245 * 0.92 * p)} height={42} rx={21} fill={mix(i === 0 ? TEAL : CORAL, YELLOW, spread)} opacity={p > 0 ? 1 : 0} />
                <Ease x={1005} y={y} on={span(t, at + 0.6, 33.0, 0.35)} s={0.55}>
                  <path d={STAR} fill={YELLOW} transform={`rotate(${t * 40 + i * 20})`} />
                </Ease>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={YELLOW} strokeWidth={16} opacity={ring * Math.min(1, r / 160)} />
      </svg>
    </>
  );
};

export const HaloReel = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: blend(MOODS, t)}}>
      <Audio src={staticFile(VOICE)} />
      <Blobs t={t} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * (t / HALO_SECONDS)})`}}>
        <Stage />
        <Flashback />
        <Captions />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
