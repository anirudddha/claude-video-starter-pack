# "System design, unhinged": the complete guide

A sarcastic, Rick-like voiceover explains how a real system works (a movie starting instantly, a card payment, a giant shop, a video site, flight booking). The video is **real 3D in a comic-book style**: toon-shaded machines with ink outlines on round neon stages in a violet night city, a host who is a **brain in a jar** holding a mug, Bangers captions that pop word by word, comic bursts and speech balloons, halftone and bloom, and camera whips with speed lines from station to station. It is a separate, unserious series: **none of the Whyvine psychology rules apply** (no pastel, no Sora, no flat people, no calm captions, no Whyvine end card).

Episodes 01–10 were made (06 streaming 115 s, 07 payments 118 s, 08 big shop 134 s, 09 video site 132 s, 10 flight booking 134 s) and their code, voices and exports are all deleted (2026-12-04); this guide is the spec. The kit `src/lab.tsx` remains. Next: **sd11**. Code samples below use sd10's names (`FlyReel`).

---

## 1. Rules (never break)

1. **Comic style for every episode** (`setStyle('comic')`). Don't make toy or blueprint versions unless asked.
2. **The host is our own brain in a jar** (`Host`). The voice is Rick-like, but never draw Rick, Morty, portals, or anything from that show.
3. **No brand logos or trade dress.** Netflix, Stripe, Visa, Amazon, YouTube, Amadeus, Sabre… appear as plain words only. Invent neutral apps ("WATCH", "FLYNOW").
4. **Crude jokes in the voice stay text-only and tasteful** (sd08's adult search shows "butt p…" and a CENSORED bar; sd07's "weed" became wheat flour, text only, no plant art; sd09's "Johnsons" gag is shown through the host's horror only).
5. **Best version first, dense checks, full auto** when the user says "make it".
6. Never draw One Piece, KFC, Uber or other franchise art; generic props only.

---

## 2. Toolchain

- Remotion 4 + `@remotion/three` + `@react-three/fiber` + `three` (r181). Post-processing from `three/examples/jsm/postprocessing` (EffectComposer, RenderPass, UnrealBloomPass, OutputPass, ShaderPass).
- Fonts (`@remotion/google-fonts`): **Bangers** (captions, bursts, balloons, titles), **JetBrains Mono** 700 (chips, labels), Fredoka (toy look only), Architects Daughter (blueprint only). `useFonts()` holds the render until they load (canvas textures need them).
- faster-whisper for word timestamps; ffmpeg for levelling and checks.
- **Always render 3D with `--gl=angle-egl`** (plain `angle` fails; without the flag it falls back to software WebGL and takes 10+ minutes).

```
01_raw/voice/sdNN.mp3
01_raw/music/circuit-synthwave.mp3   (CC0, Doctor_Dreamchip, loops)
01_raw/sfx/*.mp3                     pop whoosh ding coin lever ping chime thud tick stamp beep boom glitch honk
src/lab.tsx                          the kit
src/<topic>-reel.tsx + src/<topic>-words.json
04_exports/sdNN-<topic>.mp4 + sdNN-<topic>-thumbnail.png
```

Composition: 1080×1920, 30 fps, duration = voice length + ~0.5 s (sd10: 134 s).

---

## 3. Pipeline

1. **Voice:** back up, level to about −15/−16 LUFS: `ffmpeg -i raw.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -b:a 192k 01_raw/voice/sdNN.mp3`.
2. **Transcribe:** `.venv/bin/python scripts/transcribe.py 01_raw/voice/sdNN.mp3`; save `src/<topic>-words.json` as `[word, start, end]`. Keep punctuation on words: the caption chunker splits on it. If Whisper drops punctuation in a stretch (sd07 57–85 s, sd08 52–81 s), add it back by hand. Fix terms: "Vitesse" → Vitess, "rights" → writes, merge "dynamo db".
3. **Break the script into a cold open + numbered steps** (usually 6–8). Each step = one stage = one 3D machine.
4. **Write the episode:** stations, camera shots, the host scenes, the machines, bursts/balloons, captions, step chip, sound.
5. Register `Composition` + thumbnail `Still` in `src/Root.tsx`; add `"render:sdNN": "remotion render XReel 04_exports/sdNN-<topic>.mp4 --gl=angle-egl"` and the `thumbnail:` script.
6. Check stills, render, check densely, render the cover.

---

## 4. World and structure

