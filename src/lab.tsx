import {useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadDraft} from '@remotion/google-fonts/ArchitectsDaughter';
import {loadFont as loadToy} from '@remotion/google-fonts/Fredoka';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';

// Shared kit for the system design series: toon 3D with ink outlines, holograms, comic text, the jar host.

const bangersFont = loadBangers('normal', {weights: ['400'], subsets: ['latin']});
const monoFont = loadMono('normal', {weights: ['700'], subsets: ['latin']});
export const bangers = bangersFont.fontFamily;
export const mono = monoFont.fontFamily;
const draftFont = loadDraft('normal', {weights: ['400'], subsets: ['latin']});
// Two looks share every scene: the comic one, and the blueprint one (bp). The reel sets it before drawing.
const toyFont = loadToy('normal', {weights: ['700'], subsets: ['latin']});
export const toyFamily = toyFont.fontFamily;
export type Mode = 'comic' | 'bp' | 'toy';
export const style = {mode: 'comic' as Mode, bp: false, toy: false, comic: bangers};
export const setStyle = (m: Mode) => { style.mode = m; style.bp = m === 'bp'; style.toy = m === 'toy'; style.comic = {comic: bangers, bp: draftFont.fontFamily, toy: toyFont.fontFamily}[m]; };
export const BP = {paper: '#0E3A7B', line: '#EAF3FF', red: '#FF7466', yellow: '#FFE08A'};

export const C = {
  ink: '#0B0718', night: '#150E2E', cyan: '#46E8FF', pink: '#FF3B6F', yellow: '#FFD23F', violet: '#7B4DFF',
  orange: '#FF8A3D', mint: '#5CF2B0', white: '#F6F3FF', steel: '#8C93B8', dark: '#2A2350', skin: '#E9A983', brain: '#FF8FB0',
};

/* ---------- time ---------- */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const ramp = (t: number, a: number, b: number) => inOut(clamp((t - a) / (b - a)));
// Comic pop: 0 -> overshoot -> 1. Never exactly 0: a zero scale makes NaN normals and bloom spreads them into a black frame.
export const pop = (t: number, at: number, d = 0.35) => {
  const k = clamp((t - at) / d);
  return k === 0 ? 1e-4 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
};
export const during = (t: number, a: number, b: number, d = 0.25) => Math.max(1e-4, pop(t, a) * (1 - ramp(t, b, b + d)));
export const rnd = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/* ---------- fonts in canvas textures ---------- */

// Canvas textures need the fonts first; hold the render until they are in.
export const useFonts = () => {
  const [ready, set] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([toyFont.waitUntilDone(), draftFont.waitUntilDone(), bangersFont.waitUntilDone(), monoFont.waitUntilDone()])
      .then(() => Promise.all([document.fonts.load(`700 80px ${toyFont.fontFamily}`), document.fonts.load(`80px ${draftFont.fontFamily}`), document.fonts.load(`80px ${bangers}`), document.fonts.load(`700 80px ${mono}`)]))
      .then(() => { set(true); continueRender(h); });
  }, [h]);
  return ready;
};

export type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void;
const texCache = new Map<string, THREE.CanvasTexture>();
export const paintTex = (key: string, w: number, h: number, paint: Paint) => {
  if (style.mode !== 'comic') key = `${style.mode}|${key}`;
  let tex = texCache.get(key);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    paint(c.getContext('2d')!, w, h);
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    texCache.set(key, tex);
  }
  return tex;
};

// A flat painted panel in 3D. Same id = same picture.
export const Panel = ({id, w, h, px = 200, paint, o = 1, pos, rot, s = 1, add = false, front = false, order = 5}: {id: string; w: number; h: number; px?: number; paint: Paint; o?: number; pos?: V3; rot?: V3; s?: number; add?: boolean; front?: boolean; order?: number}) => {
  const map = paintTex(`${id}|${w}|${h}`, Math.round(w * px), Math.round(h * px), paint);
  return o <= 0.01 || s <= 0.001 ? null : (
    <mesh layers={1} position={pos} rotation={rot} scale={s} renderOrder={front ? 20 : order}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial key={id} map={map} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} depthTest={!front} fog={false} blending={add && !style.toy ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </mesh>
  );
};

// One line of text in 3D; width follows the text.
export const Txt = ({children, size = 0.5, c = C.cyan, font = 'mono', stroke, pos, rot, o = 1, s = 1, add = true, front = false}: {children: string; size?: number; c?: string; font?: 'mono' | 'comic'; stroke?: string; pos?: V3; rot?: V3; o?: number; s?: number; add?: boolean; front?: boolean}) => {
  const w = children.length * size * (font === 'mono' ? 0.62 : 0.5) + size * 0.5;
  return (
    <Panel
      id={`txt|${children}|${c}|${font}|${stroke}`} w={w} h={size * 1.3} px={110 / size} pos={pos} rot={rot} o={o} s={s} add={add && !stroke} front={front}
      paint={(g, W, H) => {
        g.font = font === 'mono' ? `700 104px ${mono}` : `${style.bp ? 92 : 112}px ${style.comic}`;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        if (style.toy && !stroke) { g.strokeStyle = '#fff'; g.lineWidth = 22; g.strokeText(children, W / 2, H / 2 + 5, W * 0.94); g.fillStyle = '#33407A'; g.fillText(children, W / 2, H / 2 + 5, W * 0.94); return; }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = 20; g.strokeText(children, W / 2, H / 2 + 5, W * 0.94); }
        g.fillStyle = c; g.fillText(children, W / 2, H / 2 + 5, W * 0.94);
      }}
    />
  );
};

/* ---------- geometry and materials (cached: the same shape is built once) ---------- */

export type V3 = [number, number, number];
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, make: () => THREE.BufferGeometry) => {
  if (!geos.has(k)) geos.set(k, make());
  return geos.get(k)!;
};
export const box = (w: number, h: number, d: number, r = 0.08) => geo(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
export const ball = (r: number) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 28, 20));
export const cyl = (a: number, b: number, h: number, n = 36) => geo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
export const cap = (r: number, l: number) => geo(`k${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 8, 20));
export const ring = (r: number, tube: number, arc = Math.PI * 2) => geo(`t${r},${tube},${arc}`, () => new THREE.TorusGeometry(r, tube, 12, 60, arc));
export const octa = (r: number) => geo(`o${r}`, () => new THREE.OctahedronGeometry(r));
export const heart = () => geo('heart', () => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.25, -0.28, -0.56, -0.05, -0.54, 0.2);
  s.bezierCurveTo(-0.52, 0.48, -0.16, 0.55, 0, 0.26);
  s.bezierCurveTo(0.16, 0.55, 0.52, 0.48, 0.54, 0.2);
  s.bezierCurveTo(0.56, -0.05, 0.25, -0.28, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.07, bevelOffset: -0.07, bevelSegments: 4, curveSegments: 16});
  g.center();
  // shared, smooth normals, so the ink outline has no gaps
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-3);
  m.computeVertexNormals();
  return m;
});

const grad = (() => {
  const t = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const mats = new Map<string, THREE.Material>();
// Toy paint: the same colours, lifted to bright moulded plastic. Near-black stays dark so eyes and screens read.
const toyColor = (c: string) => {
  const k = new THREE.Color(c), h = {h: 0, s: 0, l: 0};
  if (c === C.ink) return '#2B2D45';
  k.getHSL(h, THREE.SRGBColorSpace);
  return k.setHSL(h.h, Math.min(0.85, h.s * 0.95), h.l < 0.45 ? 0.36 + h.l * 0.55 : h.l, THREE.SRGBColorSpace);
};
export const toon = (c: string, glow = 0) => {
  if (style.toy) {
    const key = `toy${c},${glow.toFixed(2)}`;
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({color: toyColor(c), roughness: 0.48, metalness: 0, emissive: c, emissiveIntensity: glow * 0.22}));
    return mats.get(key)!;
  }
  const k = `${c},${glow.toFixed(2)}`;
  if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({color: c, gradientMap: grad, emissive: c, emissiveIntensity: glow}));
  return mats.get(k)!;
};
// Ink outline: the same shape pushed out along its normals, seen from behind.
export const inkMat = (w: number) => {
  const k = `ink${w}`;
  if (!mats.has(k)) {
    const m = new THREE.MeshBasicMaterial({color: C.ink, side: THREE.BackSide});
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${w.toFixed(4)};`);
    };
    m.customProgramCacheKey = () => k;
    mats.set(k, m);
  }
  return mats.get(k)!;
};

