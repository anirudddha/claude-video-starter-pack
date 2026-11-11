import {Thumbnail} from './thumbnail';
import {BLUE, CORAL, CREAM, Desk, EndCard, Ease, FLOOR, INK, Laptop, Line, Person, TEAL, YELLOW, sora} from './kit';

// Office Psychology, Part 2: the halo effect.
export const VOICE = 'voice/ElevenLabs_2026-11-09T12_45_47_Henry - Deep, Professional, and Soothing_pvc_s44_sim75_v4.mp3';
export const HALO_SECONDS = 52;

export const LX = 300;
export const RX = 780;
export const HEAD = FLOOR - 218;

export const Halo = ({x, on, t}: {x: number; on: number; t: number}) =>
  on <= 0.001 ? null : (
    <g transform={`translate(${x} ${HEAD - 112 + Math.sin(t * 2.4 + x) * 6})`} opacity={on}>
      <ellipse rx={92} ry={34} fill={YELLOW} opacity={0.25 * on} />
      <ellipse rx={66} ry={20} fill="none" stroke={YELLOW} strokeWidth={12} transform={`scale(${0.8 + 0.2 * on})`} />
    </g>
  );

export const Alert = ({x, y, on}: {x: number; y: number; on: number}) => (
  <Ease x={x} y={y} on={on} s={0.9}>
    <circle r={34} fill={CORAL} />
    <text y={17} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={50} fill={CREAM}>!</text>
  </Ease>
);

export const Bubble = ({x, y, w, tail, on, children}: {x: number; y: number; w: number; tail: number; on: number; children: React.ReactNode}) => (
  <Ease x={x} y={y} on={on}>
    <rect x={-w / 2} y={-55} width={w} height={110} rx={40} fill={CREAM} stroke={INK} strokeWidth={6} />
    <path d={`M ${tail - 22} 52 L ${tail + 26} 100 L ${tail + 22} 52`} fill={CREAM} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={tail - 18} y={44} width={36} height={14} fill={CREAM} />
    {children}
  </Ease>
);

