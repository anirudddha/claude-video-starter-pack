import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill} from 'remotion';
import {Blobs, Figure, Line, shadow, useT} from './kit';
import {Burst, C, Finish, Host, Sun, setStyle, useFonts} from './lab';
import {Desk, PAPER, Pin, Sheet, Stamp, Tag} from './case-kit';
import {Backdrop, Stage} from './lab';

// Reference frames for checking that another machine (the AWS VM) renders exactly like the laptop.
// `npm run setup:check` renders frame 45 of each and compares it with setup/reference/*.png.

export const CheckPsych = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#FDE4D6'}}>
      <Blobs t={t} />
      <Line y={300} size={80} words={[['Same', 0.1], ['cast,', 0.2], ['same', 0.3], ['look', 0.4, {color: '#FFFDF8', block: '#FF5B4A'}], ['everywhere ✓ →', 0.5]]} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {shadow(300, 1450)}{shadow(540, 1450)}{shadow(780, 1450)}
        <g transform="translate(300 1300)"><Figure who="you" look={0.5} brow={0.3} /></g>
        <g transform="translate(540 1300)"><Figure who="crush" mood="unsure" raise={1} brow={0} /></g>
        <g transform="translate(780 1300)"><Figure who="boss" talk={0.6} brow={-0.6} /></g>
      </svg>
    </AbsoluteFill>
  );
};

export const CheckCase = () => (
  <AbsoluteFill>
    <Desk t={1.5} />
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <Sheet cx={540} cy={1100} w={900} h={980} dx={0} rot={-1} label="EXHIBIT A" cite="Setup check · 2026">
        <Tag x={-200} y={300} text="SAME FONTS" c={PAPER} />
        <Tag x={200} y={460} text="SAME COLOURS ★ ·" c="#14B8A6" tc="#FFFDF8" />
        <Pin x={0} y={620} />
        <Stamp x={0} y={760} text="MATCH" at={-1} rot={-8} />
      </Sheet>
    </svg>
  </AbsoluteFill>
);

export const Check3D = () => {
  const t = useT();
  setStyle('comic');
  const ready = useFonts();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{background: '#140C30'}}>
      <ThreeCanvas width={1080} height={1920} flat dpr={1} camera={{fov: 30, near: 0.5, far: 400, position: [0, 3.2, 30]}} gl={{antialias: false, powerPreference: 'high-performance'}}>
        <color attach="background" args={['#140C30']} />
        <fog attach="fog" args={['#140C30', 60, 160]} />
        <hemisphereLight args={['#A9B4FF', '#3A1D5E', 0.9]} />
        <Sun look={[0, 1.5, 0]} night={1} wide={1.3} />
        <directionalLight position={[-8, 3, -6]} intensity={1.1} color={C.cyan} />
        <directionalLight position={[8, 1, -5]} intensity={0.9} color={C.pink} />
        <Stage />
        <group position={[0, 1.6, 0]} scale={1.6}><Host t={t} talk={0.5} look={[0.3, 0]} mug={0.6} /></group>
        <Backdrop t={t} x={0} />
        <Finish t={t} bloom={0.13} />
      </ThreeCanvas>
      <Burst t={t} from={0} to={9} x={540} y={360} w={700} text="SAME VM!" size={140} />
    </AbsoluteFill>
  );
};