export const M = ({g, c, glow = 0, ink = 0.045, pos, rot, s, children}: {g: THREE.BufferGeometry; c: string; glow?: number; ink?: number; pos?: V3; rot?: V3; s?: number | V3; children?: ReactNode}) => (typeof s === 'number' && s < 2e-4 ? null :
  <group position={pos} rotation={rot} scale={s}>
    <mesh geometry={g} material={toon(c, glow)} castShadow receiveShadow />
    {ink > 0 && !style.toy && <mesh geometry={g} material={inkMat(ink)} />}
    {children}
  </group>
);

// Many copies. at(i) -> x, y, z, scale, rotX, rotY, rotZ, colour?  (scale 0 hides it)
const D = new THREE.Object3D();
const K = new THREE.Color();
export type At = [number, number, number, number | V3, number?, number?, number?, string?];
export const Many = ({n, g, c, glow = 0, ink = 0, basic = false, at}: {n: number; g: THREE.BufferGeometry; c: string; glow?: number; ink?: number; basic?: boolean; at: (i: number) => At}) => {
  const a = useRef<THREE.InstancedMesh>(null);
  const b = useRef<THREE.InstancedMesh>(null);
  const tint = at(0)[7] !== undefined;
  const mat = useMemo(() => (basic ? new THREE.MeshBasicMaterial({color: tint ? '#fff' : c}) : tint ? (style.toy ? new THREE.MeshStandardMaterial({roughness: 0.5}) : new THREE.MeshToonMaterial({gradientMap: grad})) : toon(c, glow)), [c, glow, basic, tint, style.mode]);
  useLayoutEffect(() => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, s, rx = 0, ry = 0, rz = 0, col] = at(i);
      D.position.set(x, y, z);
      D.rotation.set(rx, ry, rz);
      if (typeof s === 'number') D.scale.setScalar(Math.max(s, 0.0001)); else D.scale.set(...s);
      D.updateMatrix();
      a.current!.setMatrixAt(i, D.matrix);
      b.current?.setMatrixAt(i, D.matrix);
      if (col) a.current!.setColorAt(i, style.toy && !basic ? K.set(toyColor(col)) : K.set(col));
    }
    a.current!.instanceMatrix.needsUpdate = true;
    if (a.current!.instanceColor) a.current!.instanceColor.needsUpdate = true;
    if (b.current) b.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={a} args={[g, mat, n]} frustumCulled={false} castShadow={!basic} receiveShadow={!basic} />
      {ink > 0 && !style.toy && <instancedMesh ref={b} args={[g, inkMat(ink), n]} frustumCulled={false} />}
    </>
  );
};

/* ---------- hologram ---------- */