**Story shape:** the host at **2 a.m.** doing something ridiculous and human (sofa + dino movie, baking counter, laptop charger dies, in bed, rooftop with firecrackers for the homie) → a hook ("wild part!") → one stage per step → a payoff joke that ties back to the cold open (bumped from the flight while the bag with the firecrackers flies; "Are you still watching?" at 4 a.m.; autoplay "Family Game Night", phone thrown).

**Stations:** one per step, **60 units apart on x**: `const X = {home: 0, search: 60, combos: 120, ...}`. Each stands on a round neon `Stage` (cylinder r 6.4, colour `#2C2168`, a glowing ring in cyan or another accent). Only mount a station's group while it's near the camera: `{on(t, a - 1, b + 1) && <Search t={t} />}`.

**Backdrop** (`Backdrop t x`): 120 coloured star dots, 34 dark towers (`#2C2168`) with flickering lit windows in cyan/pink/violet/yellow, a violet grid floor (`#7A62FF` / `#3A2A90`). It follows the camera's x so a whip never shows an edge.

**Scene setup inside `ThreeCanvas`:**
```tsx
<ThreeCanvas width={1080} height={1920} flat dpr={1} camera={{fov: 30, near: 0.5, far: 400}} gl={{antialias: false, powerPreference: 'high-performance'}}>
  <color attach="background" args={['#140C30']} />
  <fog attach="fog" args={['#140C30', 60, 160]} />
  <hemisphereLight args={['#A9B4FF', '#3A1D5E', 0.9]} />
  <Sun look={look} night={1} wide={1.3} />            // soft shadows following the target
  <directionalLight position={[-8, 3, -6]} intensity={1.1} color={C.cyan} />   // cyan rim
  <directionalLight position={[8, 1, -5]} intensity={0.9} color={C.pink} />    // pink rim
  <Rig pos={p} look={look} roll={...}><Cameo .../></Rig>
  {stations}
  <Backdrop t={t} x={pos[0]} />
  <Finish t={t} ab={whip * 0.5} bloom={0.13} />
</ThreeCanvas>
```

**Palette `C`:** ink `#0B0718`, night `#150E2E`, cyan `#46E8FF`, pink `#FF3B6F`, yellow `#FFD23F`, violet `#7B4DFF`, orange `#FF8A3D`, mint `#5CF2B0`, white `#F6F3FF`, steel `#8C93B8`, dark `#2A2350`, skin `#E9A983`, brain `#FF8FB0`. Background `#140C30`. Stage-prop ink `#2B2D55`. Episode accent red `#FF4F5E`.

---

## 5. The kit (`src/lab.tsx`)

**Materials and meshes**
- `M({g, c, glow, ink, pos, rot, s})`: a toon-shaded mesh (`MeshToonMaterial` with a stepped gradient, emissive = colour × glow) plus an **ink outline** (the same geometry pushed out along normals by `ink`, default 0.045, black back faces). Every solid thing is an `M`.
- Cached geometry: `box(w,h,d,r)` rounded box, `ball(r)`, `cyl(a,b,h)`, `cap(r,l)` capsule, `ring(r,tube,arc)`, `octa(r)`, `heart()`.
- `Many({n, g, c, at})`: instanced copies, `at(i)` → `[x, y, z, scale, rx, ry, rz, colour]` (scale 0 hides).
- `Panel({id, w, h, paint})`: a flat canvas-painted picture in 3D (screens, signs, app UIs); `paint(g, w, h)` draws with Canvas 2D. Same id = same texture.
- `Txt`: one line of 3D text (mono or comic).
- `Holo`: a hologram version of a geometry (transparent cyan with edges, scanline flicker).
- `Beam({a, b, k})`: a glowing tube between two points, drawn to fraction k (data flowing).
- `Limb`: a solid arm between two points.

**Stage props:** `Stage`, `ServiceBox` (a 1.7 box with a glowing label screen, three status lights, a `Tag` label above), `Tag` (sticker label in 3D), `Walker` (little person with hop), `House`, `Check`, `Cross`, `Phone` (with a painted screen), `Db` (database cylinder), `Rack` (server rack with blinking lights), `text()` / `sticker()` canvas helpers.

**Timing helpers:** `ramp(t, a, b)` cubic in-out 0→1; `pop(t, at, d)` comic overshoot 0 → 1 (never exactly 0); `during(t, a, b, d)` pop in at a, ramp out at b; `lerp`, `clamp`, `rnd(i, seed)` stable random. **Never let a scale hit 0 or a `pow` go negative in a shader:** NaN becomes a black frame after bloom. Use `Math.max(1e-3, k)`.