// All on-screen text for this video.
export const Captions = () => (
  <>
    <Line y={330} size={120} until={1.0} words={[['Same', 0], ['mistake.', 0.36, {color: CORAL}]]} />
    <Line y={290} size={80} until={4.6} words={[['You', 1.12], ['get', 1.48], ['a', 1.64], ['lecture.', 1.76, {color: CREAM, block: CORAL}]]} />
    <Line y={410} size={80} until={4.6} words={[['They', 2.32], ['get', 2.6], ['"it\'s', 3.0], ['okay."', 3.54, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={74} until={7.95} words={[['Why', 5.1], ['does', 5.38], ['the', 5.52], ["boss's", 5.64], ['favorite', 6.1, {color: CREAM, block: BLUE}], ['get', 6.52], ['away', 6.74], ['with', 6.9], ['everything?', 7.1]]} />
    <Line y={330} size={60} weight={600} until={10.5} words={[['Office', 8.14], ['Psychology', 8.74]]} />
    <Line y={420} size={140} until={10.5} words={[['Part', 9.68, {color: CREAM, block: INK}], ['2', 10.2, {color: CREAM, block: INK}]]} />
    <Line y={330} size={100} until={12.2} words={[["It's", 10.84], ['not', 11.34], ['random.', 11.54]]} />
    <Line y={290} size={60} weight={600} until={13.85} words={[["It's", 12.3], ['called', 12.62]]} />
    <Line y={380} size={120} until={13.85} words={[['the', 12.78], ['halo', 12.92, {color: INK, block: YELLOW}], ['effect', 13.24]]} />
    <Line y={290} size={70} until={19.6} words={[['When', 13.98], ['we', 14.48], ['like', 14.58], ['one', 14.82, {color: CORAL}], ['thing', 15.12, {color: CORAL}], ['about', 15.36], ['a', 15.56], ['person,', 15.7], ['our', 16.32], ['brain', 16.7], ['assumes', 16.96], ['everything', 17.36, {color: CREAM, block: BLUE}], ['else', 17.84], ['is', 18.62], ['good', 18.76, {color: CREAM, block: TEAL}], ['too.', 18.94]]} />
    <Line y={290} size={70} until={24.1} words={[['In', 19.74], ['1920,', 20.04, {color: CREAM, block: BLUE}], ['psychologist', 21.12], ['Edward', 21.7], ['Thorndike', 22.0], ['noticed', 22.68], ['this', 23.04], ['in', 23.3], ['the', 23.44], ['army.', 23.54]]} />
    <Line y={290} size={70} until={30.25} words={[['Officers', 24.28], ['who', 24.88], ['rated', 25.04], ['a', 25.28], ['soldier', 25.46], ['good-looking', 26.0, {color: CREAM, block: TEAL}], ['also', 26.58], ['rated', 27.26], ['him...', 27.58]]} />
    <Line y={290} size={80} until={33.4} words={[['One', 30.38], ['good', 30.94], ['impression', 31.1, {color: INK, block: YELLOW}], ['spreads', 32.18], ['to', 32.48], ['everything.', 32.7, {color: CORAL}]]} />
    <Line y={270} size={60} weight={600} until={40.3} words={[['Once', 34.04], ['your', 34.24], ['boss', 34.38], ['decides', 34.66], ['someone', 35.06], ['is', 35.38], ['good,', 35.56]]} />
    <Line y={425} size={64} until={40.3} words={[['their', 36.1], ['mistakes', 36.42], ['look', 36.92], ['like', 37.18], ['accidents,', 37.34, {color: CREAM, block: TEAL}]]} />
    <Line y={625} size={70} until={40.3} words={[['yours', 38.52, {color: CORAL}], ['look', 38.92], ['like', 39.46], ['patterns.', 39.64, {color: CREAM, block: CORAL}]]} />
    <Line y={330} size={90} until={41.75} words={[['But', 40.4], ["here's", 40.86], ['the', 41.1], ['twist.', 41.22, {color: CREAM, block: CORAL}]]} />
    <Line y={330} size={90} until={44.25} words={[['The', 41.86], ['halo', 42.2, {color: INK, block: YELLOW}], ['can', 42.52], ['work', 42.8], ['for', 42.98], ['you', 43.14, {color: CORAL}], ['too.', 43.44]]} />
    <Line y={290} size={60} weight={600} until={47.4} words={[['Next', 44.4], ['part', 44.64]]} />
    <Line y={380} size={80} until={47.4} words={[['How', 45.14], ['to', 45.52], ['make', 45.64], ['the', 45.78], ['halo', 45.92, {color: INK, block: YELLOW}], ['work', 46.24], ['in', 46.58], ['your', 46.78], ['favor', 47.08, {color: CORAL}]]} />
    <EndCard follow={47.84} notice={[49.34, 49.92, 50.22]} />
  </>
);

const HaloArt = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <defs>
      <radialGradient id="thumb-halo">
        <stop offset="0" stopColor={YELLOW} stopOpacity={0.55} />
        <stop offset="1" stopColor={YELLOW} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={810} cy={1080} rx={300} ry={300} fill="url(#thumb-halo)" />
    <rect x={100} y={1505} width={880} height={12} rx={6} fill={INK} opacity={0.12} />
    <g transform="translate(540 1370) scale(1.15)">
      <Person shirt={BLUE} hair="#5B5B6B" />
      <path d="M 0 -150 L -12 -130 L 0 -70 L 12 -130 Z" fill={INK} />
    </g>
    <g transform="translate(270 1360) scale(1.15)"><Person shirt={TEAL} mood="unsure" /></g>
    <g transform="translate(810 1360) scale(1.15)"><Person shirt={CORAL} hair="#7A3E1E" /></g>
    <g transform="translate(270 1323) scale(1.15)"><Desk w={230} /><g transform="translate(0 -2)"><Laptop glow="#FF8A80" /></g></g>
    <g transform="translate(810 1323) scale(1.15)"><Desk w={230} /><g transform="translate(0 -2)"><Laptop glow="#FF8A80" /></g></g>
    <g transform="translate(810 975)">
      <ellipse rx={100} ry={36} fill={YELLOW} opacity={0.3} />
      <ellipse rx={74} ry={22} fill="none" stroke={YELLOW} strokeWidth={14} />
    </g>
    <g transform="translate(270 950)">
      <circle r={40} fill={CORAL} />
      <text y={20} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={58} fill={CREAM}>!</text>
    </g>
  </svg>
);

export const HaloThumbnail = () => (
  <Thumbnail
    tag="THE HALO EFFECT · PART 2"
    lines={[["The boss's"], ['favorite', true]]}
    footer="Same mistake. Different rules."
    bg="#FFF0C7"
    logo="icons/whyvine-logo.png"
    art={<HaloArt />}
  />
);