const holoVert = `varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const holoFrag = `varying vec3 vN; varying vec3 vV; varying vec3 vW; uniform vec3 c; uniform float o; uniform float t;
void main(){ float f=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),1.6); float line=.72+.28*sin(vW.y*46.-t*7.); float band=smoothstep(.97,1.,sin(vW.y*1.3-t*2.2)); 
 gl_FragColor=vec4(c*(.1+f*.95+band*.35)*line*o,1.); }`;
// Blueprint holograms: solid white edge rods (1 px GL lines vanish on the sheet).
const rodCache = new Map<THREE.BufferGeometry, THREE.Matrix4[]>();
const rods = (g: THREE.BufferGeometry) => {
  if (!rodCache.has(g)) {
    let pts = Array.from(new THREE.EdgesGeometry(g, 28).attributes.position.array);
    if (pts.length === 0 || pts.length > 120) { g.computeBoundingBox(); const b = g.boundingBox!, d = b.getSize(new THREE.Vector3()); pts = Array.from(new THREE.EdgesGeometry(new THREE.BoxGeometry(d.x, d.y, d.z)).attributes.position.array); }
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < pts.length; i += 6) {
      const a = new THREE.Vector3(pts[i], pts[i + 1], pts[i + 2]), b = new THREE.Vector3(pts[i + 3], pts[i + 4], pts[i + 5]), v = b.clone().sub(a), L = v.length();
      out.push(new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()), new THREE.Vector3(0.016, L, 0.016)));
    }
    rodCache.set(g, out);
  }
  return rodCache.get(g)!;
};
const Rods = ({g, o}: {g: THREE.BufferGeometry; o: number}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const list = rods(g);
  useLayoutEffect(() => { list.forEach((m, i) => ref.current!.setMatrixAt(i, m)); ref.current!.instanceMatrix.needsUpdate = true; }, [list]);
  return <instancedMesh layers={1} ref={ref} args={[cyl(1, 1, 1, 8), undefined, list.length]} frustumCulled={false}><meshBasicMaterial color="#fff" transparent opacity={Math.min(1, o + 0.2)} depthWrite={false} fog={false} /></instancedMesh>;
};
export const Holo = ({g, c = C.cyan, o = 1, t, pos, rot, s, edges = true}: {g: THREE.BufferGeometry; c?: string; o?: number; t: number; pos?: V3; rot?: V3; s?: number | V3; edges?: boolean}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: holoVert, fragmentShader: holoFrag, uniforms: {c: {value: new THREE.Color()}, o: {value: 1}, t: {value: 0}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide}), []);
  const e = useMemo(() => new THREE.EdgesGeometry(g, 28), [g]);
  mat.uniforms.c.value.set(c); mat.uniforms.o.value = o; mat.uniforms.t.value = t;
  return o <= 0.01 ? null : (
    <group position={pos} rotation={rot} scale={s}>
      {style.toy && <mesh geometry={g} renderOrder={3}><meshStandardMaterial color={c} transparent opacity={0.46 * o} roughness={0.1} depthWrite={false} /></mesh>}
      {style.mode === 'comic' && <mesh layers={1} geometry={g} material={mat} renderOrder={3} />}
      {style.bp && <Rods g={g} o={o} />}
      {style.mode === 'comic' && edges && <lineSegments layers={1} geometry={e}><lineBasicMaterial color={c} transparent opacity={0.7 * o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></lineSegments>}
    </group>
  );
};

// A glowing tube between two points. k = how much of it is drawn (0..1).
export const Beam = ({a, b, k = 1, r = 0.03, c = C.cyan, o = 1}: {a: V3; b: V3; k?: number; r?: number; c?: string; o?: number}) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b).lerp(A, 1 - clamp(k));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  const L = A.distanceTo(B);
  return k <= 0.01 || o <= 0.01 ? null : (
    <mesh layers={1} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} scale={[style.bp ? r * 0.5 : r, L, style.bp ? r * 0.5 : r]} geometry={cyl(1, 1, 1, 10)} renderOrder={4}>
      <meshBasicMaterial color={c} transparent opacity={o} blending={style.toy ? THREE.NormalBlending : THREE.AdditiveBlending} depthWrite={false} fog={false} />
    </mesh>
  );
};

// A solid arm between two points.
export const Limb = ({a, b, r = 0.12, c = C.steel}: {a: V3; b: V3; r?: number; c?: string}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  return (
    <group position={A.clone().add(B).multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())} scale={[1, d.length(), 1]}>
      <M g={cyl(r, r, 1, 18)} c={c} ink={0} />{!style.toy && <mesh geometry={cyl(r + 0.045, r + 0.045, 1, 18)} material={inkMat(0)} />}
    </group>
  );
};

/* ---------- camera and finish ---------- */

export type Shot = [t: number, pos: V3, look: V3];
export const camAt = (shots: Shot[], t: number): [V3, V3] => {
  const i = clamp(shots.findIndex((s) => s[0] > t) === -1 ? shots.length - 1 : shots.findIndex((s) => s[0] > t) - 1, 0, shots.length - 1);
  const [a, b] = [shots[i], shots[Math.min(i + 1, shots.length - 1)]];
  const k = a === b ? 0 : ramp(t, a[0], b[0]);
  const at = (j: 1 | 2) => a[j].map((v, n) => lerp(v, b[j][n], k)) as V3;
  return [at(1), at(2)];
};
export const Rig = ({pos, look, roll = 0, children}: {pos: V3; look: V3; roll?: number; children?: ReactNode}) => {
  const {camera} = useThree();
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    camera.layers.enable(1);
    camera.position.set(...pos);
    camera.lookAt(...look);
    camera.rotateZ(roll);
    camera.updateMatrixWorld();
    g.current?.position.copy(camera.position);
    g.current?.quaternion.copy(camera.quaternion);
  });
  return <group ref={g}>{children}</group>;
};

const finish = {
  uniforms: {tDiffuse: {value: null}, t: {value: 0}, ab: {value: 0}},
  vertexShader: `varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float t; uniform float ab;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    vec2 uv=u; float row=floor(uv.y*90.); float j=(h(vec2(row,floor(t*18.)))-.5)*step(.78,h(vec2(row*3.1,floor(t*18.))));
    uv.x+=j*ab*.12;
    vec2 d=(u-.5)*(.0016+ab*.016);
    vec3 c=vec3(texture2D(tDiffuse,uv+d).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-d).b);
    float l=dot(c,vec3(.3,.59,.11));
    // comic halftone in the mid-darks
    mat2 R=mat2(.7071,-.7071,.7071,.7071); vec2 p=R*(gl_FragCoord.xy)/11.; float dot_=length(fract(p)-.5);
    float m=smoothstep(.5,.2,l)*smoothstep(.015,.09,l);
    c*=1.-m*.3*smoothstep(.36,.28,dot_);
    vec2 q=u-.5; c*=1.-dot(q,q)*.75;
    c+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;
    gl_FragColor=vec4(c,1.);
  }`,
};
export const Finish = ({t, ab = 0, bloom = 0.34}: {t: number; ab?: number; bloom?: number}) => {
  const {gl, scene, camera, size} = useThree();
  const p = useMemo(() => {
    const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(size.width, size.height, {type: THREE.HalfFloatType, samples: 4}));
    const b = new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.4, 0.5, 0.8);
    const f = new ShaderPass(finish);
    comp.addPass(new RenderPass(scene, camera));
    comp.addPass(b); comp.addPass(new OutputPass()); comp.addPass(f);
    return {comp, b, f};
  }, [gl, scene, camera, size]);
  p.b.strength = bloom;
  p.f.uniforms.t.value = t;
  p.f.uniforms.ab.value = ab;
  useFrame(() => p.comp.render(), 1);
  return null;
};

/* ---------- toy finish: tilt-shift lens and warm colour ---------- */

const tilt = {
  uniforms: {tDiffuse: {value: null}, res: {value: new THREE.Vector2(1080, 1920)}, night: {value: 0}},
  vertexShader: `varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform vec2 res; uniform float night;
  void main(){ float b=max(smoothstep(.36,.02,u.y),smoothstep(.86,1.08,u.y)); float r=b*15.; vec3 c=vec3(0.); float w=0.;
    for(int i=0;i<28;i++){ float f=float(i); float a=f*2.39996; float d=sqrt((f+.5)/28.)*r; vec3 s=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*d/res).rgb; float k=1.+dot(s,vec3(.33))*1.5; c+=s*k; w+=k; }
    c=clamp(c/w,0.,1.); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.14); c=mix(c,c*c*(3.-2.*c),.22); c*=mix(vec3(1.02,1.,.97),vec3(.96,.99,1.06),night);
    vec2 q=u-.5; c*=1.03-dot(q,q)*.3; gl_FragColor=vec4(c,1.); }`,
};
export const ToyFinish = ({night}: {night: number}) => {
  const {gl, scene, camera, size} = useThree();
  const p = useMemo(() => {
    const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(size.width, size.height, {type: THREE.HalfFloatType, samples: 4}));
    const f = new ShaderPass(tilt);
    comp.addPass(new RenderPass(scene, camera));
    comp.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.1, 0.5, 0.95));
    comp.addPass(new OutputPass()); comp.addPass(f);
    return {comp, f};
  }, [gl, scene, camera, size]);
  p.f.uniforms.night.value = night;
  useFrame(() => p.comp.render(), 1);
  return null;
};
// Sun (or moon) that follows the camera's target, with soft shadows.
export const Sun = ({look, night, wide}: {look: V3; night: number; wide: number}) => {
  const l = useRef<THREE.DirectionalLight>(null);
  const {gl} = useThree();
  useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const d = l.current!;
    d.position.set(look[0] - 7 * wide, look[1] + 15 * wide, look[2] + 10 * wide);
    d.target.position.set(...look);
    d.target.updateMatrixWorld();
    const c = d.shadow.camera;
    c.left = c.bottom = -13 * wide; c.right = c.top = 13 * wide; c.near = 1; c.far = 60 * wide;
    c.updateProjectionMatrix();
  });
  return <directionalLight ref={l} castShadow intensity={night ? 1.5 : 2.3} color={night ? '#F1E6FF' : '#FFF1D6'} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.04} shadow-radius={6} />;
};

// A floating slab of toy land: grass on soil, with a path, trees, bushes and tiny people in hard hats.
export const Island = ({x = 0, y, r = 6.2, seed, t, folk = 4, clear = 3.6}: {x?: number; y: number; r?: number; seed: number; t: number; folk?: number; clear?: number}) => {
  const spot = (i: number): [number, number] => { const a = i * 2.39996 + seed, d = lerp(clear, r * 0.93, 0.45 + rnd(i, seed) * 0.55); return [Math.cos(a) * d, Math.sin(a) * d * 0.98 - 0.1]; };
  const bob = Math.sin(t * 0.8 + seed) * 0.0;
  const trees = Array.from({length: 11}, (_, i) => spot(i)).map(([a, b]) => [a, b > clear * 0.3 && Math.abs(a) < clear ? -Math.abs(b) : b] as const);
  return (
    <group position={[x, y + bob, 0]}>
      <M g={cyl(r, r, 0.5, 64)} c="#7ED46A" pos={[0, -0.25, 0]} /><M g={cyl(r * 0.995, r * 0.72, 1.6, 64)} c="#B9794C" pos={[0, -1.28, 0]} /><M g={cyl(r * 0.71, r * 0.3, 1.5, 48)} c="#96603D" pos={[0, -2.8, 0]} />
      <M g={cyl(clear * 0.98, clear * 0.98, 0.06, 48)} c="#F3E2BF" pos={[0, 0.02, 0]} />
      <Many n={11} g={cyl(0.1, 0.14, 0.6, 10)} c="#A66A43" at={(i) => [trees[i][0], 0.3, trees[i][1], 0.8 + rnd(i, 2) * 0.5]} />
      <Many n={11} g={ball(0.5)} c="#39B56B" at={(i) => { const k = 0.8 + rnd(i, 2) * 0.5; return [trees[i][0], 0.95 * k + 0.05, trees[i][1], [k * 0.9, k * 1.15, k * 0.9], 0, 0, Math.sin(t * 1.6 + i) * 0.05, ['#39B56B', '#5FCB62', '#2FA27A', '#FFB84D'][Math.floor(rnd(i, 5) * 4)]]; }} />
      <Many n={16} g={ball(0.2)} c="#6AC95B" at={(i) => { const a = i * 1.7 + seed, d = r * 0.95; return [Math.cos(a) * d, 0.08, Math.sin(a) * d, 0.7 + rnd(i, 7) * 0.8]; }} />
      <Many n={folk} g={cap(0.11, 0.2)} c="#4C79E8" at={(i) => { const w = walk(i, t, clear, seed); return [w.x, 0.28 + w.hop, w.z, 1, 0, 0, 0, ['#4C79E8', '#E85C9A', '#FF8A3D', '#7B4DFF'][i % 4]]; }} />
      <Many n={folk} g={ball(0.13)} c="#E9A983" at={(i) => { const w = walk(i, t, clear, seed); return [w.x, 0.6 + w.hop, w.z, 1]; }} />
      <Many n={folk} g={cyl(0.1, 0.16, 0.1, 16)} c="#FFD23F" at={(i) => { const w = walk(i, t, clear, seed); return [w.x, 0.71 + w.hop, w.z, 1]; }} />
    </group>
  );
};
const walk = (i: number, t: number, clear: number, seed: number) => { const a = 0.5 + (i / 4) * 2.4 + Math.sin(t * 0.35 + i * 2 + seed) * 0.35, d = clear * 1.08; return {x: Math.cos(a) * d, z: Math.sin(a) * d, hop: Math.abs(Math.sin(t * 7 + i)) * 0.06}; };
export const Clouds = ({x, t}: {x: number; t: number}) => (
  <Many n={36} g={ball(1)} c="#FFFFFF" at={(k) => { const i = Math.floor(k / 4), j = k % 4, cx = x + (((rnd(i) * 44 + t * 0.35) % 44) - 22); return [cx + (j - 1.5) * 1.1, (i % 2 ? -8 - rnd(i, 1) * 7 : 5 + rnd(i, 1) * 9) + (j % 2) * 0.35, -16 - rnd(i, 2) * 12, 0.75 + rnd(k, 3) * 0.6]; }} />
);

/* ---------- blueprint finish ---------- */

// Draws the scene as a drafted sheet: white edges from normals and depth, hatching from the light,
// painted panels as white ink, red pencil where the scene is pink. draw 0..1 sweeps the lines on.
const bpFrag = `varying vec2 u; uniform sampler2D N; uniform sampler2D Z; uniform sampler2D S; uniform sampler2D P; uniform float draw; uniform float t; uniform vec2 res; uniform float near; uniform float far;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float z(vec2 p){float d=texture2D(Z,p).r; return (near*far)/(far-d*(far-near));}
vec3 srgb(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){
  vec2 px=1.35/res; vec2 w=u+(vec2(noise(u*res/34.+floor(t*5.)),noise(u*res/34.+9.+floor(t*5.)))-.5)*1.4/res;
  float c=z(w); vec3 n=texture2D(N,w).xyz; float e=0.;
  for(int i=0;i<4;i++){ vec2 o=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(.7,-.7))*px;
    float za=z(w+o), zb=z(w-o); e=max(e,smoothstep(.012,.03,abs(za+zb-2.*c)/c));
    vec3 na=texture2D(N,w+o).xyz, nb=texture2D(N,w-o).xyz; e=max(e,smoothstep(.22,.5,max(distance(na,n),distance(nb,n)))*.85); }
  vec4 nn=texture2D(N,u); float solid=step(.5,nn.a);
  vec3 s=srgb(texture2D(S,u).rgb); vec4 p4=texture2D(P,u); vec3 p=srgb(p4.rgb);
  float front=draw*1.7-.2, pos=(u.x*.45+1.-u.y)*.75+noise(u*9.)*.12; float lines=smoothstep(front+.02,front-.02,pos); float fill=smoothstep(front-.1,front-.3,pos);
  // paper
  vec2 g=gl_FragCoord.xy; vec3 paper=mix(vec3(.052,.215,.47),vec3(.075,.28,.57),noise(u*3.+3.)); paper*=.93+.1*noise(g/3.)+.05*noise(g/60.);
  float fine=max(step(mod(g.x,36.),1.2),step(mod(g.y,36.),1.2)), big=max(step(mod(g.x,180.),1.8),step(mod(g.y,180.),1.8));
  vec3 col=paper+fine*.035+big*.06;
  // shading
  float lum=dot(s,vec3(.3,.59,.11)); float far_=smoothstep(125.,14.,c);
  float red=smoothstep(.5,.38,s.g/max(s.r,.01))*smoothstep(.3,.45,s.r)*smoothstep(.95,.75,s.b/max(s.r,.01))*solid;
  float hat=smoothstep(.62,.42,abs(fract((g.x+g.y)/13.)-.5)*2.4), hat2=smoothstep(.62,.42,abs(fract((g.x-g.y)/13.)-.5)*2.4);
  vec3 body=paper*mix(.84,1.12,smoothstep(.1,.8,lum));
  body+=hat*.1*smoothstep(.62,.3,lum)+hat2*.07*smoothstep(.34,.16,lum)+smoothstep(.62,.95,lum)*vec3(.26,.28,.28)+smoothstep(.86,1.,lum)*vec3(.4,.36,.2);
  body=mix(body,vec3(.86,.33,.34)*(.75+.35*lum)+hat*.06,red*.92);
  col=mix(col,body,solid*fill*far_*.97);
  vec3 ink=mix(vec3(.92,.96,1.),vec3(1.,.78,.74),red*.5);
  col=mix(col,ink,e*lines*mix(.2,.94,far_)*(1.-p4.a*.97));
  // painted panels: light is ink, dark is paper, pink is red pencil
  float pl=dot(p,vec3(.34,.5,.16)); float pr=smoothstep(.52,.4,p.g/max(p.r,.01))*smoothstep(.4,.7,p.r)*smoothstep(.95,.8,p.b/max(p.r,.01));
  vec3 pc=mix(paper*.82,vec3(.93,.97,1.),smoothstep(.08,.7,pl)); pc=mix(pc,vec3(1.,.48,.43),pr);
  col=mix(col,pc,clamp(p4.a,0.,1.)*lines);
  // fold creases, stains, vignette
  float fold=smoothstep(.0022,0.,abs(u.y-.5))+smoothstep(.0035,0.,abs(u.x-.5)); col+=fold*.03*noise(g/9.);
  vec2 q=u-.5; col*=1.06-dot(q,q)*.62; col+=(h(g+fract(t)*61.)-.5)*.01;
  gl_FragColor=vec4(col,1.);
}`;
export const BlueprintFinish = ({t, draw}: {t: number; draw: number}) => {
  const {gl, scene, camera, size} = useThree();
  const p = useMemo(() => {
    const rt = (samples = 0) => new THREE.WebGLRenderTarget(size.width, size.height, {type: THREE.HalfFloatType, samples});
    const N = rt(), S = rt(4), P = rt(4);
    N.depthTexture = new THREE.DepthTexture(size.width, size.height, THREE.UnsignedIntType);
    const m = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: bpFrag, depthTest: false, depthWrite: false,
      uniforms: {N: {value: N.texture}, Z: {value: N.depthTexture}, S: {value: S.texture}, P: {value: P.texture}, draw: {value: 1}, t: {value: 0}, res: {value: new THREE.Vector2(size.width, size.height)}, near: {value: 0.1}, far: {value: 400}},
    });
    const quad = new THREE.Scene();
    const tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    tri.frustumCulled = false;
    quad.add(tri);
    return {N, S, P, m, quad, normal: new THREE.MeshNormalMaterial(), hole: new THREE.MeshBasicMaterial({color: 0, opacity: 0, transparent: false, blending: THREE.NoBlending, fog: false})};
  }, [size]);
  p.m.uniforms.draw.value = draw;
  p.m.uniforms.t.value = t;
  useFrame(() => {
    const bg = scene.background;
    scene.background = null;
    gl.setClearColor(0, 0);
    camera.layers.set(0);
    scene.overrideMaterial = p.normal;
    gl.setRenderTarget(p.N); gl.clear(); gl.render(scene, camera);
    scene.overrideMaterial = null;
    gl.setRenderTarget(p.S); gl.clear(); gl.render(scene, camera);
    // panels alone, but still hidden behind solids
    scene.overrideMaterial = p.hole;
    gl.setRenderTarget(p.P); gl.clear(); gl.autoClear = false; gl.render(scene, camera);
    scene.overrideMaterial = null;
    gl.setRenderTarget(p.P); gl.clearColor(); camera.layers.set(1); gl.render(scene, camera);
    gl.autoClear = true;
    camera.layers.enable(0);
    scene.background = bg;
    gl.setRenderTarget(null); gl.render(p.quad, camera);
  }, 1);
  return null;
};

// A dimension line with ticks and a label.
export const Dim = ({a, b, label, k = 1, off = [0, 0.3, 0], size = 0.34}: {a: V3; b: V3; label: string; k?: number; off?: V3; size?: number}) => {
  if (!style.bp || k <= 0.02) return null;
  const m = a.map((v, i) => (v + b[i]) / 2) as V3, v = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(v[0], v[1]) || 1, n: V3 = [(-v[1] / L) * 0.16, (v[0] / L) * 0.16, 0];
  const e = (p: V3, s: number) => p.map((x, i) => x + n[i] * s) as V3;
  return (
    <>
      <Beam a={m} b={a} k={k} r={0.035} c="#fff" /><Beam a={m} b={b} k={k} r={0.035} c="#fff" />
      <Beam a={e(a, 1)} b={e(a, -1)} k={k} r={0.035} c="#fff" /><Beam a={e(b, 1)} b={e(b, -1)} k={k} r={0.035} c="#fff" />
      <Txt pos={m.map((x, i) => x + off[i]) as V3} size={size} c="#fff" o={k}>{label}</Txt>
    </>
  );
};

/* ---------- the host: a grumpy brain in a jar ---------- */

// talk 0..1 moves the speaker grille, lid 0 open .. 1 shut, look -1..1, mug 0..1 raises the mug.
export const Host = ({t, talk, lid = 0.4, look = [0, 0], mug = 0, card = 0}: {t: number; talk: number; lid?: number; look?: [number, number]; mug?: number; card?: number}) => {
  const blink = t % 3.4 < 0.13 ? 1 : lid;
  const folds = useMemo(() => Array.from({length: 46}, (_, i) => {
    const y = 1 - (i / 45) * 1.75, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
    return [Math.cos(a) * r * 0.56, y * 0.44, Math.sin(a) * r * 0.46, i] as const;
  }), []);
  const eye = (x: number) => (
    <group position={[x, 0.02, 0.56]}>
      <M g={ball(0.23)} c="#FFFFFF" glow={0.25} ink={0.03} />
      <M g={ball(0.07)} c={C.ink} ink={0} pos={[look[0] * 0.09, look[1] * 0.08, 0.19]} />
      <mesh castShadow geometry={lidGeo} material={toon(style.bp ? C.brain : '#E0648C', 0.1)} rotation={[lerp(-1.1, 0.75, blink), 0, 0]} />
    </group>
  );
  const bob = Math.sin(t * 2.1) * 0.06;
  return (
    <group position={[0, bob, 0]} rotation={[0, Math.sin(t * 0.9) * 0.1, Math.sin(t * 1.3) * 0.04 + talk * 0.03]}>
      {/* brain */}
      <group position={[0, 0.42 + talk * 0.03, 0]} scale={1 + talk * 0.03}>
        <M g={ball(0.52)} c={C.brain} glow={0.12} s={[1.06, 0.82, 0.86]} ink={0.02} />
        <Many n={folds.length} g={ball(0.165)} c={C.brain} glow={0.1} ink={0.018} at={(i) => { const f = folds[i]; return [f[0], f[1], f[2] - (f[2] > 0.2 ? 0.03 : 0), 1 + Math.sin(t * 3 + i) * 0.04]; }} />
        {eye(-0.25)}{eye(0.25)}
        {/* brows */}
        {[-1, 1].map((k) => <M key={k} g={cap(0.055, 0.28)} c="#3A1B4E" ink={0.02} pos={[k * 0.26, 0.35 - lid * 0.14 + talk * 0.04, 0.68]} rot={[0, 0, Math.PI / 2 + k * (0.28 - lid * 0.1)]} />)}
      </group>
      {/* glass */}
      <mesh geometry={cyl(0.92, 0.92, 1.75)} position={[0, 0.4, 0]} renderOrder={6} layers={1}>
        <meshBasicMaterial color={C.cyan} transparent opacity={style.bp ? 0.03 : style.toy ? 0.1 : 0.09} depthWrite={false} side={THREE.DoubleSide} fog={false} />
      </mesh>
      <Panel id="shine" w={0.2} h={1.3} pos={[-0.62, 0.5, 0.72]} rot={[0, -0.7, 0]} o={0.5} add paint={(g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(w * 0.2, 0, w * 0.35, h * 0.75, w * 0.2); g.fill(); g.beginPath(); g.roundRect(w * 0.2, h * 0.83, w * 0.35, h * 0.1, w * 0.17); g.fill(); }} />
      <Many n={7} g={ball(0.045)} c={C.cyan} glow={0.8} at={(i) => [Math.sin(i * 9.1 + t) * 0.12 + (rnd(i) - 0.5) * 1.2, -0.35 + ((t * 0.35 + rnd(i, 2)) % 1) * 1.45, -0.2 + rnd(i, 3) * 0.3, 0.6 + rnd(i, 4) * 0.8]} />
      {style.bp && [-1, 1].map((k) => <Beam key={k} a={[k * 0.93, -0.42, 0]} b={[k * 0.93, 1.28, 0]} r={0.032} c="#fff" />)}
      {/* lid, antenna */}
      <M g={cyl(0.8, 0.98, 0.2)} c={C.steel} pos={[0, 1.36, 0]} />
      <M g={cyl(0.4, 0.62, 0.16)} c={C.violet} pos={[0, 1.53, 0]} />
      <M g={cyl(0.035, 0.035, 0.5, 10)} c={C.steel} ink={0.03} pos={[0.2, 1.82, 0]} rot={[0, 0, -0.25 + Math.sin(t * 5) * 0.06]} />
      <M g={ball(0.1)} c={C.pink} glow={0.6 + 0.4 * Math.sin(t * 6)} ink={0.03} pos={[0.27, 2.1, 0]} />
      {/* base with the speaker grille that talks */}
      <M g={cyl(1.0, 1.08, 0.5)} c={C.dark} pos={[0, -0.7, 0]} />
      <M g={cyl(1.06, 1.06, 0.12)} c={C.violet} pos={[0, -0.46, 0]} />
      <M g={box(1.16, 0.34, 0.2, 0.1)} c={C.ink} ink={0} pos={[0, -0.72, 1.0]} />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <mesh key={i} geometry={box(0.09, 0.28, 0.04, 0.02)} position={[i * 0.15, -0.72, 1.12]} scale={[1, 0.15 + talk * (0.4 + 0.55 * Math.abs(Math.sin(t * 17 + i * 1.7))), 1]} material={toon(C.yellow, 0.9)} />
      ))}
      <M g={cyl(0.75, 0.35, 0.3)} c={C.steel} pos={[0, -1.1, 0]} />
      <mesh geometry={cyl(0.3, 0.04, 0.7 + 0.15, 20)} position={[0, -1.6, 0]} scale={[1, 0.85 + 0.25 * Math.sin(t * 31), 1]}>
        <meshBasicMaterial color={C.orange} transparent opacity={0.8} blending={style.toy ? THREE.NormalBlending : THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
      {/* arms */}
      <group position={[1.02, -0.62, 0.1]} rotation={[0, 0, lerp(-0.5, 0.25, mug) + Math.sin(t * 2) * 0.04]}>
        <M g={cap(0.08, 0.5)} c={C.steel} ink={0.03} pos={[0.35, 0, 0]} rot={[0, 0, Math.PI / 2]} />
        <group position={[0.7, 0, 0]} rotation={[0, 0, 0.5 - lerp(0, 0.3, mug)]}>
          <M g={ball(0.13)} c={C.violet} ink={0.03} />
          <M g={cap(0.07, 0.36)} c={C.steel} ink={0.03} pos={[0, 0.28, 0]} />
          <M g={cyl(0.2, 0.17, 0.4)} c={C.yellow} pos={[0.04, 0.68, 0.1]} />
          <M g={ring(0.12, 0.035)} c={C.yellow} ink={0.025} pos={[0.27, 0.68, 0.1]} />
        </group>
      </group>
      <group position={[-1.02, -0.62, 0.1]} rotation={[0, 0, lerp(0.55, -0.35, Math.max(card, talk * 0.4))]}>
        <M g={cap(0.08, 0.5)} c={C.steel} ink={0.03} pos={[-0.35, 0, 0]} rot={[0, 0, Math.PI / 2]} />
        <group position={[-0.7, 0, 0]} rotation={[0, 0, -0.4]}>
          <M g={ball(0.13)} c={C.violet} ink={0.03} />
          <M g={cap(0.07, 0.36)} c={C.steel} ink={0.03} pos={[0, 0.28, 0]} />
          {[-1, 1].map((k) => <M key={k} g={cap(0.045, 0.16)} c={C.violet} ink={0.025} pos={[k * 0.09, 0.62, 0]} rot={[0, 0, -k * 0.35 + k * talk * 0.2]} />)}
          {card > 0.02 && (
            <group position={[-0.02, 1.05, 0.12]} scale={card} rotation={[0, (1 - card) * 6, 0.15]}>
              <M g={box(0.62, 0.88, 0.06, 0.06)} c={C.white} />
              <M g={heart()} c={C.pink} glow={0.3} ink={0.04} s={0.4} pos={[0, 0, 0.07]} />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
const lidGeo = new THREE.SphereGeometry(0.25, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);

/* ---------- comic text ---------- */

export type Spoken = [word: string, start: number, end: number];
export type Chunk = {words: Spoken[]; from: number; to: number};
// Split at punctuation or after ~17 letters; each chunk stays until the next one starts, so two never overlap.
export const chunks = (words: Spoken[], end: number): Chunk[] => {
  const out: Spoken[][] = [[]];
  words.forEach((w, i) => {
    const cur = out[out.length - 1];
    cur.push(w);
    const len = cur.map((x) => x[0]).join(' ').length;
    const next = words[i + 1];
    const stop = /[.?!,]$/.test(w[0]) && !/^\d/.test(w[0] + (next?.[0] ?? '')) || /[.?!]$/.test(w[0]) && w[0] !== 'a.m.' ;
    if (next && (stop || len + next[0].length > 17 || cur.length >= 4)) out.push([]);
  });
  return out.map((ws, i) => ({words: ws, from: ws[0][1], to: out[i + 1] ? Math.min(out[i + 1][0][1], ws[ws.length - 1][2] + 0.9) : end}));
};
const ToyCaptions = ({t, c, hot, y}: {t: number; c: Chunk; hot: Record<string, string>; y: number}) => (
  <div style={{position: 'absolute', left: 60, width: 960, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22, rowGap: 6, fontFamily: toyFamily, fontWeight: 700, fontSize: 96, lineHeight: 1.12}}>
    {c.words.map(([w, at], i) => {
      const key = w.toLowerCase().replace(/[.,?!]+$/g, ''), k = pop(t, at - 0.02, 0.28);
      return <span key={i} style={{display: 'inline-block', color: hot[key] ? '#fff' : '#2B2D55', background: hot[key] ? '#FF4F74' : '#fff', borderRadius: 26, padding: '0 22px 6px', boxShadow: '0 9px 0 rgba(30,35,80,.28)', opacity: t < at - 0.02 ? 0 : 1, transform: `translateY(${(1 - k) * 26}px) scale(${0.7 + 0.3 * k})`}}>{w.replace(/[.,]$/, (m) => (m === '.' && key === 'a.m' ? '.' : ''))}</span>;
    })}
  </div>
);
export const Captions = ({t, list, hot, y = 1360}: {t: number; list: Chunk[]; hot: Record<string, string>; y?: number}) => {
  const c = list.find((k) => t >= k.from - 0.02 && t < k.to - 0.02);
  if (!c) return null;
  if (style.toy) return <ToyCaptions t={t} c={c} hot={hot} y={y} />;
  if (style.bp) return (
    <div style={{position: 'absolute', left: 80, width: 920, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 28, fontFamily: style.comic, fontSize: 96, lineHeight: 1.1, WebkitTextStroke: `14px ${BP.paper}`, paintOrder: 'stroke fill'}}>
      {c.words.map(([w, at], i) => {
        const key = w.toLowerCase().replace(/[.,?!]+$/g, '');
        const k = ramp(t, at - 0.04, at + 0.16);
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', color: hot[key] ? BP.yellow : '#fff', opacity: t < at - 0.04 ? 0 : 1, clipPath: `inset(-20% ${(1 - k) * 100}% -25% -5%)`}}>
            {w.toUpperCase().replace(/[.,]$/, (m) => (m === '.' && key === 'a.m' ? '.' : ''))}
            {hot[key] && <span style={{position: 'absolute', left: 0, right: 0, bottom: -2, height: 5, background: BP.yellow, transform: `scaleX(${ramp(t, at + 0.1, at + 0.4)})`, transformOrigin: 'left'}} />}
          </span>
        );
      })}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 60, width: 960, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, fontFamily: bangers, fontSize: 112, lineHeight: 1.08, letterSpacing: '0.02em', transform: `rotate(${((c.words.length % 3) - 1) * 0.8}deg)`}}>
      {c.words.map(([w, at], i) => {
        const on = pop(t, at - 0.02, 0.22);
        const key = w.toLowerCase().replace(/[.,?!]+$/g, '');
        return <span key={i} style={{display: 'inline-block', color: hot[key] ?? '#fff', WebkitTextStroke: `16px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `7px 9px 0 ${C.ink}`, transform: `scale(${on})`, opacity: on > 0 ? 1 : 0}}>{w.toUpperCase().replace(/[.,]$/, (m) => (m === '.' && key === 'a.m' ? '.' : ''))}</span>;
      })}
    </div>
  );
};