**The host (`Host({t, talk, lid, look, mug, card})`):** a pink folded brain (46 small spheres on a sphere) with two big white eyes, eyelids (`lid` 0 open .. 1 shut, blink every 3.4 s), dark brows; a cyan glass cylinder (opacity 0.09) with a shine panel and rising bubbles; a steel lid with a violet cap and an antenna with a glowing pink tip; a dark base with a violet band and a yellow **speaker grille that moves when talking**; a little thruster flame under it; a steel arm holding a **yellow mug** (raise with `mug`), the other arm gesturing (`card` shows a heart card). Bobs ±0.06, sways gently. `talk` comes from the words: `0.45 + 0.55·|sin(13t)|` while a word is being spoken, else 0.

**Cameos:** small host pop-ins in camera space, 10 units ahead of the camera, on the left or right edge (`[from, to, x ±0.62, y −0.25, scale 0.25, lid]`), sliding in from the side, with their own point light. Use them for reactions ("RUDE.", sipping the mug). In close scenes pull them nearer with a scale.

---

## 6. Camera

- `SHOTS: Shot[]` = `[time, cameraPos, lookAt]`; `camAt(SHOTS, t)` eases between keys with `ramp` (cubic in-out). Write shots relative to a station: `s(t, X.search, [0, 6.2, 21], [0, 2.4, 0])`.
- Pattern per station: arrive (whip from the previous station over ~0.8 s), hold with a tiny drift (+0.4 on x over the beat), whip on.
- Distances: 17–23 units away, eye height 4–9, looking at y 0.8–3.8. **Portrait is narrow:** keep a station within ~7 units wide and keep subjects in the top 70 % of the frame (captions are at y 1380).
- **Whip:** measure camera speed (`whip = clamp((|pos(t) − pos(t−0.04)| − 0.6) / 3)`); feed it to `Speed` lines (70 white radial slivers), chromatic aberration (`Finish ab`), and a slight roll (`whip × 0.05`).
- Always alive: a slow handheld drift (`sin(0.7t)·0.1`, `cos(0.9t)·0.07`), roll `sin(0.5t)·0.008`. Shake on impacts (`during(...)·0.08–0.12` into the position).

---

## 7. Finish (the comic look)

`Finish({t, ab, bloom})`: EffectComposer → RenderPass → UnrealBloom (radius 0.5, threshold 0.8, **strength 0.13**; higher blows out white surfaces) → OutputPass → a custom shader that adds:
- glitchy row jitter and RGB split driven by `ab` (whips, explosions),
- **halftone dots** (11 px grid at 45°) in the mid-darks,
- a vignette (`1 − |uv − .5|² × 0.75`),
- fine grain (±0.011).

Speed lines are drawn in HTML over the canvas (`Speed`).

---

## 8. Text on screen

**Captions (`Captions` + `chunks`):**
- `const LIST = chunks(WORDS, SECONDS - 0.3)` splits the words at punctuation, after ~17 letters, or after 4 words. Each chunk stays until the next starts (no overlaps).
- Drawn at **y 1380**, x 60–1020, centred: **Bangers 112 px, UPPERCASE**, white with a 16 px ink stroke (`#0B0718`, paint-order stroke) and a hard drop shadow `7px 9px 0` ink; a slight alternating tilt per chunk. Each word **pops** (`pop`, 0.22 s overshoot) at its spoken time.
- Key words in yellow: `HOT = {word: C.yellow}` for every important noun/number (normalised lowercase, punctuation stripped). Be generous: sd10 has ~100 hot words.

**Bursts** (`Burst {t, from, to, x, y, w, text, fill, c, size, rot}`): spiky 36-point star, ink shadow offset, ink stroke 10, orange halftone ring, Bangers text with an ink stroke. For shouts: "WILD PART!", "$80?!", "BUMPED!", "OVERBOOKED", "BOOM!", and "FOLLOW" at the end. Place at y 250–420 (top band), width 560–760.

**Balloons** (`Balloon`): white ellipse speech balloon with ink stroke 9 and a tail, Bangers 60. For the host's or a character's line: "RUDE.", "SORRY, SIR.", "SHARING MOMENT." At y 520–560.

**Chips (top-left, y 120, x 60, JetBrains Mono 700, 30 px):**
- First 1.6 s: a yellow box with the episode number + "SYSTEM DESIGN, UNHINGED".
- Then per step: a pink box "STEP n/N" + the step name ("CACHING"), fading in at the step start and out 0.5 s before the next.

---

## 9. Machines (the main objects)