// Spiky comic burst with a shout in it.
export const Burst = ({t, from, to, x, y, w, text, fill = C.yellow, c = C.pink, size = 130, rot = -8}: {t: number; from: number; to: number; x: number; y: number; w: number; text: string; fill?: string; c?: string; size?: number; rot?: number}) => {
  const s = during(t, from, to, 0.15);
  if (s <= 0.001) return null;
  if (style.bp) {
    const N = 26, pt = (i: number) => { const a = (i / N) * Math.PI * 2; return [Math.cos(a) * 250, Math.sin(a) * 120]; };
    const d = Array.from({length: N}, (_, i) => { const [x1, y1] = pt(i + 1); return `A 34 34 0 0 1 ${x1} ${y1}`; }).join(' ');
    const k = ramp(t, from, from + 0.35);
    return (
      <svg viewBox="-300 -170 600 340" style={{position: 'absolute', left: x - w * 0.42, top: y - w * 0.238, width: w * 0.84, transform: `rotate(${rot * 0.5}deg)`, opacity: 1 - ramp(t, to, to + 0.15), overflow: 'visible'}}>
        <path d={`M ${pt(0).join(' ')} ${d} Z`} fill={BP.paper} fillOpacity={0.94 * k} stroke={BP.red} strokeWidth="7" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} strokeLinejoin="round" />
        <text textAnchor="middle" y={size * 0.3} fontFamily={style.comic} fontSize={Math.min(size * 0.82, 620 / text.length)} fill={BP.red} opacity={ramp(t, from + 0.1, from + 0.3)}>{text}</text>
      </svg>
    );
  }
  const n = 18;
  const pts = (k: number) => Array.from({length: n * 2}, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2, r = (i % 2 ? 0.7 : 0.92 + rnd(i, 3) * 0.16) * k;
    return `${Math.cos(a) * r * 300},${Math.sin(a) * r * 190}`;
  }).join(' ');
  const id = `ht${text.length}${Math.round(x)}`;
  return (
    <svg viewBox="-340 -220 680 440" style={{position: 'absolute', left: x - w / 2, top: y - w * 0.324, width: w, transform: `rotate(${rot + Math.sin(t * 22) * 1.2}deg) scale(${s})`, overflow: 'visible'}}>
      <defs><pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="8" cy="8" r="4.4" fill={C.orange} /></pattern></defs>
      <polygon points={pts(1.06)} fill={C.ink} transform="translate(10 12)" />
      <polygon points={pts(1)} fill={fill} stroke={C.ink} strokeWidth="10" strokeLinejoin="round" />
      <polygon points={pts(0.94)} fill={`url(#${id})`} opacity="0.75" />
      <polygon points={pts(0.74)} fill={fill} />
      <text textAnchor="middle" y={size * 0.34} fontFamily={bangers} fontSize={size} fill={c} stroke={C.ink} strokeWidth="18" paintOrder="stroke" strokeLinejoin="round" letterSpacing="3">{text}</text>
    </svg>
  );
};

export const Balloon = ({t, from, to, x, y, w, text, tail = 0}: {t: number; from: number; to: number; x: number; y: number; w: number; text: string; tail?: number}) => {
  const s = during(t, from, to, 0.15);
  if (style.bp) return s <= 0.001 ? null : (
    <svg viewBox="-200 -90 400 220" style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: clamp(s), overflow: 'visible'}}>
      <path d={`M 0 50 L ${tail} 92 L ${tail * 2} 128`} fill="none" stroke="#fff" strokeWidth="5" /><circle cx={tail * 2} cy="128" r="9" fill="#fff" />
      <rect x="-190" y="-50" width="380" height="100" fill={BP.paper} stroke="#fff" strokeWidth="5" />
      <text textAnchor="middle" y="18" fontFamily={style.comic} fontSize="50" fill="#fff">{text}</text>
    </svg>
  );
  return s <= 0.001 ? null : (
    <svg viewBox="-200 -90 400 220" style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `scale(${s})`, overflow: 'visible'}}>
      <path d={`M ${tail - 26} 55 L ${tail * 1.8} 120 L ${tail + 26} 55 Z`} fill="#fff" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" />
      <ellipse rx="192" ry="76" fill="#fff" stroke={C.ink} strokeWidth="9" />
      <path d={`M ${tail - 21} 50 L ${tail + 21} 50 L ${tail} 72 Z`} fill="#fff" />
      <text textAnchor="middle" y="20" fontFamily={bangers} fontSize="60" fill={C.ink} letterSpacing="2">{text}</text>
    </svg>
  );
};