Each step's idea is a physical machine the camera visits. Do a second design pass: real construction, connected parts, small secondary motion. Examples that worked:
- **sd06 streaming:** encoder machine (reel in, 240p→4K frames out, 50 dino versions), a film strip chopped into 4-second chunks, an Open Connect globe with ISP servers preloading at night, a control cloud doing account/device/plan checks, an adaptive pipe with a speed dial, a buffer conveyor.
- **sd07 payments:** a courier robot carries the request through gateway (card → token), the shop's bank with $-eyes, the card-network switchboard, your bank's fraud detective and OTP, a padlock hold, capture, a settlement netting machine, a unique-ID shield against double taps.
- **sd08 big shop:** a monolith shattering into microservices, a search index wall, edge + load balancer + auto scaling, a key-value locker wall for carts, two shoppers racing for the last charger, a message queue with workers, a saga undoing the chain.
- **sd09 video site:** upload rain, storage in 3 data centres (one catches fire), a transcoding machine field, metadata DB shards (Vitess), a search gavel ("JUDGED"), ISP caches, the long tail, adaptive streaming, a views pipeline.
- **sd10 flight booking:** a 1960s mainframe, a GDS hub wired to airline towers, a route map multiplying paths, a departures board of cached prices ($50 → live $80), a cabin cutaway with seat 14A padlocked on a timer, the PNR record X7K9QP read by every system, an e-ticket printer, a crystal ball for overbooking, the gate.

Screens and signs are `Panel`s painted with Canvas 2D (an app UI in white with a blue header, a dark departures board in yellow and mint).

---

## 10. Sound

- **Music:** `music/circuit-synthwave.mp3` with `loop`, keys `[[0,0],[1.2,0.1],[END-2.1,0.1],[END-1.5,0.2],[END-0.4,0.2],[END,0]]`.
- **Effects:** ~35–40 cues in 2+ minutes: `whoosh` 0.4 on every whip, `pop` on things appearing, `ping` on messages, `stamp` on verdicts, `thud` on failures, `tick`/`lever` on clicks, `ding`/`coin` on wins, `beep`, `glitch` (0.1) on weirdness, `boom` (0.2) on explosions. Keep booms and glitches off spoken words.
- Tell the user the sounds were chosen by title and ask them to listen.

---

## 11. Cover

A `Still` that renders the reel itself at a strong moment with `cover` (no bursts/captions) and `still` (fixed time), then over it:
- a dark gradient over the bottom (`rgba(20,12,48,0)` at 55 % → `.85` at 78 %),
- a big `Burst` with the hook ("YOU GOT BUMPED"), at (560, 330), w 720, size 110, yellow fill, pink text,
- the title in Bangers 132, white with a 22 px ink stroke and a pink `10px 12px 0` shadow, rotated −3°, at y 1270: line 1 white, line 2 yellow ("HOW FLIGHT / **BOOKING WORKS**"),
- the top chip centred at y 110 (yellow number box + "SYSTEM DESIGN, UNHINGED", mono 38).

---

## 12. Render safely

3D renders are heavy (a 5-tab render once ran the PC out of memory). Use the memory cap:

```bash
timeout 1500 systemd-run --user --wait --quiet -p MemoryMax=5G -p MemorySwapMax=0 -E PATH=$PATH --working-directory=$PWD \
  npx remotion render FlyReel 04_exports/sd10-flight-booking.mp4 --gl=angle-egl --concurrency=2 --log=error
npx remotion still FlyThumbnail 04_exports/sd10-flight-booking-thumbnail.png --gl=angle-egl
```

If memory still runs out: `--concurrency=1`, render chunks of ~220 frames with `--muted`, concat them, render the audio separately (`--codec=wav --concurrency=1 --gl=angle-egl`) and mux. `systemd-run` sends the output to the journal.

---

## 13. Checks

- Contact sheet, one frame every 0.7 s: `ffmpeg -i out.mp4 -vf "fps=1/0.7,scale=270:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=red,tile=6x4" sheet%02d.png`.
- `blackdetect` must find **0 black frames** (NaN from a zero scale shows up as black).
- `ebur128`: about −16 LUFS; peak under −1 dB.
- Look for: captions over a burst or a machine, machines leaving the frame on the sides, a host cameo behind the set, a station visible half-built during a whip, unreadable painted text, brand look-alikes.
- View the main machine of each step and the cover full size. Fix, re-render, re-check the final.

## 14. Export names

`04_exports/sdNN-<topic>.mp4` + `sdNN-<topic>-thumbnail.png` (number first). Extra versions get a suffix (`sd03-google-maps-comic.mp4`).