export const Speed = ({t, o, c = '#fff'}: {t: number; o: number; c?: string}) =>
  o <= 0.01 || style.mode !== 'comic' ? null : (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity: o}}>
      {Array.from({length: 70}, (_, i) => {
        const a = rnd(i, Math.floor(t * 15)) * Math.PI * 2, r = 620 + rnd(i, 7) * 260, wd = 0.006 + rnd(i, 5) * 0.012;
        const p = (q: number, R: number) => `${540 + Math.cos(q) * R},${820 + Math.sin(q) * R * 1.25}`;
        return <polygon key={i} points={`${p(a, r)} ${p(a - wd, 1700)} ${p(a + wd, 1700)}`} fill={c} />;
      })}
    </svg>
  );


/* ---------- shared stage props for the comic episodes (moved here from episodes 03-04, 2026-12-01) ---------- */

export const PI = Math.PI;
export const INK = '#2B2D55';
export const font = (px: number) => `700 ${px}px ${toyFamily}`;
export const text = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, px: number, c: string, max?: number, align: CanvasTextAlign = 'center') => {
  g.font = font(px); g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(txt, x, y, max);
};
export const sticker = (txt: string, bg: string, fg: string): Paint => (g, w, h) => {
  g.fillStyle = 'rgba(30,35,80,.28)'; g.beginPath(); g.roundRect(6, 16, w - 12, h - 22, h * 0.3); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 22, h * 0.3); g.fill();
  text(g, txt, w / 2, h * 0.46, h * 0.5, fg, w * 0.88);
};
export const Tag = ({txt, pos, k = 1, bg = '#fff', fg = INK, size = 0.8, rot, front = true}: {txt: string; pos: V3; k?: number; bg?: string; fg?: string; size?: number; rot?: V3; front?: boolean}) =>
  k <= 0.01 ? null : <Panel id={`tag|${txt}|${bg}|${fg}`} w={size * (txt.length * 0.5 + 1.2)} h={size * 1.3} px={130 / size} pos={pos} rot={rot} s={k} front={front} paint={sticker(txt, bg, fg)} />;
export const Walker = ({pos, ry = 0, c = '#4C79E8', t, pack = false, s = 1}: {pos: V3; ry?: number; c?: string; t: number; pack?: boolean; s?: number}) => {
  const hop = Math.abs(Math.sin(t * 7)) * 0.08;
  return (
    <group position={pos} rotation={[0, ry, 0]} scale={s}>
      {[-1, 1].map((k) => <M key={k} g={cap(0.08, 0.3)} c="#2B2D45" pos={[Math.sin(t * 7 + (k > 0 ? PI : 0)) * 0.12, 0.24, k * 0.1]} />)}
      <M g={cap(0.22, 0.4)} c={c} pos={[0, 0.72 + hop, 0]} />
      <M g={ball(0.25)} c="#E9A983" pos={[0, 1.32 + hop, 0]} />
      <M g={cyl(0.24, 0.27, 0.12, 18)} c="#FFD23F" pos={[0, 1.5 + hop, 0]} />
      {pack && <>
        <M g={box(0.32, 0.56, 0.42, 0.08)} c="#FF8A3D" pos={[-0.3, 0.8 + hop, 0]} />
        <M g={cyl(0.04, 0.04, 1.7, 8)} c="#8C93B8" pos={[-0.36, 1.85 + hop, 0]} />
        <M g={ball(0.24)} c="#2B2D45" pos={[-0.36, 2.75 + hop, 0]} />
        {[0, 1, 2, 3, 4, 5].map((i) => <M key={i} g={ball(0.06)} c="#7FE3FF" glow={0.8} pos={[-0.36 + Math.cos((i * PI) / 3) * 0.22, 2.75 + hop, Math.sin((i * PI) / 3) * 0.22]} />)}
      </>}
    </group>
  );
};
export const House = ({pos, c, roof, w = 1.4, h = 1.2, ry = 0, s = 1}: {pos: V3; c: string; roof: string; w?: number; h?: number; ry?: number; s?: number}) => (s < 2e-3 ? null :
  <group position={pos} rotation={[0, ry, 0]} scale={s}>
    <M g={box(w, h, w, 0.08)} c={c} pos={[0, h / 2, 0]} /><M g={cyl(0.02, w * 0.82, w * 0.6, 4)} c={roof} pos={[0, h + w * 0.3, 0]} rot={[0, PI / 4, 0]} />
    <M g={box(w * 0.24, h * 0.45, 0.08, 0.03)} c="#7A4B34" pos={[0, h * 0.23, w / 2]} />
    {[-1, 1].map((k) => <M key={k} g={box(w * 0.2, w * 0.2, 0.06, 0.03)} c="#FFE9A8" glow={0.6} pos={[k * w * 0.3, h * 0.65, w / 2]} />)}
  </group>
);
// A round stage with a neon rim: every step stands on one.
export const Stage = ({r = 6.4, c = C.cyan}: {r?: number; c?: string}) => (
  <>
    <M g={cyl(r, r * 1.04, 0.5, 64)} c="#2C2168" pos={[0, -0.25, 0]} />
    <mesh geometry={ring(r * 1.02, 0.06, PI * 2)} rotation={[PI / 2, 0, 0]} position={[0, 0.01, 0]}><meshBasicMaterial color={c} /></mesh>
  </>
);
export const ServiceBox = ({pos, label, c, t, k = 1, busy = 0}: {pos: V3; label: string; c: string; t: number; k?: number; busy?: number}) => (k < 0.01 ? null :
  <group position={pos} scale={k}>
    <M g={box(1.7, 1.7, 1.5, 0.14)} c="#3A2F7A" pos={[0, 0.85, 0]} />
    <M g={box(1.3, 0.5, 0.06, 0.05)} c={c} glow={0.6 + busy * 0.4 * Math.abs(Math.sin(t * 10))} pos={[0, 1.15, 0.76]} />
    {[0, 1, 2].map((i) => <M key={i} g={ball(0.07)} c={[C.mint, C.yellow, C.pink][i]} glow={Math.sin(t * 5 + i * 2) > 0 ? 1 : 0.2} pos={[-0.4 + i * 0.4, 0.45, 0.76]} />)}
    <Tag txt={label} pos={[0, 2.25, 0.2]} size={0.38} bg={c} fg={C.ink} />
  </group>
);
const tower = (i: number, x: number) => { const id = Math.floor(x / 3) - 17 + i; return {id: ((id % 97) + 97) % 97, x: id * 3 + rnd(id, 1), z: -20 - rnd(id, 2) * 8, w: 1.6 + rnd(id, 3) * 1.2, h: 5 + rnd(id, 4) * 11}; };
export const Backdrop = ({t, x}: {t: number; x: number}) => (
  <>
    <Many n={120} g={ball(0.06)} c={C.cyan} basic at={(i) => [x + (rnd(i) - 0.5) * 70, 4 + rnd(i, 1) * 30, -30 - rnd(i, 2) * 20, 0.6 + rnd(i, 3) * 1.4, 0, 0, 0, [C.cyan, C.pink, C.yellow, '#FFFFFF'][i % 4]]} />
    <Many n={34} g={box(1, 1, 1, 0.02)} c="#2C2168" at={(i) => { const w = tower(i, x); return [w.x, w.h / 2 - 1, w.z, [w.w, w.h, 2]]; }} />
    <Many n={34 * 14} g={box(1, 1, 1, 0.02)} c="#fff" basic at={(k) => { const i = Math.floor(k / 14), j = k % 14, w = tower(i, x), lit = rnd(w.id * 31 + j, Math.floor(t * 1.5 + rnd(k) * 5)) > 0.35; const y = 0.2 + j * 0.9; return [w.x + (rnd(w.id + j, 3) - 0.5) * w.w * 0.4, y, w.z + 1.02, y < w.h - 1.8 ? [w.w * 0.4, 0.1, 0.04] : 0, 0, 0, 0, lit ? [C.cyan, C.pink, C.violet, C.yellow][(w.id + j) % 4] : '#1B1440']; }} />
    <gridHelper layers={1} args={[200, 100, '#7A62FF', '#3A2A90']} position={[Math.round(x / 2) * 2, -0.5, 0]} />
  </>
);

// Shared small props (first drawn for episodes 06-07).
export const Check = ({pos, k = 1}: {pos: V3; k?: number}) => (k < 0.01 ? null :
  <group position={pos} scale={k}>
    <M g={box(0.16, 0.42, 0.12, 0.05)} c={C.mint} glow={0.4} pos={[-0.12, -0.04, 0]} rot={[0, 0, 0.75]} />
    <M g={box(0.16, 0.8, 0.12, 0.05)} c={C.mint} glow={0.4} pos={[0.16, 0.12, 0]} rot={[0, 0, -0.6]} />
  </group>
);
export const Cross = ({pos, k = 1, size = 1}: {pos: V3; k?: number; size?: number}) => (k < 0.01 ? null :
  <group position={pos} scale={k * size}>
    <M g={box(1.6, 0.22, 0.14, 0.06)} c="#FF4F5E" glow={0.3} rot={[0, 0, 0.78]} />
    <M g={box(1.6, 0.22, 0.14, 0.06)} c="#FF4F5E" glow={0.3} rot={[0, 0, -0.78]} />
  </group>
);
export const Phone = ({pos, s: sc = 1, ry = 0, id, paint}: {pos: V3; s?: number; ry?: number; id: string; paint: Paint}) => (sc < 2e-3 ? null :
  <group position={pos} scale={sc} rotation={[0, ry, 0]}>
    <M g={box(1.5, 2.8, 0.16, 0.22)} c="#14102E" pos={[0, 0, -0.1]} />
    <Panel id={id} w={1.36} h={2.64} paint={paint} />
  </group>
);
export const Db = ({pos, s: sc = 1, c = '#3A3480'}: {pos: V3; s?: number; c?: string}) => (sc < 2e-3 ? null :
  <group position={pos} scale={sc}>
    {[0, 1, 2].map((i) => <M key={i} g={cyl(0.4, 0.4, 0.26, 20)} c={c} pos={[0, 0.16 + i * 0.3, 0]} />)}
    {[0, 1, 2].map((i) => <M key={i} g={ball(0.04)} c={C.mint} glow={1} pos={[0.25, 0.16 + i * 0.3, 0.33]} />)}
  </group>
);
export const Rack = ({pos, t, s: sc = 1, c = C.cyan}: {pos: V3; t: number; s?: number; c?: string}) => (sc < 2e-3 ? null :
  <group position={pos} scale={sc}>
    <M g={box(0.9, 1.8, 0.7, 0.08)} c="#2B2560" pos={[0, 0.9, 0]} />
    {[0, 1, 2, 3].map((i) => <group key={i}><M g={box(0.76, 0.3, 0.05, 0.03)} c="#3A3480" pos={[0, 0.35 + i * 0.4, 0.36]} />{[0, 1].map((j) => <M key={j} g={ball(0.045)} c={j ? c : C.mint} glow={Math.sin(t * 8 + i * 1.7 + j * 2) > 0 ? 1 : 0.2} pos={[0.2 + j * 0.12, 0.35 + i * 0.4, 0.4]} />)}</group>)}
  </group>
);
