# Voice-to-video studio: full setup for Windows

This one file rebuilds the whole project: the folder layout, every library at the same version, the Claude Code plugins, the rule files (`CLAUDE.md`, `PSYCHOLOGY_VIDEO_STYLE.md`, `SFX_CREDITS.md`) and all of the source code. With it you can make videos of the same quality: the Whyvine psychology reels and the "System design, unhinged" 3D series.

**Quick way:** install the tools in step 1, open an empty folder in Claude Code and say:
> "Read REPLICATE_SETUP_WINDOWS.md and recreate every file in Part B exactly, then run the setup steps."

**By hand:** follow steps 1–7 below.

---

# Part A: setup

## 1. Install these tools

Open **PowerShell** and run:

```powershell
winget install OpenJS.NodeJS.LTS        # Node 24 (made with v24.18.0, npm 11.16.0)
winget install Python.Python.3.12       # Python 3.12 for Whisper transcripts
winget install Gyan.FFmpeg              # ffmpeg (made with 8.0.1), used to check audio and video
winget install Git.Git
npm install -g @anthropic-ai/claude-code
```

Close and reopen PowerShell, then check that each tool runs:

```powershell
node -v; npm -v; python --version; ffmpeg -version; git --version; claude --version
```

You also need:
- **A GPU driver that is up to date.** The 3D series renders with WebGL. NVIDIA, AMD or Intel are all fine.
- **At least 16 GB of RAM.** See step 6.
- **Optional, for faster Whisper on NVIDIA:** the CUDA 12 runtime and cuDNN 9. Without them the script falls back to the CPU, which works but is slower.

## 2. Create the folder layout

```powershell
mkdir video-editing; cd video-editing
mkdir 01_raw\voice,01_raw\music,01_raw\sfx,01_raw\images,01_raw\icons,01_raw\lottie,01_raw\fonts
mkdir 02_reference,03_transcripts,04_exports,scripts,src
git init
```

Here is the finished layout:

```
video-editing/
├─ 01_raw/            Remotion public folder (staticFile('voice/x.mp3'))
│  ├─ voice/          voiceovers go here
│  ├─ music/          circuit-synthwave.mp3, curious-ambience.mp3
│  ├─ sfx/            beep boom chime coin ding glitch honk lever ping pop stamp thud tick whoosh (.mp3)
│  ├─ icons/          whyvine-logo.png (channel logo)
│  ├─ images/  lottie/  fonts/
├─ 02_reference/      style references (never rendered)
├─ 03_transcripts/    Whisper JSON output
├─ 04_exports/        final renders
├─ scripts/transcribe.py
├─ src/               Remotion code (see Part B)
├─ CLAUDE.md  PSYCHOLOGY_VIDEO_STYLE.md  SFX_CREDITS.md
├─ package.json  tsconfig.json  remotion.config.ts  requirements.txt  .gitignore
```

## 3. Create the files

Copy every file in **Part B** to the path in its heading, with the same content exactly. The quick way is to let Claude Code do it.

## 4. Install the libraries

```powershell
npm install                      # exact versions come from package.json
npm install --save-exact remotion@4.0.541 @remotion/cli@4.0.541 @remotion/three@4.0.541 @remotion/google-fonts@4.0.541 three@0.181.2 @react-three/fiber@9.8.2 react@19.3.1 react-dom@19.3.1
py -3.12 -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

Use **exactly the same Remotion version for every `remotion` / `@remotion/*` package**, or Remotion will warn and may fail. On the first render, Remotion downloads its own headless Chrome by itself.

The Whisper model (`large-v3-turbo`, about 1.6 GB) downloads into `.models\` the first time you transcribe.

## 5. Add the media

Media files can't go inside a markdown file. You need:
- **Sound effects and music:** ask for `starter-assets.zip`, which holds `01_raw/sfx`, `01_raw/music` and `01_raw/icons`, and unzip it into the project folder. You can also download the CC0 originals from the links in `SFX_CREDITS.md` and prepare them with the ffmpeg line in `CLAUDE.md`.
- **Voiceovers:** your own, in `01_raw\voice\`.

## 6. Commands on Windows

| Task | Command |
|---|---|
| Transcribe a voice | `.venv\Scripts\python scripts\transcribe.py 01_raw\voice\<file>.mp3` |
| Preview in the browser | `npm run studio` |
| Render (psychology reels) | `npm run render:part17` (and the others in package.json) |
| Render (3D system design) | see below |

**Differences from Linux (important):**
- **GPU flag:** the scripts use `--gl=angle-egl`, which is for Linux. On Windows, change it to **`--gl=angle`** in `package.json` (search and replace `angle-egl` with `angle`).
- **Render the 3D series with `--concurrency=1`.** `systemd-run` from `CLAUDE.md` doesn't exist on Windows. One tab of a 3D render uses about 3 GB of RAM, and 5 tabs crashed a 15 GB PC. Close Chrome and other heavy apps while rendering. If it still runs out of memory, render chunks and join them:
  ```powershell
  npx remotion render LikesReelC 04_exports\c1.mp4 --gl=angle --concurrency=1 --frames=0-219 --muted
  # ...then the next chunks; join them with ffmpeg -f concat and add the audio back
  ```
- **Paths:** use `\` in PowerShell. In code, paths stay `/` (`staticFile('voice/x.mp3')`).
- **Whisper on the CPU** is the automatic fallback (`int8`). It is fine, just slower.

## 7. Claude Code plugins and skills

Inside the project folder, run `claude`, then type these lines:

```
/plugin marketplace add anthropics/claude-plugins-official
/plugin marketplace add DietrichGebert/ponytail
/plugin install ponytail@ponytail
/plugin marketplace add sanskarprajapati/parallax-doc
/plugin install parallax-doc@parallax-doc
```

- `ponytail` 4.8.4 keeps code short and minimal.
- `parallax-doc` 0.1.0 is the history-documentary style the history format in `CLAUDE.md` refers to.

Claude Code reads `CLAUDE.md` automatically. Before every new video, ask it to also read `PSYCHOLOGY_VIDEO_STYLE.md` and the "Lessons log". The quality comes from those rules: a second design pass, viewing frames large, checking a frame every 0.7 s, and never letting captions overlap.

**Optional memory notes.** These are what I had saved; say them to Claude once:
- Balanced pacing is the default: kinetic is too busy, calm is too dull.
- The channel is "Whyvine". The logo is in `01_raw/icons` and the brand green is #214C3B.
- Never reuse the last part's staging. Build each reel's world from its script.
- History videos use the parallax-doc style, not the psychology rules.
- Use one continuous pastel frame, never a background split between text and room.
- Make the best version before the first delivery: polish and check densely.
- The system design series is unserious 3D / hologram / comic, separate from the Whyvine rules.

## 8. Test that it works

```powershell
npm run studio            # opens http://localhost:3000; every composition should show up
npx remotion still LikesToyThumbnail 04_exports\test.png --gl=angle
```

A cover image means the 3D pipeline works. Note: `LikesReel*` needs `01_raw/voice/sysdesign-01.mp3` and the psychology reels need their own voice files. Without them, those compositions show an audio error, but the code is fine. Add your own voice and ask Claude to make a new video.

---

# Part B: every file, exactly


## `CLAUDE.md`

````markdown
# Voice-driven motion graphics

Input is a voiceover. Output is a fully animated video made with Remotion.

- `01_raw/`: Remotion public dir. Voice in `voice/`; music, sfx, images, icons, lottie, fonts alongside. Load with `staticFile('voice/x.mp3')`.
- `02_reference/`: style references, never rendered.
- `03_transcripts/`: Whisper output.
- `04_exports/`: final renders.
- `src/`: Remotion code, one pair of files per video:
  - `src/kit.tsx`: shared pieces
    - colours and timing helpers
    - captions (`Line`), `Ease`, `EndCard`
    - characters (`Person`, `Desk`, `Laptop`)
    - acting helpers (`acting`, `track`), `stageCamera`, `Blobs`, `STAR`, `SPARK`
    - the coworker `Them`, the manager `Boss`, props (`HEART`, `Legs`, `Phone`, `Mug`, `Dots`, `ClockFace`, `Chai`, `Tiffin`), sound (`Sfx`, `Music`)
  - Part 14, Leaving On Time: `src/facetime-reel.tsx` (one office at six o'clock from your desk: two coworkers typing in the back row, the manager's glass office on the left, the EXIT door on the right, the wall clock between; the `Firm` iris layer (Reid 2015) opens out of the clock and closes into a SAME stamp; at the end you send the end-of-day update and walk out of the EXIT door) and `src/facetime.tsx` (captions, `Mate`, `Clock`, `Door`, `ManagerWindow`, thumbnail)
  - Part 17, Confidence: `src/boat-reel.tsx` (one boat: the confident coworker on deck, you turning the engine inside the hull, the manager on a pier who only sees the deck; the `Study` iris layer opens out of the lifebuoy) and `src/boat.tsx` (captions, `Boat`, `Gear`, `Waves`, `Pier`, thumbnail). Voices of Parts 15 and 16 were removed from `01_raw/voice/`, so those can't be re-rendered.
  - Part 16, Rosy Retrospection: `src/rosy-reel.tsx` (you and a big snow globe holding your old office; the `Trip` iris layer opens out of the globe) and `src/rosy.tsx` (captions, `Globe`, `Glasses`, thumbnail). `Figure` (arms), `Bubble` and `T` now live in `src/kit.tsx`.
  - Part 15, Spotlight Effect: `src/spotlight-reel.tsx` (water-cooler corner; a lamp on a ceiling rail follows you; the `Study` and `Night` iris layers open out of the lamp; you turn the dimmer down at the end) and `src/spotlight.tsx` (captions, `Figure` with arms, `Lamp`, `Room`, thumbnail). Part 14's voice file was removed from `01_raw/voice/`, so it can't be re-rendered.
  - Parts 1–13, the bridge reel, the long-form crush video and the Jallianwala history doc: code and exports deleted at the user's request (2026-11-18 and 2026-11-23) (design notes stay in `PSYCHOLOGY_VIDEO_STYLE.md` and below).
  - `src/thumbnail.tsx`: the thumbnail template
  - `src/Root.tsx`: registers every video and thumbnail

**Long-form YouTube videos (16:9, 1920×1080), started 2026-11-17.** Same house style as the reels; only the layout changes.
- First one: "The psychology of an office crush" (5 min, 4 parts); its code and export are deleted.
- **Layout:** captions in a band at the top (`Line` with `x={140} w={1640}`, y 110, size 64), one phrase at a time; the stage below (floor `GY = 1010`). Framing as everywhere: one person centred (x 960), two on the thirds (640 / 1280).
- **Captions are generated** from the transcript by a script (phrase splitting at sentence ends / commas, never leaving 1–3 words orphaned; name fixes; a keyword → highlight map). With 800+ words, hand-writing `Line` cues isn't practical. Check names in the output (Whisper wrote "Zions" for Zajonc, "Yvine" / "Why Vine" for Whyvine).
- **Chapters:** each "Part N" the voice announces gets a `ChapterCards` title card and its own world (different place, props and central object), with an iris layer for its study.
- **Sound:** effects + music as always; `Music` takes `loop` because the track (125 s) is shorter than the video.
- **End:** `EndScreen` (logo + "Notice the why.") instead of the 9:16 `EndCard`.

**History documentaries (16:9, 1920×1080), started 2026-11-17: a separate format. Do NOT apply the psychology rules** (no pastel backgrounds, Sora, flat characters, calm captions, `EndCard`/`EndScreen`, purpose-per-character, framing rule). The user asked for the `parallax-doc` plugin style (skill `parallax-doc:parallax-doc`; its `references/style.md`, `transitions.md` and `blocks.md` hold the numbers):
- **One continuous camera, no hard cuts, no crossfades between worlds.** Every scene hands over through something on screen: dive (push + blur, next sharpens in), zoom-through into a pinned 16:9 print that *is* the next scene's first frame, paper held up to camera / pushed to fill / dropped away, object wipe (dark pillar; new world right of its centre line), seam pass (smoke column), cover pass (troops or a wall rolling past). Use 4+ kinds a minute, never the same twice in a row.
- **Camera:** always moving (`cam()` keys `[t, [scale, cx, cy], ease]`, log-scale zoom), sine.inOut for moves, power2.in for dives; depth planes with `par(c, factor)` (motes, wall edges, rifles, smoke).
- **Text:** Cormorant Upright 600 typed on the narrated word (`Typed`, 1.5–2 frames a letter), ivory with glow, exactly one red word (`|word|`, #ff1f35 with bloom); Inter 600 spaced caps for places, names and dates (`Label`, 3 frames a letter). Text pinned in depth (on a map in perspective, between walls) where it fits. A glowing red line once or twice a minute (pen circle on the calendar, walls traced, exit blocked, clock arc).
- **Look (`Finish`):** desaturate (0.74), contrast up, cool soft-light tint, lifted blacks, heavy vignette, per-frame grain tiles, 6 px dot grid, dust specks, a vertical scratch every 4.5 s.
- **Pictures:** no OpenRouter key here, so the user chose: **real public-domain / CC0 archival photos** (Wikimedia Commons; check `LicenseShortName` via the API, avoid CC BY-SA) **plus layers drawn in Remotion** (calendar, site plan with crowd dots, rifles, smoke, pillars, dot fields). Store under `01_raw/history/<topic>/`; credits in `SFX_CREDITS.md`.
- **Sound:** narration over a generated drone bed (`music/drone-bed.mp3`), a quiet film-projector hum, wind on location scenes, and only a few effects (whoosh on hand-offs, a low `boom` on the hard facts, distant `gunshot-far` for gunfire). No cheerful music.
- **Facts:** check every on-screen name and number; the voice is not edited. Whisper wrote "Rolod" for Rowlatt.
- First one: "Jallianwala Bagh, 13 April 1919" (65.5 s); its code, photos, grain tiles and history sounds (drone bed, projector, wind, boom, gunshot) are deleted. For a new one, re-render with the per-frame grain then re-encode (`ffmpeg -crf 21 -preset slow`, `-c:a copy`): Remotion's file is ~670 MB otherwise.

**System design series ("System design, unhinged", 9:16), started 2026-11-25: a separate, unserious format. Do NOT apply the psychology rules** (no pastel, Sora, flat characters, calm captions, `EndCard`).
- **Look:** real 3D (`@remotion/three`) with toon shading and ink outlines, holograms, exploded teardowns, comic bursts and balloons, halftone, bloom. Dark violet night, cyan / pink / yellow. Each idea is a 3D machine; the camera whips from station to station.
- **Host:** our own brain in a jar (`Host` in `src/lab.tsx`), sarcastic, with a mug. The voice is Rick-like (the user supplies it); never draw Rick, Morty, portals or other show art.
- **Captions:** Bangers, one short chunk at a time, words pop on their spoken time (`chunks` + `Captions` from a words JSON).
- **Files:** kit `src/lab.tsx`; episode 01 `src/likes-reel.tsx` + `src/likes-words.json`; `npm run render:sd01`, `npm run thumbnail:sd01` (`--gl=angle-egl`; plain `angle` fails here).
- **Blueprint look (version B, 2026-11-25):** same scenes with `bp` (`LikesReelB`, `npm run render:sd01b`, `thumbnail:sd01b`). `BlueprintFinish` draws edges and hatching on blue paper, red pencil for hearts; `Dim` lines, `FIG.` names, title block; each scene draws itself on. `setStyle` switches fonts. Painted panels live on layer 1. Colours are read by hue: pink becomes red pencil, everything else is white ink. The hand font is wide, so shrink painted text.
- **Toy world + blueprint (version C, 2026-11-25, the recommended look):** `LikesReelC`, `thumbnail:sd01c`. Bright moulded plastic, floating islands (`Island`, `House`, `Scenery`), soft shadows (`Sun`), tilt-shift (`ToyFinish`), long lens (`toyCam`), Fredoka caption stickers. A blueprint sheet (`SHEETS`, `Roll`) unrolls for teardowns; night for the bedroom, day for the machine world.
- **Render safely (a 5-tab render of version C ran the PC out of memory and killed the session):** use `--concurrency=1`, chunks of about 220 frames with `--muted`, inside `systemd-run --user -p MemoryMax=5G -p MemorySwapMax=0`, then concat and copy the audio from another version. Takes 3 minutes.
- **Pitfalls:** a zero scale or a negative `pow` in a shader makes NaN, which bloom turns into a black frame (run `blackdetect`). Raw ElevenLabs voices can be at -31 LUFS: level to -15 first. Keep booms and glitches off spoken words (re-transcribe the final mix). Portrait is narrow: keep a station within ~7 units wide and 17-22 units away. Music `circuit-synthwave.mp3`.

**Psychology videos (Whyvine channel):** follow `PSYCHOLOGY_VIDEO_STYLE.md` — house style, brand/logo, colours, motion values, thumbnail template, workflow and checklist.

**Every reel is its own story with its own world (the user's top rule; see the "First rule" section in `PSYCHOLOGY_VIDEO_STYLE.md`).** Shared: the house style (colours, Sora text, flat characters, calm text, gentle motion, end card). Never reused: the staging. Don't copy the previous part's setup (e.g. two people at two desks). Pick the cast, places, props and camera from this script. A story about one person centres on one person.

**Best version first (the user's rule, 2026-11-24): "we can do better, then why you always settle for the normal thing?"** "It works" is not done. Before showing the user any video:
1. **Second design pass on the main object.** Real construction, details, parts that connect (e.g. gear → shaft → propeller on one line), small secondary motion (smoke, flag, water). Keeping code minimal never lowers picture quality.
2. **Look at it large.** View full frames of the main object and of each new scene, not only thumbnail tiles. View the cover too.
3. **Check densely.** A frame every ~0.7 s of the whole video, plus ~0.02 s after every caption's next first word. Look for overlapping or fading text, covered faces, props touching, floating or unconnected parts, anyone still for over 4 s.
4. **Captions never overlap in time.** Start a caption's fade at least 0.28 s before the next one's first word in the same place, and keep its last word up at least 0.32 s; if the voice is too quick for both, delay the next caption's first words, or put two short sentences in one caption block.
5. **Fix everything seen, then re-check the final render** (not just the draft). Report only what was checked, never "no overlaps" from scattered frames.
6. **Improve with each video.** Read "Lessons log" in `PSYCHOLOGY_VIDEO_STYLE.md` before starting; after user feedback, add the mistake and its fix there.

**Motion rule: text stays calm, everything else acts.**
- **Text:** words ease in on their spoken time and fade out. No extra text animation; the user likes the text as it is.
- **Characters:** never stand still for long. In every beat each one is doing something:
  - eyes look at whoever is speaking or being talked about
  - blinks every ~3.6 s
  - hands type when idle
  - nods, head tilts, and an open talking mouth when speaking
  - walking entrances and exits with a step bob instead of fades
  - reactions to the story: sweat drop, slump, small lift, sparkles
- **How:** use `Person`'s acting props (`look`, `blink`, `tilt`, `nod`, `talk`) with the `pose()` / `talking()` / `nodding()` helpers from `acting(t)` in `src/kit.tsx`. Copy the pattern from `Stage` in `src/facetime-reel.tsx`.
- **Props:** halos, hearts, bubbles, and badges should drift, twinkle, or bob gently rather than sit frozen.
- **Event props appear only during their event:** e.g. a mistake = red ✗ screen, "!" badge, papers falling, then everything is cleared. Never park a prop on screen for the whole video just to use it once.
- **Keep it gentle:** head tilts within ±7°, nods within ~6 px, no bounce, no spin, no hard cuts. The user rejected a "too much movement" kinetic version and a "too dull" calm version (both deleted).
- **Staging (the user's chosen "version B"):**
  - a stage-only camera gently zooms toward whoever the line is about
  - visitors walk up to the desk of the person they're talking to
  - props build up over the video (star sticker, paperwork pile)
  - small jolts and glances
  - dashed lines and rays that connect ideas
  - soft background circles drifting
- **Version C additions (first made for the Halo video, Part 2; its code is deleted):**
  - flashbacks and studies open through an iris out of a story object (e.g. a halo) into their own layer, then close back into a matching object
  - a character lives inside the data and receives the effect
  - dashed lines show cause → effect
  - eyebrows on everyone (`brow`, `raise`)
  - soft shadows under everything
  - role props (clipboard, helmet)
  - the hero's reward mirrors the favourite's (same star, gold screen, halo)
  - Details: `PSYCHOLOGY_VIDEO_STYLE.md` → "Staging and variety" and "Version C additions".
- **Check:** when sampling frames, look for any character that hasn't changed pose for more than ~4 s.

**Framing (the user's rule, 2026-11-17): follow basic camera composition.** One person on screen → centre them. Two people → balance the pair across the frame (each about a third in). When someone enters or leaves, the camera reframes with a slow pan (a `camX` pan offset) instead of leaving the hero off-centre beside empty space. Keep set pieces (poles, meters, props) from cutting through the centred character, and make backgrounds wide enough that a pan never shows their edge.

**Every character needs a story purpose (the user's rule, 2026-11-16).** No extras who are just there. The user flagged a dozing passenger in Part 10 who only looked at a phone: "this is not making any sense whole video need to have some purpose for each character or side character". A side character must carry a beat of the script (e.g. in Part 10 B the passenger *is* the stranger who gets promoted, cheers next to you, and gets off) and should appear only for that beat. The main character should also act the script's advice (e.g. writing plans on "work harder"). Show the story's emotion through what characters do, not only through icons.

Commands:
- Transcribe: `.venv/bin/python scripts/transcribe.py 01_raw/voice/<file>`
- Preview: `npm run studio`
- Part 17: `npm run render:part17` → `04_exports/confidence-office-psychology-part17.mp4`, `npm run thumbnail:part17` → `04_exports/confidence-thumbnail.png`
- Part 16: `npm run render:part16` → `04_exports/rosy-office-psychology-part16.mp4`, `npm run thumbnail:part16` → `04_exports/rosy-thumbnail.png`
- Part 15 B (one continuous background, no room block; the user disliked the separation in A): `npm run render:part15b` → `04_exports/spotlight-office-psychology-part15-b.mp4`
- Part 15: `npm run render:part15` → `04_exports/spotlight-office-psychology-part15.mp4`, `npm run thumbnail:part15` → `04_exports/spotlight-thumbnail.png`
- Part 14: `npm run render:part14` → `04_exports/leave-on-time-office-psychology-part14.mp4`, `npm run thumbnail:part14` → `04_exports/leave-on-time-thumbnail.png`

## Sound effects

**Status: approved (2026-11-16).** The user said: "add sound to part 10 and every part later on". From Part 10 on, **every video gets sound effects plus background music.**
- Use the "few effects + music" style (`CUES` + `MUSIC` in `src/facetime-reel.tsx`).
- Sound goes in the video the user receives. For Part 10 that is the "B" export, `promotion-office-psychology-part10-b.mp4`. For new parts, put the sound straight into the main export; no separate voice-only version is needed unless asked.
- Older parts (6–9) were made before this rule. Add sound to them only if the user asks.

**The user's rule for effects: only where necessary.** Use a sound only where it clearly belongs to something on screen and is sure to work: a lever pull that starts a chapter, a reward, a layer opening, a phone message, the final reveal. No sound for every small pop, tick or reel. About 20–25 cues in a 2-minute video is the ceiling.

**The pack:** nine sounds in `01_raw/sfx/` (not in git): `pop`, `whoosh`, `ding`, `coin`, `lever`, `ping`, `chime`, `thud`, `tick`. Reuse the same pack in every video so the channel sounds consistent. Sources are listed in `SFX_CREDITS.md`.

**Where sounds come from: Openverse (free).**
- Search: `curl -A "whyvine-video-tool/1.0" "https://api.openverse.org/v1/audio/?q=<words>&license=cc0&page_size=20"`. No account is needed.
- **CC0 only.** CC BY needs a credit in every video description. Never use NC licences; the channel is commercial.
- Don't use the `category` filter; it returns nothing.
- Pick short sounds (about 0.1–1 s) by title and length, then download the `url` field.
- Prepare every new file the same way, then add a row to `SFX_CREDITS.md`:
  `ffmpeg -i in.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.005,volume=<gain>dB" -ar 44100 -b:a 192k 01_raw/sfx/<name>.mp3`, where `<gain>` brings the peak to -3 dB (measure with `-af volumedetect`).

**How to use them in a video:**
- `Sfx` and the `Cue` type are in `src/kit.tsx`. A cue is `[time in seconds, file name, volume]`.
- Build the cue list from the same timing arrays the picture uses (lever pulls, reel landings, iris open and close), so sound and picture can't drift apart. Copy the pattern from `CUES` in `src/facetime-reel.tsx`.
- Volumes: about 0.15–0.4 per cue; whooshes need more (about 0.4). The `gain` prop on `Sfx` scales everything at once (Part 6 B uses 1.5).
- What gets a sound: things appearing (pop), layers opening or closing (whoosh), good moments (ding, coin, chime), bad moments (thud), clicks and presses (lever, tick), phone messages (ping). Keep it sparse; the voice comes first.
- Give a version with effects its own composition (a prop such as `sfx`) and its own render script and file name.

**Background music:**
- One track so far: `01_raw/music/curious-ambience.mp3` (CC0, a steady ambient pad, 125 s). Source in `SFX_CREDITS.md`.
- Use `Music` from `src/kit.tsx` with volume points `[time, volume]`: fade in over 1.5 s, about 0.12 while the voice speaks, up to about 0.3 where nobody talks (the end card), fade out at the end. See `MUSIC` in `src/facetime-reel.tsx`.
- Choosing a new track without hearing it: search Openverse for CC0 music longer than the video, then check loudness range (`ebur128`, LRA under about 7) and look at a waveform picture (`showwavespic`). Pick a steady, continuous one; reject tracks with silences, drums or a loud section. Level it with `loudnorm=I=-18:TP=-2:LRA=7`.

**Checking:** Claude cannot hear audio.
- Compare the loudness of a cue moment against the version without effects (`ffmpeg -ss <t> -t 0.6 -i <file> -af volumedetect -vn -f null -`). A cue moment should be about 1–3 dB louder, a moment with no cue identical, and the peak below 0 dB.
- Always tell the user the sounds were chosen by title, not by ear, and ask them to listen.

````

## `PSYCHOLOGY_VIDEO_STYLE.md`

````markdown
# Whyvine psychology video style

This is the house style for Whyvine psychology reels.

## First rule: every video is its own story

**The user's words: "each reel have diff story diff things, we need to make everything unique, its own story."**

- **Keep the same in every video:** the house style. Pastel backgrounds, Sora text with highlight blocks, the flat characters, calm text, gentle acting, the Whyvine end card.
- **Never repeat:** the staging. Build a new world from each script:
  - **Who is in it:** if the script is about one person, centre one person, not two people at two desks.
  - **Where it happens:** new places (hallway, coffee corner, meeting room, window, lift, home…).
  - **Props and central object:** new ones that come from the script (halo, mask, phone, vine…).
  - **Camera:** a different movement (stage zoom, panning walk-through, iris into a study…).
- **Before building,** look at what the earlier parts used (see the series table) and choose something different. Reuse code pieces from `src/kit.tsx`, never a whole layout.
- **Rejected for this reason:** the first Part 4 copied Part 3's two-desk setup and was rejected. The rebuild, a one-person walk through the office day, was accepted.

- **Reference for craft (acting, camera, iris layer), not for layout:** `src/boat-reel.tsx` + `src/boat.tsx` (Part 17, the newest). Code for Parts 1–13 is deleted.
- **Shared building blocks:** `src/kit.tsx`. Import from it; never copy. It holds:
  - colours, `prog`, `span`, `mix`, `blend`
  - `Line`, `Ease`, `EndCard`
  - `Person`, `Desk`, `Laptop`
  - `acting` (pose, blink, talk, nod, breathe), `track` (walking routes), `stageCamera`, `Blobs`, `STAR`, `SPARK`
  - `Them` (the coworker), `HEART`, `Legs`, `Phone`, `Mug`, `Dots`, `ClockFace`, `Chai`, `Tiffin`, `Sfx`, `Music`
- **Thumbnail template:** `src/thumbnail.tsx`

## The one rule: balanced motion

We tried three styles on the Office Crush voiceover. Only the middle one was kept. The code for all three has since been deleted; the rules below are what survived.

| Version | Verdict | Why |
|---|---|---|
| Kinetic | Rejected: "too much movement" | Springy pops, spinning words, 12 hard colour-wipe scene changes, characters popping in and out |
| Calm | Rejected: "too dull" | Black background, thin serif text, plain silhouettes |
| **Balanced** | **Kept: "great"** | Colourful but smooth, with one continuous scene |

**In practice:**

- **No hard cuts.** Run one continuous scene for the whole video.
- **No bounce, spin, or spring overshoot.** Everything eases in.
- **Keep the same characters on screen** from start to end. Tell the story by changing them rather than replacing them: their colour, mood, position, glow, or a dashed "away" outline.
- **Change the background slowly.** Blend between soft pastel tints at chapter breaks. Never wipe.
- **Sync text to the voice.** Each word appears at its spoken time.

## Brand

- **Channel name:** **Whyvine**, written as one word with a capital W. The voiceover sounds like "Y-Vine", but the logo spelling wins.
- **Sign-off line:** "Follow Whyvine. Notice the why."
- **Logo:**
  - Original: `01_raw/icons/Whyvine Botanical Question Mark Logo.png`. It has a solid cream background, so don't edit it.
  - Transparent copy: `01_raw/icons/whyvine-logo.png`. Use this one, loaded with `staticFile('icons/whyvine-logo.png')`.
  - If the logo changes, rebuild the transparent copy:
    `ffmpeg -i "<original>.png" -vf "colorkey=0xF3EEE7:0.12:0.08,format=rgba" 01_raw/icons/whyvine-logo.png`
  - The logo has a lot of empty space around it, so draw it large. On the end card it's 800×800 px.
- **Brand green:** `#214C3B`. Use it for the "why." highlight on the end card.
- **Brand cream:** `#F4EFE7`. Use it as the end card background, matching the logo.

## Colours

| Name | Hex | Use |
|---|---|---|
| Ink | `#1C1B26` | All main text, desks, outlines |
| Coral | `#FF5B4A` | Main accent: emotional words, hearts |
| Blue | `#3B5BFF` | Concept words (familiar, weeks) |
| Teal | `#14B8A6` | Second concept words (safe, close) |
| Yellow | `#FFC83D` | Spotlight, the final question word |
| Cream text | `#FFFDF8` | Text on top of highlight blocks |
| Brand green | `#214C3B` | End card only |

**Background tints**, one per chapter and blended over about 1.2 s:

| Tint | Hex |
|---|---|
| Cream | `#F7F1E5` |
| Peach | `#FDE4D6` |
| Periwinkle | `#E2E7FF` |
| Mint | `#D9F2EC` |
| Butter | `#FFF0C7` |
| Pink | `#FFE0EB` |
| Lavender | `#EDE6FF` |
| End card cream | `#F4EFE7` |

## Type

- **Font:** Sora, from `@remotion/google-fonts/Sora`. Use weight 800 for text and 600 for small lead-in lines ("It's called", "Follow").
- **Case and spacing:** sentence case, not all caps. Letter spacing `-0.02em`, line height 1.12.
- **Sizes on the 1080-wide frame:**
  - Normal sentence: 64–80
  - Punch line: 110–120
  - Small lead-in: 56–64
- **Key words get a rounded colour block** that wipes in left to right behind the word, with cream text on top. Give each sentence one or two blocks at most.
- **Captions are shortened sentences,** not every spoken word. Keep the meaning and the exact key words.
- **Show only one sentence at a time.** It fades up and out (0.35 s) before the next one arrives.

## Motion values

These are the numbers that make it feel "balanced". All easing uses `prog()` from `src/kit.tsx`, which is a smooth ease-out.

| Element | Animation |
|---|---|
| Word in | 0.5 s fade, rise 28 px, scale 0.94 → 1 |
| Highlight block | Wipes from 0.1 s to 0.55 s after the word |
| Sentence out | 0.35 s fade, drift up 24 px |
| Props in (`Ease`) | Fade, rise 30 px, scale 0.85 → 1 |
| Characters idle | Breathing only: scaleY ±1.2 %, slow sine |
| Floating hearts | ±8–10 px sine bob |
| Whole frame | Slow push-in, 3 % over the entire video |
| Background | Blend from 0.3 s before to 0.9 s after a chapter time |
| Character moves | 2–3 s smooth slides (e.g. moving closer) |

## Layout (9:16, 1080×1920)

- **Text zone:** top, y ≈ 280–720, x 80–1000, centred.
- **Stage zone:** bottom. Floor line at y ≈ 1450, characters stand at y 1300, desks at 1268.
- **Reels safe area:** keep everything important within y 250–1500. Instagram and TikTok cover the top and bottom with their buttons and captions.
- **Middle (y 800–1000):** keep this for a few floating props, such as a heart, the calendar, or dots.

## Illustration kit

All flat shapes with no gradients on objects. `Person`, `Desk`, and `Laptop` live in `src/kit.tsx`. The other props were deleted with the old videos, so redraw them in the same flat style if needed:

- `Person`: round head, hair cap, dot eyes, rounded body. Moods are `happy` (smile and blush), `flat`, and `unsure`. `gray` makes a "stranger".
- `Desk`, `Laptop`, `Chair`, `Calendar`, `Cup` (with steam), `Clock` (with Zz), `Building` (windows can light up), `Heart`.

**Characters must act, not just sit.** The user flagged characters "there without any reason" in Part 2, so give every character something to do in every beat. `Person` has acting props: `look` (eyes −1..1), `blink`, `tilt` (head roll in degrees), `nod` (px), and `talk` (mouth 0..1). See `Stage` in `src/facetime-reel.tsx` for the pattern:

- **Timing helpers:** a `pose([[from, to, value], …])` helper eases each value in and out. `talking()` and `nodding()` wrap it with a fast sine.
- **Blinks:** blink every ~3.6 s, with a different offset per character.
- **Eyes:** always look at whoever is speaking or being talked about.
- **Idle:** hands type on the laptop, as skin dots bobbing at y ≈ FLOOR − 44.
- **Entrances:** characters walk in from off-screen with a step bob, rather than fading in.
- **Reactions:** a sweat drop when stressed, a slump (nod down) when blamed, a small lift when something good happens, and sparkles around a new halo.
- **Keep it gentle:** head tilts within ±7°, nods within ~6 px, and never bounce or spin.

**Staging and variety.** The user compared two versions of Part 2 and chose the livelier one ("B"). These are now standard:

- **Story camera on the stage only:** zoom 6–16 % toward whoever the line is about, ease in and out over 0.6 s, then return to wide. The text layer sits outside the camera and never moves. Use the `SHOTS` list of `[from, to, zoom, focus x]` (see `src/facetime-reel.tsx`).
- **Characters go to each other:** a visitor (e.g. the boss) walks up beside the desk of whoever they're talking to, then crosses to the next person. Use the `BOSS_ROUTE` list of `[time, x]` keyframes with `track()`; a step bob plays automatically while moving. Stop just beside a desk, at x 470 or 610 with desks at 300 and 780, so they don't overlap the seated person.
- **Props that build up:** let the story leave marks that stay, e.g. a gold star sticker on the favourite's laptop, paperwork piling up on yours. Show change over time, not just a flash.
- **Small physical reactions:** a 16 px jolt on a surprise, a glance between co-workers during a title card, a smug head tilt.
- **Connect ideas visually:** a dashed line joining repeated badges ("a pattern"), slowly turning sun rays behind a character's good moment, a small star beside each data bar as it fills.
- **Living background:** 5 soft white circles (opacity ~0.32) drifting slowly behind everything, outside the camera (`Blobs`).

**Version C additions.** The user rated C "even better" than B and made it the final. Do all of these by default (the Halo code is deleted; see `Iris` + `Camp` in `src/facetime-reel.tsx` for the iris).

- **Flashbacks and studies get their own world, entered through a story object:**
  - Never fade the cast out to show data.
  - The stage camera pushes in (+16 %) on a meaningful object, here the favourite's halo. That object then opens as a circle (a clip-path iris with a 16 px yellow ring on its edge) to reveal a separate layer for the flashback. See `Flashback`.
  - The layer has its own look: warm vintage paper `#EFE6D2` for "1920".
  - Leave that chapter's tint out of `MOODS` so the outer background doesn't fight the iris.
  - To come back, the circle closes onto a matching object in the flashback, here the soldier's halo, revealing the office underneath, which never stopped.
  - Fade the ring out as the circle gets small (`opacity × r/160`) so no stray dot is left behind.
- **Put a character inside the data:**
  - A study or statistic gets a person: a soldier with `helmet` stands beside the chart.
  - The character receives the effect being explained: a halo, sparkles, and raised brows on the key trait.
  - Draw the idea spreading as dashed lines from the cause to each result, e.g. halo → each trait bar, turning each bar gold as its line arrives.
  - Keep chart labels at least 30 px clear of their bars. Labels at x 420 (Sora 800, 34) with bars at x 730–975 works.
- **Eyebrows on everyone:** `Person` has `brow` (−1 angry … 1 worried) and `raise` (0…1, surprise). Brows only draw when `brow` is passed.
  - Worried brows on the victim during blame.
  - Angry brows on the boss while scolding.
  - A slight smug brow on the favourite.
  - Raised brows on surprises and when a halo appears.
- **Grounding shadows:** a soft ink ellipse (opacity 0.1) under every desk, character, and walking visitor, at `FLOOR + 150`.
- **Role props:** give recurring roles an object that says who they are. The boss carries a clipboard, the soldier wears a helmet.
- **Show cause → effect for abstract claims:** e.g. dashed lines grow from the "one thing" star to each new checkmark ("everything else is good too").
- **Mirror the reward:** when the hero finally gets what the favourite had, give them the same symbols: their own gold star sticker and a gold laptop screen, plus the halo and rays.

How Office Crush used them as a storytelling device:

- **Stranger:** grey with a flat face.
- **Familiar:** turns colourful and smiling.
- **On leave:** a dashed outline.
- **Exposure count:** dots appear one by one above them.
- **Proximity:** the two slide closer.
- **The study:** the characters fade and a building appears, with two neighbouring windows lit coral.
- **"My person":** coral shirt, hearts, and a soft coral glow.
- **"The seat?":** the person fades and only their chair stays, under a yellow spotlight.

## End card (last ~4 s)

1. The background blends to brand cream `#F4EFE7`, and the characters fade out.
2. "Follow" (Sora 600, 64) appears at y 360 on the spoken word.
3. The Whyvine logo eases in (fade, scale 0.92 → 1) at y 420, 800 px.
4. "Notice the **why.**" appears at y 1110, with "why." in a brand-green block.
5. Hold for about 1 s after the voice ends. The videos run 61 s for a 60 s voiceover.

## Series: Office Psychology

Recurring cast. Keep them identical across parts so viewers recognise them:

- **"You":** left desk, teal shirt, black hair.
- **The co-worker / favourite:** right desk, coral shirt, brown hair.
- **The boss:** blue shirt, grey hair, ink tie, standing between the desks.

| Part | Video | Code | Exports |
|---|---|---|---|
| 1 | Office Crush: mere exposure + proximity | code deleted | deleted |
| 2 | The Halo Effect (final = version C) | code deleted | deleted |
| 3 | Make the Halo Work for You (4 tips) | code deleted | deleted |
| 4 | Lonely in a full office | code deleted | deleted |
| 5 | Work friend resigned (disenfranchised grief) | code deleted | deleted |
| 6 | Hooked on maybe (intermittent reinforcement) | code deleted | deleted |
| 7 | Leave a little room (why work friendships are harder) | code deleted | deleted |
| 8 | The jealous sting (friend's new lunch buddy; Cyberball, Krems) | code deleted | deleted |
| 9 | Okay. (one-word replies; Baumeister 2001, Kruger & Epley 2005) | code deleted | deleted |
| 10 | The promotion ache (Festinger 1954, Tesser 1980s, van de Ven benign envy) | code deleted | deleted |
| — | Just the bridge (unnumbered) (deadline-night romance; Dutton & Aron 1974, misattribution of arousal) | code deleted | deleted |
| 11 | Say no softly (Baumeister & Leary 1995 need to belong; Givi & Kirk 2022 declines hurt less than we think) | code deleted | deleted |
| 12 | The Sunday Scaries (LinkedIn survey ~8 in 10; Berns 2006 dread; Gilbert & Wilson impact bias) | code deleted | deleted |
| 13 | If only they knew (Clance & Imes 1978; 2020 review of 62 studies; Dunning & Kruger 1999; Tewfik 2022) | code deleted | deleted |
| 14 | Leaving on time (Elsbach 2010 face time; Reid 2015; Pencavel hours vs output) | `src/facetime-reel.tsx`, `src/facetime.tsx` | `leave-on-time-office-psychology-part14.mp4`, `leave-on-time-thumbnail.png` |
| 15 | The spotlight effect (Gilovich, Medvec & Savitsky 2000) | `src/spotlight-reel.tsx`, `src/spotlight.tsx` | `spotlight-office-psychology-part15.mp4`, `spotlight-thumbnail.png` |
| 16 | Rosy retrospection (Mitchell, Thompson, Peterson & Cronk 1997) | `src/rosy-reel.tsx`, `src/rosy.tsx` | `rosy-office-psychology-part16.mp4`, `rosy-thumbnail.png` |
| 17 | Confidence over competence (Anderson, Brion, Moore & Kennedy 2012) | `src/boat-reel.tsx`, `src/boat.tsx` | `confidence-office-psychology-part17.mp4`, `confidence-thumbnail.png` |

Visual devices introduced in Part 3, a **list video** with 4 numbered tips:

- **A goal that fills up:** an empty dashed halo appears over "you" when the goal is stated. One quarter lights (with sparkles) on the payoff line of each tip (`BuiltHalo`). The finale joins them into a full halo with rays.
- **Layout:** each tip's heading ("1. Win the first week") stays at the top (y 270) for the whole tip. Explanation lines go below at y 430 and y 600–660, because a heading can wrap to two lines.
- **Each tip gets its own prop:**
  - weekday tiles where Monday grows and the rest fade (primacy effect)
  - a reply as a paper plane, plus a clock with a check
  - check dots that become a "dependable" tag on your shoulder
  - a check on the laptop, plus an update bubble flying to the boss
  - a clock and notebook, sitting upright
- **Mirror the series:** the opening repeats Part 2's setup (the favourite makes a mistake while the boss strolls past reading his clipboard and humming). The ending flips it: you make the same mistake, and the boss says "It's okay!" to you.
- **How a work mistake looks** (`Mistake`, code deleted), always in the series' language:
  - the laptop screen turns red with an ✗ error popup
  - a coral "!" badge appears above the person, clear of their halo
  - a stack of papers is knocked off the desk onto the floor
  - the person's brows go worried for a beat
  - Everything disappears once the moment passes: the popup closes, then the papers are cleared.
- **Make each payoff land:** every earned halo quarter bursts with an expanding ring. Other payoffs get their own marker: a "×2" badge for "counts double", a dotted trail behind the reply plane, and a presentation board with growing bars to show "present in meetings".
- **Tease the next part visually:** for "lonely in an office full of people", grey background figures fade in, everyone turns grey, and "you" sit in a cold blue spotlight with a dimmed halo.

Visual devices introduced in Part 2:

- **Halo:** a yellow ring with a soft glow above a character's head.
- **Mistakes:** red laptop screens and coral "!" badges. Three badges in a row mean "a pattern".
- **Speech bubbles:** a zigzag scribble for a lecture, short words like "It's okay!" or "oops".
- **Study data:** horizontal rating bars that fill on each spoken trait.

## Thumbnail / cover

The template is `Thumbnail` in `src/thumbnail.tsx`. Make one `Still` per video in `src/Root.tsx` and render it with:

```bash
npx remotion still <StillId> 04_exports/<name>-thumbnail.png
```

- **Size:** 1080×1920. The Instagram profile grid crops it to 4:5, so keep all key content within **y 285–1635**.
- **Background:** one pastel tint from the video.
- **Logo:** at the top, 300 px.
- **Tag pill:** the concept name in caps, e.g. "THE MERE EXPOSURE EFFECT". Ink background, cream text.
- **Headline:** 3 lines in Sora 800. The last line is the big keyword in a coral block, e.g. "Why you fall / for your / **co-worker**".
- **Art:** the same characters and props as the video. Never let hearts or props touch faces.
- **Footer:** the video's hook question, e.g. "Is it them… or the seat?"

## Workflow for a new video

1. Put the voiceover in `01_raw/voice/`. Move or keep old ones, because old compositions point at their own audio files by name.
2. Transcribe it: `.venv/bin/python scripts/transcribe.py "01_raw/voice/<file>"`, which writes word timings to `03_transcripts/`.
3. Read the transcript and split it into 6–8 chapters. Pick one background tint per chapter, and choose what the characters do in each.
4. Make a new pair of files like `src/facetime-reel.tsx` (scene, camera, staging, iris layer) and `src/facetime.tsx` (captions, video-specific parts, thumbnail). **Import** the shared pieces from `src/kit.tsx` instead of copying them. Then write only:
   - `VOICE`
   - the `MOODS` tints
   - the `Line` cues with the new word times
   - this video's `Stage` beats
   - `<EndCard follow={…} notice={[…, …, …]} />`
   - `<NAME>_SECONDS` = voice length + about 1 s

   Add its thumbnail `Still` in the same file.
5. Register a `Composition` and a thumbnail `Still` in `src/Root.tsx`, and point the `render` and `thumbnail` scripts in `package.json` at them.
6. Render with `npx remotion render <Id> 04_exports/<name>.mp4`. It takes about 30 s.
7. **Check before calling it done:**
   - Follow "Best version first" in `CLAUDE.md` (second design pass, large frames, dense sampling, every caption change).
   - Pull frames with ffmpeg, especially mid-chapter and just before each sentence exits, and look for overlapping text and props covering faces.
   - Confirm the audio track exists and the duration is right.
8. Make the thumbnail from the template.

## Mistakes we already hit (don't repeat)

- **Fade timing:** a sentence's `until` must come before the next sentence's first word, or the two overlap. "Add the" once stayed on screen under the next sentence.
- **Line width:** a long word at a big size wraps onto the next line. "THE CO-WORKER" at 170 px did this. Split it into its own line or reduce the size.
- **Prop placement:** props placed by guesswork landed on faces. Cups belong on desks at y ≈ 1228, not at head height.
- **Colour blending:** blending a colour that's already been blended needs the helper to return hex, not `rgb()`, or the colour turns black.
- **Whisper:**
  - It can hallucinate repeated text at the end of a file. The transcribe script uses `condition_on_previous_text=False` to prevent that.
  - It may print an "Okay." after the last word. Check the loudness before trimming.
- **Copyright:** don't put famous brand or person names on screen as images (e.g. Vanilla Ice). Text only, or leave them out.
- **One-time events:** props for a one-time event must not sit on screen for the whole video. A coffee mug parked on both desks from start to finish, then tipped over for the "mistake", was flagged by the user as confusing and not reading as a work mistake. Show event props only while the event happens. Only story-earned props (star sticker, "dependable" tag, paperwork) may stay.

### Part 4 devices (Lonely in a Full Office)
- **Its own world, not the desk pair:** one person (you) walks through the day. The camera pans through one continuous world: a hallway full of walking people → a coffee corner → a glass meeting room → a window at sunset. Characters have legs here (`Legs`) because they walk.
- **Hallway:** a crowd loops past in two back lanes. A calendar and message bubbles pop out of your phone. On "alone" everyone turns grey and you slump under a cold blue spotlight. Dashed links run to every passer-by on "how many people".
- **The study** opens through an iris out of the empty dashed heart above you. Inside: "Many people" (a sad person in a crowd) vs "One connection" (two people joined by a gold thread and a heart).
- **Coffee corner:** two visitors make small talk (sun, clock and mail bubbles). Then groups chat with each other, and the two visitors leave together without you.
- **Meeting room:** everyone raises a smiling mask and wears a tie. A battery drains for "emotional labor". Your mask slips on "nobody sees the real you". The others fade to outlines on "feels empty".
- **Window:** sparkles on "nothing is wrong with you". You notice one coworker who is lonely too, the mirror of you. Two threads reach for each other but don't meet. You walk over, talk, and hand them your tea. A green Whyvine vine joins you, and the city lights come on.

### Every part needs its own staging
Before building, list what the previous parts looked like and make this one different: a different cast, places, camera movement and central object. Part 2 and Part 3 used two desks. Part 4 used a walk through the office. Don't reuse a part's layout unless the user asks.

### Part 5 devices (Work Friend Resigned)
- **Its own world: four pictures that ease into each other.** Staging used so far: Parts 2–3 two desks, Part 4 a panning walk, Part 5 acts and photo cards.
- **Farewell:** a "Resignation" mail card, colleagues walking in to clap under confetti, the friend holding a farewell box. A heart appears on your chest and cracks on "break". A teal dashed line stays between you as the friend walks out the EXIT door ("didn't leave your life").
- **Memory cards:** three tilted photo cards with live scenes inside (chai clink, shared lunch, the look across the meeting room). Time pills and a marching dashed loop show "routine". On "disappears" the friend in each card becomes a dashed outline (`Ghost`) and the cards turn grey.
- **The study** opens through a coral iris out of the big broken heart: the heart gets a name tag (Dr. Kenneth Doka, 1989), then "What you feel" (a solid broken heart) vs "What they see" (a faint outline, people walking past).
- **The empty chair:** passers-by cross with empty dashed speech bubbles ("no one says sorry"). A shared desk rises, your laptop opens, and the ghost outline sits in the friend's chair. The heart is stitched on "not being dramatic". Memory icons float over the ghost. A week of calendar ticks fills while a new hire sits down; the ghost floats out and settles beside you while more weeks appear.
- **Steady walkers:** people who cross the whole screen use a linear `interpolate`, not `track` (its ease-out makes them shoot past).

### Part 6 devices (Hooked on Maybe)
- **Its own world: one central object.** A slot machine whose five reels are the weekdays (`Machine`, with a per-reel schedule `SCHED` of [land time, symbol, spin start]). You stand beside it and pull the lever. The crush never appears as a character, only as faces on the reels and in your thought cloud, because the story is about what happens in your head.
- **Reel symbols (`Sym`):** warm face, cold grey face, coffee, chat, 11:00 night message, heart, "?". Good days drop coins and glow.
- **Thought cloud:** fills with the crush's face on cold days and at night, then shows "?" → lightbulb, the phone, faces merging into a heart ("thinking read as liking"), and the heart test (flicker, solid for "real", dashed for "not sure").
- **Skinner lab layer** opens through the iris out of the thought cloud and closes into the machine's lever. A rat presses a lever; a sign flips from "Every time" to "Random" and a press counter climbs.
- **Inside-you layer** opens out of your head: a dopamine blob, "Sure thing" vs "Maybe" bars, and a balance scale where one reply outweighs a pile of grey bubbles. It then blends into the 2011 study: two women, his profile card, "♥♥♥" vs "♥ ?", and heart meters of 3 and 5.
- **Ending:** all reels turn to glowing "?", the sign lights up "MAYBE", and your dashed line points at the "?" instead of a person.
- **Long scripts (~2 min):** keep one anchor object on stage and vary what it shows, and use layers for studies, so the video stays one continuous scene.

### Part 7 devices (Leave a Little Room)
- **Its own world: two islands and a gap.** You and a coworker stand on separate islands. A bridge of 12 planks stands for Hall's 200 hours. Staging so far: Parts 2–3 desks, Part 4 a panning walk, Part 5 acts and photo cards, Part 6 a central machine, Part 7 a gap and a bridge.
- **Hook:** an office floor seems to join the islands. Fact icons (coffee, clock, lunch) float over the coworker. On "still not really know them" the floor swings down and the gap appears.
- **The plan:** dashed planks appear in three steps with flags "50 h", "90 h", "200 h", and an outline heart fills as they add up. The bridge is the chart, so the study needs no separate layer.
- **Two kinds of time (`Token`):** grey tokens (work hours, status updates) rain through the gap and pile up at the bottom while an "hours together" counter races past 500 and "that counted" stays 0. Warm tokens (hanging out, talking about life, joking, doing nothing, shared hearts, chai, a question) land and become solid planks.
- **College layer:** opens through the iris out of a plank. Same islands, but the whole bridge builds itself while the two sit on it under a moon, with chai and an empty planner page.
- **The wall:** calendar blocks (`Block`) stack up in the gap between them for "every minute has a purpose", while the sun crosses overhead.
- **Aron:** hearts are tossed back and forth, each a little bigger, each laying a plank from alternating sides. Then "careful": both hold a folder like a shield and toss update tokens that fall.
- **Make room:** three schedule blocks slide apart and leave a glowing dashed slot. The last four planks come from chai, a question, a share, and a share back. The two walk out and meet in the middle with chai. A final row of blocks loses its middle one for "leave a little".
- **Lesson:** make the central object big enough to read on a phone. The first render's planks and flags were too thin and had to be enlarged.

### Part 8 devices (The Jealous Sting)
- **Its own world: one canteen lunch table.** Your friend (coral) and a new buddy (yellow shirt, curly hair, `Buddy`) sit behind a table with a striped cloth; you stand outside it holding your tiffin. Staging so far: Parts 2–3 desks, Part 4 a panning walk, Part 5 acts and photo cards, Part 6 a central machine, Part 7 a gap and a bridge, Part 8 a table you're not at.
- **Central object: the alarm.** A siren light (`Alarm`) appears above your head on "works like an alarm", rings (gentle wobble, sound arcs, pulsing glow) when the friendship seems to slip, turns gold on "I don't want to lose this", gets a "?" on "alarms get wrong", and becomes a heart on "it's a sign you care".
- **The sting (`Sting`):** a coral bolt with a ring on your chest each time the voice says jealous / harder / sting.
- **Thread:** a teal thread from your heart to your friend. It thins and goes dashed when "slipping away", you cup your heart to protect it, it fades as you step away. A second yellow thread (friend → buddy) shows "more than one good friend".
- **Cyberball layer (`Game`):** the iris opens out of an orange the friend and buddy toss between them (a game you're not in) into a monitor titled "Cyberball": three players pass a ball, then stop passing to you (dashed empty routes, you raise a hand). The screen turns into a brain scan: two brains (left out / physical pain) light the same spot, merge, pain rays, a plaster. Closes into your chest heart.
- **Wrong moves vs right moves:** you step back with a zipped mouth and a coral floor measure for "create distance"; then walk back with chai and a sunrise "tomorrow", sit down, tiffin on the table, and all three lean closer.
- **Iris centres under a base zoom:** this stage uses `stageCamera(..., 0.08)`, so the `Game` layer maps stage points through the same zoom before using them as iris centres.

### Part 9 devices (Okay.)
- **Its own world: one giant chat window.** You stand small in front of it. Your long update and the manager's one-word "Okay." stay in it all video; the reply bubble changes with the story (dashed = the gaps in chat, frosted = read as cold, golden = it just means okay). Staging so far: desks, a panning walk, photo cards, a machine, islands and a bridge, a lunch table, a chat window.
- **Rereading:** a highlight sweeps your message while a "read ×N" pill counts to 10.
- **A row of three cards under the chat** is reused for every "options" beat: three meanings (the angry one wins), "no face / no voice", then three other reasons ("busy day" wins).
- **Savanna layer (`Wild`):** opens out of a "survival.exe" window. An ancestor ignores a butterfly but jumps at a rustling bush (eyes appear on "threat"); a storm cloud outgrows the sun on "bad is stronger than good"; Baumeister's name card. Closes into the manager's chat avatar.
- **Watching the manager:** radar rings around their avatar; job, appraisal and reputation hang on a line that sways on "on the line".
- **Kruger & Epley:** a card with 78% vs 56% bars, a 50% "coin toss" line and a flipping coin.
- **Pan right into the manager's day:** stacked call blocks, a "40" ping badge, notifications, walking to a MEETING door, the one-word reply flying off to you, and a dashed thought "Got it, thanks!" they had no time to type.

### Part 10 devices (The Promotion Ache)
- **Its own world: one metro carriage on the ride home.** You sit under the left window; a passenger dozes on the right. The windows show a scrolling night city (two parallax layers, lamp posts); the train sways gently. Staging so far: desks, a walk, photo cards, a machine, islands, a lunch table, a chat window, a train.
- **The story plays outside the windows:** each beat crossfades a scene behind both windows (`Room`): the meeting with the promoted coworker in a yellow `Sash` and clapping colleagues, colleagues with level bars ("against the people around us"), a stranger at "OTHER CO.", a celebrity's car, you and the coworker side by side, the training room where the coworker rises.
- **The ache:** a heart on your chest with a grey crack that pulses (`AcheHeart`). A sting meter beside you stays empty for the stranger and the celebrity and fills for "close to you" and "a win you care about".
- **Route map above the windows:** "you are here" pin, the coworker as a star one stop ahead; it returns at the end when the line from you onward lights up at dawn ("the road is real").
- **Forward:** the train speeds up (speed lines, faster city) on "pushes you forward". Station signs pass for "promotion / new role / being seen". You hold the heart to your ear on "listen to it".
- **Series ending:** `EndCard` now takes `tail` words instead of "Notice the why." when the voice says something else after "Follow Whyvine".

### Part 11 devices (Just the Bridge)
- **Its own world: one shared desk at night in front of a big office window.** The wall clock between the panes jumps from 10 a.m. to 9 p.m.; the city lights come on, a lamp pool stays and the rest of the office darkens. Staging so far: desks, a walk, photo cards, a machine, islands, a lunch table, a chat window, a train, a night window.
- **Deadline props:** a "DUE 11:59 PM" sticky (ticked on "SENT ✓"), coffee mugs whose steam stops and frost on "gone cold", a chai slid across on "one person beside you", a high five.
- **Canyon layer (1974):** opens out of the wall clock as its hands spin back. A low steady bridge (3 m) and a high swaying one (70 m); a man on each, the scary one shakes and sweats; the woman hands out her number; a tally card (4 of 8 called vs 1 of 8); a racing-heart badge labelled FEAR flips to ATTRACTION as a brain reads it. Closes into the badge, which sits where the clock is.
- **Ending:** adrenaline draws a coral pulse line across the window; it calms and turns pink on "love", then becomes a rope bridge on "just the bridge".

### Part 11 devices (Say No Softly)
- **Its own world: one central object, your plate.** A pedestal labelled YOUR PLATE with a stack of task tiles (`TILES`: label, colour, lands at, taken off at). You stand beside it; the manager (blue shirt, grey hair, tie: `Boss`) walks over carrying each new ask as a tile. Staging so far: desks, a walk, photo cards, a machine, islands, a lunch table, a chat window, a train, a night window, a plate.
- **Every yes drops a tile** (the hook's "Yes!" on a phone call, "Sure!" after a brain bubble flashes a NO sign). The gold MAIN WORK tile at the bottom is squeezed as the load grows, then slips out and greys on "best work starts slipping".
- **Campfire layer:** opens out of the plate into a dusk campfire; on "rejected" the teal figure walks into the dark, the group looks away, eyes appear in the bushes, "brr". Closes back into the fire.
- **Fears and facts:** three thought bubbles (let down, think less of you, a team row with your slot dashed); a storm cloud FEAR next to a tiny REALITY cloud; Givi & Kirk's Expected vs Reality bars; a crossed-out "NO LIST"; the manager's own overloaded plate.
- **The soft no:** a hard NO sign softens to pink; your bubble shows your tiles and a "?"; the manager decides, moving two tiles to a NEXT WEEK card, and the main work slides back and shines.
- **Whisper wrote "Gibby"** for Givi (Julian Givi). The study was about declining invitations; the voice applies it to tasks.

### Part 12 devices (The Sunday Scaries)
- **Its own world: one long wall, home and office side by side.** You sit on a sofa at home (window with a sunset that darkens as the dread grows, a SUN wall calendar, a plant, a door). The camera pans right as you walk into the office for Monday morning and Friday, and back home for the Sunday ending. Staging so far: desks, a walk, photo cards, a machine, islands, a lunch table, a chat window, a train, a night window, a plate, home ↔ office.
- **The mind goes to the desk:** a thought cloud fills with a laptop, a task list, a 10:00 meeting and an unread email, then turns into a grey MON raincloud.
- **8 in 10:** a block of ten lit windows; eight of them get a little raincloud.
- **Lab layer (Berns 2006):** opens out of an hourglass. A participant wired to a shock box with NOW (bigger) and LATER (smaller) buttons; a waiting timer; they reach for NOW, a zap, relief; pain rings round the timer for "the waiting itself". Closes back into the hourglass.
- **Impact bias:** Expected vs Real bars; then a heavy MONDAY weight lands on your head, and the wall calendar flips to MON a day early.
- **Monday is fine:** coffee, the laptop opens to a green check, a smiling sun. **Friday:** a sticky note with three tasks goes onto the laptop; a spinning "rehearsing" loop in a thought cloud stops and gets a tick.
- **Sunday ending:** a walk, a call and a meal float above you with a warm glow; a small dread cloud gets crossed out; a MON cloud drifts up to the open door and the door closes on it. The calendar gets a heart.
- **Whisper wrote "Burns"** for Gregory Berns.

### Part 13 devices (If Only They Knew)
- **Its own world: a theatre stage.** Red curtains and valance, a spotlight lamp, a wooden stage, an audience row below that claps on praise. Staging so far: desks, a walk, photo cards, a machine, islands, a lunch table, a chat window, a train, a night window, a plate, home ↔ office, a stage.
- **The disguise (central object):** glasses, a big nose and a moustache (`Disguise`) pop onto your face on "if only they knew", wobble when the magnifying glass comes for you, hang loose on "you're a fraud", and fall to the floor on "you didn't sneak into that room". A chair marked YOU rises behind you on "you earned your seat".
- **Pull-down screen** (shows only when used): your rising chart, the 62 studies with ages/genders/every job, a coworker's "DONE ✓" finished result, then three confident faces.
- **Backstage:** the space behind you opens on crumpled papers, cups, a doubt cloud, a moon (late nights) and question marks.
- **1978 layer:** opens out of the spotlight lamp. Three achievers (graduation cap, trophy, DIRECTOR plate) each get the disguise on "frauds"; it closes into an "imposter phenomenon" seal where the lamp hangs.
- **The fix:** a WINS folder that a star, a puzzle piece and a pen fly into; the loud inner voice (a zigzag) quietens when you open it; a crossed-out four-leaf clover ("lucky") turns into a ticked checklist ("I prepared for this").
- **Whisper wrote "Tufik"** for Basima Tewfik.

### Part 14 devices (Leaving On Time)
- **Its own world: one office at six o'clock, from your desk.** Two coworkers type in the back row (smaller, at their own desks; `Mate`), the manager watches from a glass office on the left (`ManagerWindow`), the green EXIT door is on the right, the wall clock hangs between. Staging so far: desks, a walk, photo cards, a machine, islands, a lunch table, a chat window, a train, a night window, a plate, home ↔ office, a stage, the 6 p.m. office.
- **The wait:** the laptop shows ✓, the clock jumps +10 then +20 minutes, a pretend email; the coworkers glance at you on "first to leave", and later glance at the clock too ("not alone").
- **Face time (Elsbach):** the manager peeks out; a dashed look lands on a coworker, who gets sun/moon (early/late) icons and a COMMITTED tag while their work card shows "?"; a SEEN = WORKING sign appears on the wall.
- **Reid 2015 layer:** opens out of the clock. A tired "80 h / week" consultant with a pile of moons, a happy "normal hours" one with a finger to the lips, the manager between with a "?", identical four-star reviews; closes into a SAME stamp where the clock hangs.
- **Pencavel:** an output-vs-hours line that flattens after a dashed 50-hour line, with 55 h and 70 h points almost level; a battery drains for "how tired you are".
- **The fix and the ending:** you type an end-of-day update (Done ✓ / Next →) that flies into the manager's window ("Thanks!"); a ticked planner with a star; you close the laptop, pick up your bag and walk out of the EXIT door; a tick appears for "It's finishing".
- **Whisper wrote "Aaron Reed"** for Erin Reid.

### Part 15 devices (The Spotlight Effect)
- **Its own world: the water-cooler corner with a lamp on a ceiling rail.** A dark indigo layer with a masked beam makes the spotlight literal; the lamp follows you. Characters have arms (`Figure`, `hands`).
- **Hook:** normal walk → wobble, oversized floating hands, HA HA HA, "You too!" then "Enjoy your lunch!", hands over the face. The eye you imagine shrinks to a noodle thought.
- **Study layer:** a duck T-shirt and eight readers; four eyes for the guess, two for the real number. **Others:** each gets a lamp and their own worry, the crush last.
- **Night layer:** you in bed with a ×47 replay above the crush eating, the moment gone in 5 minutes. **Ending:** you turn a wall dimmer down, the beam fades, and you walk off normally together.

### Part 16 devices (Rosy Retrospection)
- **Its own world: one snow globe holding the old office.** You skip out of the OLD JOB door with a box; the globe rises out of it. Deadline pages fall like snow, the manager scolds, Mon-Fri tiles frown, a team photo pops out of your phone.
- **Bike trip layer (1997):** two pedalling riders, rain, a weeks-later calendar, rosy colours and remembered vs felt bars (illustrative).
- **Rosy:** pink glasses; a brain wipes the glass; the late night fades, the team laughs, eats and stands by you; the desk vanishes but the people stay; a dashed line joins past-you to your heart; rain and sun share the globe and the plaque becomes "it mattered".
- **Whisper wrote** "Terrence" / "Lee" for Terence Mitchell and Leigh Thompson.

### Part 17 devices (Confidence)
- **Its own world: one boat, cut away.** The captain (confident coworker) has the deck and a megaphone; you crank the engine inside the hull; the manager stands on a pier that slides in only for their beats (the boat makes room). The boat tilts on "unfair".
- **Hidden work:** planks close over the engine room; the manager's dashed look stops at the hull but reaches the deck. A brain takes the "confidence" shortcut to "skill?".
- **Study layer:** three students at a table; the middle one has an inflated dashed silhouette, gets stars and influence tokens, and all three papers are B = B = B.
- **Ending:** you climb on deck, a confidence dial rises, "Quick update!" / "I did this", the hull opens and shines, and the medal flies to you.
- **Overhead props on deck go at y 690-730**, above the heads (hat top is about y 776).

## Lessons log (read before every video; add to it after every piece of feedback)

| Part | What went wrong | What to do now |
|---|---|---|
| 11 | Reported clean, but a caption wrapped and a card and a tile overlapped the stack | Check the end of every sentence, not scattered frames |
| 14 | Known overlaps (tag on a face, bubble on a clock) were left in and reported as fixed; the final and the cover were never viewed | Fix everything seen; view the final render and the cover |
| 15 A | Dark room block under a ceiling line and split panels: "weird... the separation you made" | One continuous pastel background, thin floor line only |
| 16 | Captions faded too early in the draft; you stood still for 7 s | Time fades from the next word; give the hero an action every 4 s |
| 17 | Old captions still fading under the new ones; plain boat; propeller off its shaft; bubbles over faces in the draft | Leave a 0.28 s gap between captions; detail the main object and connect its parts; put overhead props above the heads |

````

## `SFX_CREDITS.md`

````markdown
# Sound effects

All sounds are **CC0 (public domain)**, found through Openverse (https://openverse.org) and hosted on Freesound. No credit is required; this list is kept so every file can be traced.

The files live in `01_raw/sfx/` (not in git). Each was trimmed of leading silence and peak-levelled to -3 dB with ffmpeg.

| File | Original title | Creator | Source |
|---|---|---|---|
| `pop.mp3` | Pop 2 | greenvwbeetle | https://freesound.org/people/greenvwbeetle/sounds/244654 |
| `whoosh.mp3` | Swipe Whoosh | qubodup | https://freesound.org/people/qubodup/sounds/60007 |
| `ding.mp3` | Ding 1 | greenvwbeetle | https://freesound.org/people/greenvwbeetle/sounds/241288 |
| `coin.mp3` | Coin Flip - 2 | SpaceJoe | https://freesound.org/people/SpaceJoe/sounds/485725 |
| `lever.mp3` | Switch Flip #2 | IanStarGem | https://freesound.org/people/IanStarGem/sounds/278204 |
| `ping.mp3` | Supershort Ping, Or Short Notification | MATRIXXX_ | https://freesound.org/people/MATRIXXX_/sounds/495650 |
| `chime.mp3` | Fantasy_ui_Button_4 | ZenithInfinitiveStudios | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376744 |
| `thud.mp3` | soft-hit | Krokulator | https://freesound.org/people/Krokulator/sounds/653910 |
| `tick.mp3` | Soft UI Button Click | Jummit | https://freesound.org/people/Jummit/sounds/528561 |
| `boom.mp3` | Rocket Blast | magnuswaker | https://freesound.org/people/magnuswaker/sounds/540091 |
| `glitch.mp3` | static_glitch.aif | mattwasser | https://freesound.org/people/mattwasser/sounds/58931 |
| `stamp.mp3` | Stamp | kermite607 | https://freesound.org/people/kermite607/sounds/362624 |
| `beep.mp3` | Alarm clock beep | Kesu | https://freesound.org/people/Kesu/sounds/182351 |
| `honk.mp3` | Honk! (Vintage Bicycle Horn) | Breviceps | https://freesound.org/people/Breviceps/sounds/468441 |

## Music

Also CC0, from the same source. The file lives in `01_raw/music/` (not in git). It was cut to 125 s and levelled to -18 LUFS.

| File | Original title | Creator | Source |
|---|---|---|---|
| `curious-ambience.mp3` | Curious Ambience | Reg1n0ld | https://freesound.org/people/Reg1n0ld/sounds/503244 |

## Getting more

Search (CC0 only): `curl -A "whyvine-video-tool/1.0" "https://api.openverse.org/v1/audio/?q=<words>&license=cc0&page_size=20"`. Don't add the `category` filter; it returns nothing. Avoid any licence with NC.

`music/circuit-synthwave.mp3`: Circuit Synthwave Alt, Doctor_Dreamchip, CC0, https://freesound.org/people/Doctor_Dreamchip/sounds/460358

````

## `package.json`

````json
{
  "name": "video-editing",
  "private": true,
  "type": "module",
  "scripts": {
    "render:sd01": "remotion render LikesReel 04_exports/likes-system-design-01.mp4 --gl=angle-egl --concurrency=5 --crf=21",
    "render:sd01b": "remotion render LikesReelB 04_exports/likes-system-design-01-blueprint.mp4 --gl=angle-egl --concurrency=5 --crf=22",
    "thumbnail:sd01b": "remotion still LikesBlueprintThumbnail 04_exports/likes-blueprint-thumbnail.png --gl=angle-egl",
    "render:sd01c": "remotion render LikesReelC 04_exports/likes-system-design-01-toy.mp4 --gl=angle-egl --concurrency=1 --crf=20",
    "thumbnail:sd01c": "remotion still LikesToyThumbnail 04_exports/likes-toy-thumbnail.png --gl=angle-egl",
    "thumbnail:sd01": "remotion still LikesThumbnail 04_exports/likes-thumbnail.png --gl=angle-egl",
    "studio": "remotion studio",
    "render:part14": "remotion render FacetimeReel 04_exports/leave-on-time-office-psychology-part14.mp4",
    "thumbnail:part14": "remotion still FacetimeThumbnail 04_exports/leave-on-time-thumbnail.png",
    "render:part17": "remotion render BoatReel 04_exports/confidence-office-psychology-part17.mp4",
    "thumbnail:part17": "remotion still BoatThumbnail 04_exports/confidence-thumbnail.png",
    "render:part16": "remotion render RosyReel 04_exports/rosy-office-psychology-part16.mp4",
    "thumbnail:part16": "remotion still RosyThumbnail 04_exports/rosy-thumbnail.png",
    "render:part15": "remotion render SpotlightReel 04_exports/spotlight-office-psychology-part15.mp4",
    "render:part15b": "remotion render SpotlightReelB 04_exports/spotlight-office-psychology-part15-b.mp4",
    "thumbnail:part15": "remotion still SpotlightThumbnail 04_exports/spotlight-thumbnail.png"
  },
  "dependencies": {
    "@react-three/fiber": "^9.8.2",
    "@remotion/cli": "^4.0.541",
    "@remotion/google-fonts": "^4.0.541",
    "@remotion/three": "^4.0.541",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "remotion": "^4.0.541",
    "three": "^0.181.2"
  },
  "devDependencies": {
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@types/three": "^0.187.0",
    "typescript": "^7.0.2"
  }
}

````

## `tsconfig.json`

````json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src", "remotion.config.ts"]
}

````

## `remotion.config.ts`

````tsx
import {Config} from '@remotion/cli/config';

Config.setPublicDir('01_raw');
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

````

## `requirements.txt`

````text
faster-whisper==1.2.1
# faster-whisper 1.2.1 passes metadata_errors, which newer PyAV rejects.
av==16.1.0

````

## `.gitignore`

````text
# Installed tools (recreate with `npm install` and `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`)
node_modules/
.venv/
.models/

# Media and generated files stay local. Only the empty folder structure is committed,
# kept alive by a .gitkeep file in each folder.
01_raw/**
!01_raw/**/
!01_raw/**/.gitkeep

02_reference/**
!02_reference/**/
!02_reference/**/.gitkeep

03_transcripts/**
!03_transcripts/**/
!03_transcripts/**/.gitkeep

04_exports/**
!04_exports/**/
!04_exports/**/.gitkeep

# Any stray media elsewhere
*.mp4
*.mov
*.mp3
*.wav
*.m4a

# Remotion build output and OS / editor clutter
out/
build/
.remotion/
.DS_Store
Thumbs.db
*.log
.env

````

## `scripts/transcribe.py`

````python
#!/usr/bin/env python3
"""Voice file -> 03_transcripts/<name>.json with word-level timestamps.

Usage: .venv/bin/python scripts/transcribe.py 01_raw/voice/take1.mp3 [--language en]
"""
import argparse
import json
from pathlib import Path

from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
MODEL = "large-v3-turbo"


def run(audio, language, device, compute_type):
    model = WhisperModel(MODEL, device=device, compute_type=compute_type,
                         download_root=str(ROOT / ".models"))
    segments, info = model.transcribe(audio, language=language, word_timestamps=True, vad_filter=True,
                                      condition_on_previous_text=False)
    # Segments are lazy: GPU failures only surface while iterating.
    words = [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
             for s in segments for w in s.words]
    return {"language": info.language, "duration": round(info.duration, 3),
            "text": " ".join(w["word"] for w in words), "words": words}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("audio", type=Path)
    parser.add_argument("--language")
    args = parser.parse_args()
    if not args.audio.is_file():
        raise SystemExit(f"Audio file not found: {args.audio}")

    try:
        result = run(str(args.audio), args.language, "cuda", "int8_float16")
    except (RuntimeError, ValueError) as error:
        print(f"GPU unavailable ({error}); using CPU")
        result = run(str(args.audio), args.language, "cpu", "int8")

    out = ROOT / "03_transcripts" / f"{args.audio.stem}.json"
    out.write_text(json.dumps(result, indent=2, ensure_ascii=False))
    print(f"{len(result['words'])} words, {result['duration']}s -> {out}")


if __name__ == "__main__":
    main()

````

## `src/index.ts`

````tsx
import {registerRoot} from 'remotion';
import {Root} from './Root';

registerRoot(Root);

````

## `src/Root.tsx`

````tsx
import {Composition, Still} from 'remotion';
import {P14_SECONDS, P14Thumbnail} from './facetime';
import {P15_SECONDS, P15Thumbnail} from './spotlight';
import {SpotlightReel} from './spotlight-reel';
import {P16_SECONDS, P16Thumbnail} from './rosy';
import {RosyReel} from './rosy-reel';
import {P17_SECONDS, P17Thumbnail} from './boat';
import {BoatReel} from './boat-reel';
import {LIKES_SECONDS, LikesBlueprintThumbnail, LikesReel, LikesThumbnail, LikesToyThumbnail} from './likes-reel';
import {FacetimeReel} from './facetime-reel';

export const Root = () => (
  <>
    <Composition id="LikesReel" component={LikesReel} width={1080} height={1920} fps={30} durationInFrames={LIKES_SECONDS * 30} />
    <Composition id="LikesReelB" component={LikesReel} defaultProps={{look: 'bp' as const}} width={1080} height={1920} fps={30} durationInFrames={LIKES_SECONDS * 30} />
    <Composition id="LikesReelC" component={LikesReel} defaultProps={{look: 'toy' as const}} width={1080} height={1920} fps={30} durationInFrames={LIKES_SECONDS * 30} />
    <Still id="LikesToyThumbnail" component={LikesToyThumbnail} width={1080} height={1920} />
    <Still id="LikesBlueprintThumbnail" component={LikesBlueprintThumbnail} width={1080} height={1920} />
    <Still id="LikesThumbnail" component={LikesThumbnail} width={1080} height={1920} />
    <Composition id="FacetimeReel" component={FacetimeReel} width={1080} height={1920} fps={30} durationInFrames={P14_SECONDS * 30} />
    <Still id="FacetimeThumbnail" component={P14Thumbnail} width={1080} height={1920} />
    <Composition id="SpotlightReel" component={SpotlightReel} width={1080} height={1920} fps={30} durationInFrames={P15_SECONDS * 30} />
    <Composition id="SpotlightReelB" component={SpotlightReel} defaultProps={{b: true}} width={1080} height={1920} fps={30} durationInFrames={P15_SECONDS * 30} />
    <Still id="SpotlightThumbnail" component={P15Thumbnail} width={1080} height={1920} />
    <Composition id="RosyReel" component={RosyReel} width={1080} height={1920} fps={30} durationInFrames={P16_SECONDS * 30} />
    <Still id="RosyThumbnail" component={P16Thumbnail} width={1080} height={1920} />
    <Composition id="BoatReel" component={BoatReel} width={1080} height={1920} fps={30} durationInFrames={P17_SECONDS * 30} />
    <Still id="BoatThumbnail" component={P17Thumbnail} width={1080} height={1920} />
  </>
);

````

## `src/kit.tsx`

````tsx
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
export const Figure = ({who = 'you', swing = 0, hands = [[-92, -24], [92, -24]], big = 1, children, ...p}: {who?: 'you' | 'crush' | 'other' | 'boss'; swing?: number; hands?: [Hand, Hand]; big?: number; children?: ReactNode} & ComponentProps<typeof Person>) => {
  const c = p.gray ? '#9A9AA8' : p.shirt ?? (who === 'crush' ? CORAL : who === 'boss' ? BLUE : TEAL);
  return (
    <g>
      <Legs swing={swing} />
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


````

## `src/thumbnail.tsx`

````tsx
import type {ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CORAL, CREAM, INK, sora} from './kit';

// Reusable 9:16 cover. Keep the key content inside y 285-1635: that is what the 4:5 profile grid shows.
export type ThumbProps = {
  tag: string;
  lines: [text: string, highlight?: boolean][];
  footer: string;
  bg: string;
  logo?: string; // path inside 01_raw, e.g. 'images/logo.png'
  art?: ReactNode;
};

export const Thumbnail = ({tag, lines, footer, bg, logo, art}: ThumbProps) => (
  <AbsoluteFill style={{background: bg, fontFamily: sora, color: INK}}>
    {art}
    {logo && <Img src={staticFile(logo)} style={{position: 'absolute', top: 20, left: 390, width: 300, height: 300, objectFit: 'contain'}} />}
    <div style={{position: 'absolute', top: 310, width: '100%', textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: INK, color: CREAM, fontWeight: 600, fontSize: 34, letterSpacing: '0.12em', padding: '12px 28px', borderRadius: 40}}>
        {tag}
      </span>
    </div>
    <div style={{position: 'absolute', top: 410, left: 70, width: 940, textAlign: 'center', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.08}}>
      {lines.map(([text, highlight], i) => (
        <div key={i} style={{fontSize: highlight ? 150 : 112, marginTop: highlight ? 18 : 0}}>
          <span style={highlight ? {background: CORAL, color: CREAM, padding: '0 26px', borderRadius: 24} : undefined}>{text}</span>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 1560, width: '100%', textAlign: 'center', fontWeight: 600, fontSize: 52}}>{footer}</div>
  </AbsoluteFill>
);

````

## `src/lab.tsx`

````tsx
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

````

## `src/likes-reel.tsx`

````tsx
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Music, Sfx, useT, type Cue} from './kit';
import {
  BP, BlueprintFinish, Clouds, Dim, Island, Sun, ToyFinish, setStyle, style, toyFamily,
  Balloon, Beam, Burst, C, Captions, Finish, Holo, Host, M, Many, Panel, Rig, Speed, Txt, bangers, ball, box, camAt, cap, chunks, clamp, cyl, during,
  Limb, heart, inOut, lerp, mono, octa, pop, ramp, ring, rnd, useFonts, type Paint, type Shot, type Spoken, type V3,
} from './lab';
import raw from './likes-words.json';

// System design, unhinged 01: how Instagram counts 2,567 likes. One pipeline, each station 60 units along x.
export const LIKES_SECONDS = 73;
const WORDS = raw as Spoken[];
const X = {room: 0, machine: 60, jam: 120, host: 180, log: 240, queue: 300, shard: 360, cache: 420, end: 480};

/* ---------- camera ---------- */

const at = (x: number, [a, b, c]: V3): V3 => [x + a, b, c];
const s = (t: number, x: number, p: V3, l: V3): Shot => [t, at(x, p), at(x, l)];
const SHOTS: Shot[] = [
  s(0, X.room, [0.5, 2.9, 9.8], [0.05, 1.75, -2]),
  s(1.3, X.room, [0.2, 3, 6.6], [0, 2.35, -2]),
  s(2.5, X.room, [-0.3, 3.3, 6.4], [0, 2.75, -2]),
  s(5.5, X.room, [0.4, 3.4, 6.1], [0, 2.8, -2]),
  s(8.4, X.room, [5, 8, 64], [0, 2, 0]),
  s(12.9, X.room, [-4, 12, 70], [0, 4, 0]),
  s(14.0, X.machine, [0.6, 1.2, 15.5], [0, -1.5, 0]),
  s(15.88, X.machine, [-0.4, 0.6, 13.6], [0, -1.5, 0]),
  s(16.45, X.machine, [2.6, 1.6, 19.5], [0, -1.9, 0]),
  s(17.35, X.machine, [3.6, 2, 19], [0, -1.9, 0]),
  s(17.95, X.jam, [-4, 7.4, 14.5], [0, -1.4, 0.6]),
  s(19.8, X.jam, [-2.5, 6.4, 12.6], [0, -0.9, 0.4]),
  s(20.7, X.jam, [3.2, 4.4, 14], [0, -0.7, 1]),
  s(22.6, X.jam, [4.2, 4.4, 13.4], [0, -0.7, 1]),
  s(23.3, X.jam, [0.5, 15, 13], [0, -2, 2.2]),
  s(24.5, X.jam, [-1.2, 15.6, 13], [0, -2, 2.2]),
  s(25.15, X.host, [0, 0.2, 9.4], [0, -0.55, 0]),
  s(26.6, X.host, [0.5, 0.3, 8.4], [0, -0.5, 0]),
  s(27.3, X.log, [-1.8, 3.2, 15], [0.2, -0.5, 0]),
  s(30.5, X.log, [0.8, 3.0, 13.4], [0.2, -0.5, 0]),
  s(31.1, X.log + 20, [-4.4, 1.5, 15.5], [0.5, -1, 0]),
  s(34.5, X.log + 20, [-7.2, 2.4, 15.5], [0.7, -1, 0]),
  s(35.1, X.queue, [-3, 3.4, 22.5], [0.2, -1.4, 0]),
  s(36.6, X.queue, [-0.6, 3, 22], [0.4, -1.4, 0]),
  s(37.6, X.queue, [1.8, 2.8, 21], [0.5, -1.4, 0]),
  s(39.6, X.queue, [1.2, 2.9, 20.5], [0.6, -1.4, 0]),
  s(41.5, X.queue, [3.4, 2.2, 15], [1.6, -1, 0]),
  s(42.4, X.queue, [5, 2, 16], [2, -1, 0]),
  s(43.1, X.shard, [0, 0.4, 12], [0, -1.5, 0]),
  s(44.1, X.shard, [0.5, 0.6, 12], [0, -1.5, 0]),
  s(45.4, X.shard, [3, 1.8, 20.5], [0, -1.6, 0]),
  s(48.2, X.shard, [-3, 1.4, 20.5], [0, -1.6, 0]),
  s(49.3, X.shard, [-1, 0.6, 18.5], [0, -1.5, 0]),
  s(50.0, X.cache, [-2, 3, 15], [0, -0.8, 0]),
  s(51.7, X.cache, [1.5, 2.4, 13.6], [0, -0.8, 0]),
  s(53.4, X.cache, [3, 4.4, 17], [0, -0.8, 0]),
  s(54.4, X.cache + 20, [0, 0.6, 17.5], [0, -1.3, 0]),
  s(59.0, X.cache + 20, [1.4, 1.2, 17], [0, -1.3, 0]),
  s(61.3, X.cache + 20, [-1, 0.6, 17], [0, -1.3, 0]),
  s(61.9, X.room, [-4, 12, 70], [0, 4, 0]),
  s(64.0, X.room, [2, 9, 60], [0, 2.4, 0]),
  s(65.1, X.room, [0.3, 3.3, 6.4], [0, 2.75, -2]),
  s(66.9, X.room, [-0.2, 3.3, 5.9], [0, 2.8, -2]),
  s(67.6, X.end, [0, 0.4, 12], [0, -0.4, 0]),
  s(73, X.end, [0.4, 0.6, 11.2], [0, -0.4, 0]),
];
// Which station is drawn when.
const on = (t: number, a: number, b: number) => t >= a && t < b;

/* ---------- painted screens ---------- */

const big = (txt: string, c: string, px = 0.72): Paint => (g, w, h) => {
  g.font = `${h * px}px ${style.comic}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = C.ink; g.lineWidth = h * 0.12; g.strokeText(txt, w / 2, h * 0.54); g.fillStyle = c; g.fillText(txt, w / 2, h * 0.54);
};
const heartPath = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.beginPath(); g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 1.0, y - r * 1.5, x, y - r * 0.45);
  g.bezierCurveTo(x + r * 1.0, y - r * 1.5, x + r * 1.9, y - r * 0.2, x, y + r);
  g.closePath();
};
// The crush's post: sunset selfie, heart and count.
const post = (liked: boolean, count: string): Paint => (g, w, h) => {
  g.fillStyle = '#120C28'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, w * 0.06); g.fill();
  g.strokeStyle = C.cyan; g.lineWidth = 5; g.stroke();
  g.fillStyle = C.yellow; g.beginPath(); g.arc(w * 0.12, h * 0.075, w * 0.055, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = `700 ${w * 0.065}px ${mono}`; g.textBaseline = 'middle'; g.fillText('your_crush', w * 0.21, h * 0.075);
  const T = h * 0.14, B = h * 0.82;
  const sky = g.createLinearGradient(0, T, 0, B);
  sky.addColorStop(0, '#5B2FC0'); sky.addColorStop(0.55, '#FF5C86'); sky.addColorStop(1, '#FFC04D');
  g.save(); g.beginPath(); g.rect(w * 0.04, T, w * 0.92, B - T); g.clip();
  g.fillStyle = sky; g.fillRect(0, T, w, B - T);
  g.fillStyle = '#FFE9A8'; g.beginPath(); g.arc(w * 0.74, h * 0.5, w * 0.14, 0, 7); g.fill();
  g.fillStyle = '#3A1D6E'; g.fillRect(0, h * 0.66, w, h); g.fillStyle = 'rgba(255,220,150,.5)';
  for (let i = 0; i < 5; i++) g.fillRect(w * (0.6 + i * 0.02), h * (0.68 + i * 0.025), w * (0.28 - i * 0.04), h * 0.008);
  g.fillStyle = '#1E1038'; g.beginPath(); g.ellipse(w * 0.4, h * 0.85, w * 0.27, h * 0.17, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(w * 0.4, h * 0.5, w * 0.17, h * 0.13, 0, 0, 7); g.fill(); g.fillRect(w * 0.23, h * 0.48, w * 0.12, h * 0.22);
  g.fillStyle = '#F2B48F'; g.beginPath(); g.ellipse(w * 0.42, h * 0.51, w * 0.12, h * 0.095, 0, 0, 7); g.fill(); g.fillRect(w * 0.38, h * 0.58, w * 0.09, h * 0.09);
  g.fillStyle = C.ink; g.fillRect(w * 0.31, h * 0.485, w * 0.1, h * 0.032); g.fillRect(w * 0.44, h * 0.485, w * 0.1, h * 0.032); g.fillRect(w * 0.31, h * 0.485, w * 0.22, h * 0.009);
  g.strokeStyle = C.ink; g.lineWidth = w * 0.012; g.beginPath(); g.arc(w * 0.43, h * 0.54, w * 0.045, 0.25, 2.6); g.stroke();
  g.restore();
  heartPath(g, w * 0.14, h * 0.9, w * 0.06); g.lineWidth = w * 0.018; g.strokeStyle = liked ? C.pink : '#fff'; g.fillStyle = C.pink; if (liked) g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.font = `700 ${w * 0.08}px ${mono}`; g.textAlign = 'left'; g.fillText(count, w * 0.27, h * 0.905);
};

/* ---------- 1. the bedroom and the building ---------- */

const REFRESH = [64.95, 65.75, 66.4];
const You = ({t}: {t: number}) => {
  const tap = during(t, 3.05, 3.3, 0.2) + REFRESH.reduce((v, r) => v + during(t, r, r + 0.15, 0.2), 0);
  const gasp = t > 60 ? 1 : during(t, 1.5, 2.5, 0.5);
  const blink = t % 2.9 < 0.12 ? 0.08 : 1;
  const breathe = Math.sin(t * 2) * 0.02;
  const eye = (x: number) => (
    <group position={[x, 0.06, 0.47]} scale={[1, blink, 1]}>
      <M g={ball(0.135 + 0.03 * gasp)} c="#fff" glow={0.35} ink={0.02} s={[1, 1.15, 0.5]} />
      <M g={ball(0.06)} c={C.ink} ink={0} pos={[0, -0.02 + (t > 3 && t < 5 ? 0.02 : 0), 0.07]} />
      {t > 60 && [0, 1, 2].map((i) => <M key={i} g={cyl(0.006, 0.006, 0.12, 6)} c={C.pink} glow={0.6} ink={0} pos={[Math.sign(x) * (0.07 + i * 0.012), -0.05 + i * 0.05, 0.085]} rot={[0, 0, 1.2 + i * 0.3]} />)}
    </group>
  );
  return (
    <group position={[0, 1.15, -2.3]}>
      <M g={cap(0.56, 0.62)} c={style.toy ? '#2FB5A5' : C.violet} pos={[0, 0.2 + breathe, 0]} />
      <group position={[0, 1.36 + breathe, 0.1]} rotation={[0.1 + gasp * -0.08, Math.sin(t * 0.8) * 0.08, Math.sin(t * 1.1) * 0.05]}>
        <M g={ball(0.56)} c={C.skin} s={[0.94, 1, 0.92]} />
        <M g={ball(0.13)} c={C.skin} pos={[-0.54, -0.02, 0]} ink={0.03} /><M g={ball(0.13)} c={C.skin} pos={[0.54, -0.02, 0]} ink={0.03} />
        {/* bed hair */}
        {Array.from({length: 13}, (_, i) => { const a = (i / 12) * Math.PI; return <M key={i} g={cap(0.15, 0.2)} c={style.toy ? '#6B4226' : '#2B1A4A'} ink={0.03} pos={[-Math.cos(a) * 0.5, 0.2 + Math.sin(a) * 0.38, 0.06 - (i % 2) * 0.2]} rot={[0.3, 0, Math.cos(a) * 0.9 + (rnd(i) - 0.5) * 0.9]} />; })}
        <M g={ball(0.5)} c={style.toy ? '#6B4226' : '#2B1A4A'} ink={0} pos={[0, 0.16, -0.16]} />
        {eye(-0.2)}{eye(0.2)}
        {[-1, 1].map((k) => <M key={k} g={cap(0.03, 0.17)} c={style.toy ? '#6B4226' : '#2B1A4A'} ink={0} pos={[k * 0.21, 0.31 + gasp * 0.05, 0.47]} rot={[0, 0, Math.PI / 2 - k * 0.15]} />)}
        <M g={ball(0.07)} c="#DB9470" ink={0.015} pos={[0, -0.1, 0.54]} />
        <M g={ball(0.09)} c="#6B1F35" ink={0.015} s={[1, 0.25 + gasp * 0.8, 0.4]} pos={[0, -0.28, 0.46]} />
        {t > 60 && [-1, 1].map((k) => <M key={k} g={ball(0.1)} c="#A0668A" ink={0} s={[1.2, 0.35, 0.4]} pos={[k * 0.2, -0.14, 0.44]} />)}
      </group>
      {/* arms and phone */}
      {[-1, 1].map((k) => (
        <group key={k}>
          <M g={cap(0.16, 0.46)} c={style.toy ? '#2FB5A5' : C.violet} pos={[k * 0.6, 0.18, 0.28]} rot={[0.9, 0, k * 0.35]} />
          <M g={cap(0.11, 0.4)} c={C.skin} pos={[k * 0.38, 0.1 + breathe, 0.72]} rot={[1.1, 0, -k * 0.75]} ink={0.03} />
        </group>
      ))}
      <group position={[0, 0.18 + breathe - tap * 0.04, 0.95]} rotation={[-0.75, 0, 0]}>
        <M g={box(0.5, 0.92, 0.07, 0.06)} c="#1A1430" />
        <M g={box(0.18, 0.2, 0.03, 0.05)} c={C.steel} ink={0.015} pos={[-0.11, 0.3, 0.05]} />
        <M g={ball(0.045)} c={C.ink} ink={0} pos={[-0.11, 0.3, 0.07]} />
        {[-1, 1].map((k) => [0, 1, 2].map((i) => <M key={`${k}${i}`} g={cap(0.05, 0.14)} c={C.skin} ink={0.02} pos={[k * 0.25, -0.25 + i * 0.13, 0.06]} rot={[0, 0, Math.PI / 2]} />))}
        <M g={cap(0.06, 0.14)} c={C.skin} ink={0.02} pos={[0.22, 0.2 - tap * 0.14, -0.04]} rot={[0, 0, 0.6]} />
      </group>
    </group>
  );
};

const CW = 6, CH = 6.4;
const cells = Array.from({length: 13 * 15}, (_, i) => [((i % 13) - 6), Math.floor(i / 13) - 6, i] as const).filter(([c, r]) => c || r);
const WALLS = ['#2D3C8C', '#6B2F7A', '#235C74', '#7A3B4A', '#3D3191', '#1F6A62'];
const Building = ({t}: {t: number}) => {
  const late = t > 60;
  // Each neighbour likes at their own moment; later their lights go out one by one.
  const like = (i: number) => 7.2 + rnd(i, 1) * 3.6;
  const lit = (i: number) => (late ? 1 - ramp(t, 61.95 + rnd(i, 4) * 1.6, 62.15 + rnd(i, 4) * 1.6) : 1);
  return (
    <group>
      <Many n={cells.length} g={box(CW - 0.7, CH - 0.9, 0.3, 0.1)} c="#fff" basic at={(i) => [cells[i][0] * CW, cells[i][1] * CH + 2.6, -5, 1, 0, 0, 0, `#${new C3(WALLS[Math.floor(rnd(i, 2) * 6)]).multiplyScalar(style.toy ? lit(i) * 1.05 + 0.4 : lit(i) * 0.75 + 0.05).getHexString()}`]} />
      <Many n={cells.length} g={box(3.2, 0.9, 1.6, 0.25)} c={C.dark} at={(i) => [cells[i][0] * CW, cells[i][1] * CH + 0.7, -3.4, 1]} />
      <Many n={cells.length} g={cap(0.6, 0.6)} c={C.violet} at={(i) => [cells[i][0] * CW, cells[i][1] * CH + 1.5, -3.6, 1, 0, 0, 0, WALLS[(i + 3) % 6]]} />
      <Many n={cells.length} g={ball(0.62)} c={C.skin} at={(i) => [cells[i][0] * CW, cells[i][1] * CH + 2.7 - (1 - lit(i)) * 1.2, -3.5, 1, 0, 0, 0, ['#E9A983', '#B87852', '#F2C29F', '#8A5638'][i % 4]]} />
      <Many n={cells.length} g={box(0.6, 1, 0.1, 0.1)} c={C.cyan} glow={1} at={(i) => [cells[i][0] * CW, cells[i][1] * CH + 1.7, -2.5, lit(i), -0.4]} />
      {/* slabs and walls */}
      <Many n={16} g={box(CW * 13, 0.45, 5, 0.06)} c="#241A4A" at={(i) => [0, (i - 6) * CH - 0.55, -2.6, 1]} />
      <Many n={14} g={box(0.4, CH * 15, 5, 0.06)} c="#1C143C" at={(i) => [(i - 6.5) * CW, CH + 2.6, -2.6, 1]} />
      {/* hearts */}
      {!late && <Many n={cells.length * 3} g={heart()} c={C.pink} glow={0.75} at={(k) => {
        const [c, r, i] = cells[k % cells.length];
        const at0 = like(i) + Math.floor(k / cells.length) * 0.9 + rnd(k) * 0.5;
        const life = t - at0;
        const go = ramp(t, 12.4 + rnd(k) * 0.5, 13.5 + rnd(k) * 0.4);
        const x = c * CW + Math.sin(life * 2 + k) * 0.8, y = r * CH + 3.5 + Math.max(0, life) * 2.2;
        return [lerp(x, X.machine - 2, go), lerp(y, 0, go), lerp(1 + rnd(k) * 3, 0, go), life > 0 ? pop(t, at0) * lerp(2.1, 0.5, go) : 0, 0, Math.sin(t * 2 + k) * 0.6, 0];
      }} />}
      {/* stars and moon */}
      {!style.bp && <Many n={140} g={ball(0.16)} c="#fff" basic at={(i) => [(rnd(i) - 0.5) * 200, (rnd(i, 1) - 0.3) * 160, -30 - rnd(i, 2) * 20, 0.5 + rnd(i, 3) * Math.abs(Math.sin(t * 1.5 + i))]} />}
    </group>
  );
};

const Room = ({t}: {t: number}) => {
  const late = t > 60;
  const show = late ? during(t, 64.3, 67.4) : during(t, 1.36, 5.6, 0.3);
  const spin = late ? REFRESH.reduce((v, r) => v + ramp(t, r, r + 0.6), 0) : 0;
  const pull = late ? REFRESH.reduce((v, r) => v + during(t, r, r + 0.2, 0.25), 0) : 0;
  const liked = late || t > 3.2;
  const h = late ? 0 : pop(t, 3.26, 0.4) * (1 - ramp(t, 4.6, 5.4));
  return (
    <group position={[X.room, 0, 0]}>
      <pointLight position={[0, 1.8, -0.4]} color={C.cyan} intensity={2.2} distance={5} />
      <pointLight position={[0, 4.5, -1]} color={C.pink} intensity={liked ? 2.5 * show : 0} distance={7} />
      <M g={box(5.6, 5.9, 0.3, 0.05)} c={style.toy ? '#8793DD' : '#33307E'} pos={[0, 2.6, -5]} ink={0} />
      <Panel id="wallpaper" w={5.4} h={5.6} px={100} pos={[0, 2.6, -4.82]} o={0.25} paint={(g, w, hh) => { g.fillStyle = C.cyan; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { g.beginPath(); g.arc((i + (j % 2) / 2) * w / 9, j * hh / 9 + 20, 5, 0, 7); g.fill(); } }} />
      {/* posters, window with moon */}
      <group position={[-1.75, 4.3, -4.75]}>
        <M g={box(1.5, 1.7, 0.12, 0.05)} c={C.steel} /><M g={box(1.3, 1.5, 0.08, 0.03)} c="#0E0B2C" ink={0} pos={[0, 0, 0.06]} />
        <M g={ball(0.26)} c="#FFF3C4" glow={0.8} ink={0} s={[1, 1, 0.2]} pos={[0.2, 0.3, 0.12]} />
        <M g={box(0.06, 1.5, 0.1, 0.02)} c={C.steel} ink={0} pos={[0, 0, 0.1]} /><M g={box(1.3, 0.06, 0.1, 0.02)} c={C.steel} ink={0} pos={[0, 0, 0.1]} />
      </group>
      <Panel id="poster" w={1.1} h={1.5} pos={[1.85, 4.3, -4.7]} rot={[0, 0, -0.06]} paint={(g, w, hh) => { g.fillStyle = C.yellow; g.fillRect(0, 0, w, hh); g.strokeStyle = C.ink; g.lineWidth = 14; g.strokeRect(0, 0, w, hh); g.fillStyle = C.ink; g.textAlign = 'center'; g.font = `${style.bp ? 42 : style.toy ? 46 : 58}px ${style.comic}`; g.fillText('SLEEP', w / 2, 90); g.fillText('IS FOR', w / 2, 160); g.fillText('SERVERS', w / 2, 230); }} />
      {/* bed */}
      <M g={box(3.6, 2.1, 0.35, 0.3)} c="#5B3A8E" pos={[0, 1.3, -3.6]} />
      <M g={box(3.3, 0.7, 4, 0.15)} c="#EDE7FF" pos={[0, 0.35, -1.8]} />
      <M g={box(1.6, 0.8, 0.45, 0.22)} c="#fff" pos={[0, 1.35, -3.15]} rot={[-0.25, 0, 0]} />
      <M g={box(3.5, 0.62, 2.5, 0.3)} c={C.orange} pos={[0, 0.6, -0.95]} />
      <M g={box(3.52, 0.2, 0.5, 0.1)} c={C.yellow} pos={[0, 0.85, -1.95]} />
      {[-1, 1].map((k) => [0, 1, 2].map((j) => <M key={`${k}${j}`} g={box(0.5, 0.06, 0.5, 0.03)} c={(j + (k > 0 ? 1 : 0)) % 2 ? C.yellow : C.pink} ink={0.02} pos={[k * (0.5 + (j % 2) * 0.55), 0.92, -1.35 + j * 0.55]} rot={[0, 0.785, 0]} />))}
      {/* nightstand, clock */}
      <M g={box(0.9, 1.0, 0.9, 0.08)} c="#4A2F78" pos={[2.25, 0.4, -2.4]} /><M g={ball(0.07)} c={C.yellow} pos={[2.25, 0.5, -1.92]} ink={0.02} />
      <group position={[2.0, 1.2, -2.1]} rotation={[0, -0.3, 0]}>
        <M g={box(1.05, 0.58, 0.4, 0.12)} c="#1A1430" />
        <Panel id="clock" w={0.95} h={0.48} pos={[0, 0, 0.22]} o={t % 1 < 0.75 ? 1 : 0.75} paint={(g, w, hh) => { g.font = `700 ${hh * 0.72}px ${mono}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.pink; g.fillText('2:00', w / 2, hh * 0.54); }} />
      </group>
      <M g={cyl(0.19, 0.16, 0.36)} c={C.yellow} pos={[-2.2, 1.05, -2.4]} ink={0.03} /><M g={box(0.9, 0.9, 0.9, 0.08)} c="#4A2F78" pos={[-2.2, 0.42, -2.4]} />
      {style.toy && <><pointLight position={[-2.1, 2.9, -1.6]} color="#FFC27A" intensity={16} distance={8} /><M g={cyl(0.06, 0.06, 0.7, 10)} c="#fff" pos={[-2.25, 1.2, -2.7]} /><M g={cyl(0.22, 0.45, 0.5)} c="#FFD98A" glow={2.5} pos={[-2.25, 1.75, -2.7]} /></>}
      <You t={t} />

      {/* the post as a hologram thrown by the phone */}
      {show > 0.01 && (
        <group position={[0, 4.12 - pull * 0.18, -1.2]} scale={show * 0.92} rotation={[-0.06, Math.sin(t) * 0.12, 0]}>
          {late ? (
            <>
              <Panel id="post2567" w={1.5} h={2.1} paint={post(true, '2,567')} o={0.97} />
              <group position={[0, 0.1, 0.1]} rotation={[0, 0, -spin * Math.PI * 2]}><M g={ring(0.34, 0.06, 4.6)} c={C.white} glow={0.9} ink={0.02} /></group>
            </>
          ) : (
            <Panel id={`post${liked}`} w={1.5} h={2.1} paint={post(liked, liked ? '2,567' : '2,566')} o={0.97} />
          )}
          {h > 0.01 && <M g={heart()} c={C.pink} glow={0.5} s={h * (0.8 + Math.sin(t * 9) * 0.05)} pos={[0, 0.15, 0.4]} rot={[0, Math.sin(t * 3) * 0.4, 0]} />}
          {[-1, 1].map((k) => <Beam key={k} a={[k * 0.2, -2.5, 0.2]} b={[k * 0.75, -1.05, 0]} o={0.35} r={0.02} />)}
        </group>
      )}
      {!late && <Many n={26} g={heart()} c={C.pink} glow={0.6} at={(i) => { const k = clamp((t - 3.3 - rnd(i) * 0.2) / 1.1), a = rnd(i, 2) * 6.3; return [Math.cos(a) * k * 2, 4.2 + Math.sin(a) * k * 1.7 - k * k * 0.8, -0.8 + k, k > 0 && k < 1 ? 0.22 * (1 - k) + 0.05 : 0, 0, t * 4 + i]; }} />}
      {(t > 5.4 && t < 14.2) || t > 61 ? <Building t={t} /> : null}
    </group>
  );
};

/* ---------- 2. the machine: teardown ---------- */

const LAYERS: [string, string][] = [['LIKES IN', C.pink], ['LOG', C.yellow], ['QUEUE', C.orange], ['COUNTERS', C.violet], ['CACHE', C.cyan]];
const Machine = ({t}: {t: number}) => {
  const heat = ramp(t, 14.3, 15.9) * (1 - ramp(t, 15.98, 16.4));
  const open = pop(t, 15.92, 0.7);
  const j = heat * 0.12;
  return (
    <group position={[X.machine + Math.sin(t * 71) * j, Math.cos(t * 83) * j, 0]} rotation={[0.12, -0.35 + open * 0.2 + Math.sin(t * 0.7) * 0.1, 0]}>
      {LAYERS.map(([name, c], i) => {
        const y = lerp((2 - i) * 0.72, (2 - i) * 1.55 + 0.2, open);
        return (
          <group key={name} position={[0, y, 0]} rotation={[0, open * (i % 2 ? 0.1 : -0.1), 0]} scale={1 + heat * 0.08 * Math.sin(t * 40 + i)}>
            <M g={box(4, 0.62, 3.2, 0.16)} c={heat > 0.1 && open < 0.1 ? mixHex(C.dark, C.pink, heat * 0.8) : C.dark} />
            <Holo g={box(4.25, 0.75, 3.45, 0.16)} c={c} t={t} o={0.5 + open * 0.4} />
            {/* guts on each slab, shown once open */}
            {i === 0 && [0, 1, 2].map((k) => <M key={k} g={heart()} c={C.pink} glow={0.4} s={0.6} pos={[-1.1 + k * 1.1, 0.5 * open, 0.4]} rot={[0, t * 2 + k, 0]} />)}
            {i === 1 && [0, 1, 2, 3].map((k) => <M key={k} g={box(2.6, 0.06, 1.8, 0.02)} c={C.white} ink={0.02} pos={[0.04 * k, 0.32 + k * 0.1 * open, 0]} />)}
            {i === 2 && <Many n={7} g={box(0.36, 0.36, 0.6, 0.06)} c={C.orange} ink={0.03} at={(k) => [-1.5 + ((k * 0.5 + t * 0.8) % 3.3), 0.45, 0.5, open]} />}
            {i === 3 && <Many n={8} g={cyl(0.22, 0.22, 0.4, 20)} c={C.violet} glow={0.3} ink={0.03} at={(k) => [-1.4 + (k % 4) * 0.93, 0.5, k < 4 ? -0.5 : 0.7, open]} />}
            {i === 4 && <M g={octa(0.5)} c={C.cyan} glow={0.6} s={open} pos={[0, 0.65, 0.3]} rot={[0, t * 2, 0]} />}
            <Dim a={[2.1, 0, 1.75]} b={[2.9, 0.25, 1.75]} label={`${i + 1}`} k={ramp(t, 16.1 + i * 0.07, 16.5 + i * 0.07)} off={[0.65, 0.18, 0]} size={0.5} />
            <Txt pos={[0, -0.02, 1.8]} size={0.42} c={c} o={open > 0.4 ? 1 : 0.35}>{name}</Txt>
          </group>
        );
      })}
      <M g={cyl(0.5, 0.5, 8, 24)} c={C.steel} pos={[-6, 1.44, 0]} rot={[0, 0, Math.PI / 2]} />
      <Many n={26} g={heart()} c={C.pink} glow={0.8} at={(i) => { const k = (t * 0.9 + rnd(i)) % 1; return [-11 + k * 10, 1.44 + (rnd(i, 1) - 0.5) * 4 * (1 - k), 1 + rnd(i, 2) * (1 - k) * 3, (1 - k * 0.4) * 0.7 * (1 - open), 0, t * 4 + i]; }} />
      {/* blast */}
      <Many n={40} g={box(0.22, 0.22, 0.22, 0.04)} c={C.yellow} ink={0.03} at={(i) => { const k = t - 15.92, a = rnd(i) * 6.3, b = (rnd(i, 1) - 0.3) * 2; return [Math.cos(a) * k * 7, b * k * 5 - k * k * 3, Math.sin(a) * k * 6, k > 0 && k < 1.4 ? 1 - k / 1.4 : 0, t * 6 + i, t * 5, 0, [C.yellow, C.pink, C.orange, C.cyan][i % 4]]; }} />
    </group>
  );
};
const C3 = class { // tiny colour helper so the instanced tints stay readable
  v: number[];
  constructor(h: string) { this.v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  multiplyScalar(k: number) { this.v = this.v.map((x) => x * k); return this; }
  getHexString() { return this.v.map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join(''); }
};
function mixHex(a: string, b: string, k: number) {
  const x = new C3(a).v, y = new C3(b).v;
  // ponytail: 12 steps, so the material cache stays small
  const q = Math.round(k * 12) / 12;
  return `#${x.map((v, i) => Math.round(lerp(v, y[i], q)).toString(16).padStart(2, '0')).join('')}`;
}

/* ---------- 3. one row, total traffic jam ---------- */

const CARS = 45;
const COLS = [C.pink, C.yellow, C.cyan, C.mint, C.orange, C.violet];
const car = (i: number, t: number) => {
  const lane = i % 5, n = Math.floor(i / 5);
  const ang = -1.15 + lane * 0.575; // fan in front of the database
  const stop = 2.7 + n * 1.55;
  const d = Math.max(stop, stop + 13 + n * 1.4 - (t - 16.9 - rnd(i) * 0.5) * 7.5);
  const stuck = d === stop ? 1 : 0;
  const push = stuck * ramp(t, 20.2, 20.8) * (0.16 * Math.sin(t * 19 + i * 2.3));
  return {x: Math.sin(ang) * (d + push), z: Math.cos(ang) * (d + push), y: -2.2 + stuck * Math.abs(Math.sin(t * 13 + i)) * 0.07, ry: ang + push * 0.5, c: COLS[(i * 7) % 6]};
};
const Jam = ({t}: {t: number}) => {
  const hot = ramp(t, 20.2, 22.4);
  const sh = hot * 0.05;
  const n = t < 19.1 ? 0 : 1;
  return (
  <group position={[X.jam, 0, 0]}>
      <pointLight position={[0, 2, 4]} color={C.pink} intensity={hot * 18} distance={14} />
      <M g={cyl(18, 18, 0.3, 60)} c={style.toy ? '#7ED46A' : '#1E1642'} pos={[0, -2.72, 0]} ink={0} />
      {[0, 1, 2, 3, 4].map((l) => { const a = -1.15 + l * 0.575; return (
        <group key={l} rotation={[0, a, 0]}>
          <M g={box(1.35, 0.1, 16, 0.02)} c={style.toy ? '#8B93A8' : '#3B3470'} pos={[0, -2.55, 9.5]} ink={0} />
          <Many n={14} g={box(0.07, 0.02, 0.5, 0.005)} c={C.yellow} basic at={(i) => [0, -2.48, 2.6 + i * 1.1, 1]} />
        </group>); })}
      {/* database */}
      <group position={[Math.sin(t * 61) * sh, 0, Math.cos(t * 53) * sh]}>
        {[0, 1, 2].map((i) => <group key={i} position={[0, -1.9 + i * 1.25, 0]}>
          <M g={cyl(1.65, 1.65, 1.05)} c={mixHex('#5E63B8', C.pink, hot)} />
          <M g={cyl(1.7, 1.7, 0.12)} c={C.white} pos={[0, 0.52, 0]} />
          {[-0.5, 0, 0.5].map((a) => <M key={a} g={ball(0.09)} c={i % 2 ? C.mint : C.yellow} glow={Math.sin(t * 12 + a * 9 + i) > 0 ? 1 : 0.1} ink={0.02} pos={[Math.sin(a + 0.9) * 1.66, -0.15, Math.cos(a + 0.9) * 1.66]} />)}
        </group>)}
        <group position={[0, 2.6, 0]} rotation={[-0.15, 0, 0]}>
          <Panel id={`row${n}`} w={3.6} h={1.35} paint={(g, w, h) => { g.fillStyle = '#0E0A24'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill(); g.strokeStyle = n ? C.yellow : C.cyan; g.lineWidth = 10; g.stroke(); g.textAlign = 'center'; g.font = `700 52px ${mono}`; g.fillStyle = C.cyan; g.fillText('row #1', w / 2, 82); g.font = `700 92px ${mono}`; g.fillStyle = '#fff'; g.fillText(`likes = ${n}`, w / 2, 195); }} />
          {t > 21.5 && <Panel id="locked" w={2.6} h={0.8} s={pop(t, 21.7)} pos={[0.5, 0.8, 0.2]} rot={[0, 0, 0.1]} paint={(g, w, h) => { g.fillStyle = C.pink; g.fillRect(0, 0, w, h); g.strokeStyle = C.ink; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.font = `100px ${style.comic}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('LOCKED', w / 2, 118); }} />}
        </group>
      </group>
      {/* cars carrying hearts */}
      <Many n={CARS} g={box(0.95, 0.42, 1.3, 0.16)} c="#fff" ink={0.045} at={(i) => { const k = car(i, t); return [k.x, k.y, k.z, 1, 0, k.ry, 0, k.c]; }} />
      <Many n={CARS} g={box(0.78, 0.36, 0.7, 0.14)} c={C.night} ink={0.04} at={(i) => { const k = car(i, t); return [k.x, k.y + 0.33, k.z, 1, 0, k.ry, 0]; }} />
      <Many n={CARS} g={heart()} c={C.pink} glow={0.5} ink={0.06} at={(i) => { const k = car(i, t); return [k.x, k.y + 0.92 + Math.sin(t * 5 + i) * 0.04, k.z, 0.6, 0, k.ry + Math.sin(t * 2 + i) * 0.4, 0]; }} />
      <Many n={CARS * 4} g={ball(0.17)} c={C.ink} at={(q) => { const i = Math.floor(q / 4), k = car(i, t), sx = q % 2 ? 0.45 : -0.45, sz = q % 4 < 2 ? 0.4 : -0.4; return [k.x + sx * Math.cos(k.ry) + sz * Math.sin(k.ry), -2.38, k.z - sx * Math.sin(k.ry) + sz * Math.cos(k.ry), 1]; }} />
      <Many n={CARS * 2} g={ball(0.1)} c="#FFF3B0" basic at={(q) => { const i = Math.floor(q / 2), k = car(i, t), sx = q % 2 ? 0.3 : -0.3; return [k.x + sx * Math.cos(k.ry) - 0.63 * Math.sin(k.ry), k.y + 0.02, k.z - sx * Math.sin(k.ry) - 0.63 * Math.cos(k.ry), 1]; }} />
      <Many n={30} g={ball(0.3)} c={C.steel} at={(i) => { const k = (t * 0.6 + rnd(i)) % 1; return [(rnd(i, 1) - 0.5) * 1.6, 1.6 + k * 3.4, (rnd(i, 2) - 0.5) * 1.2 - 2.2, hot * Math.sin(k * 3.14) * 1.1]; }} />
    </group>
  );
};

/* ---------- 4. saved first: the log, then the phone teardown ---------- */

const Clerk = ({t, down}: {t: number; down: number}) => (
  <group>
    <M g={box(1.9, 1.5, 1.2, 0.28)} c="#5E63B8" pos={[0, 0.3, 0]} rot={[0, 0, Math.sin(t * 2) * 0.04]} />
    <M g={box(1.6, 0.95, 0.12, 0.2)} c={C.ink} pos={[0, 0.4, 0.6]} ink={0} />
    {[-1, 1].map((k) => <M key={k} g={ball(0.17)} c={C.yellow} glow={0.9} ink={0} s={[1, t % 2.6 < 0.12 ? 0.1 : 1, 0.4]} pos={[k * 0.36, 0.46 - down * 0.08, 0.68]} />)}
    <M g={cap(0.035, 0.3)} c={C.yellow} glow={0.9} ink={0} pos={[0, 0.14, 0.68]} rot={[0, 0, Math.PI / 2]} />
    <M g={cyl(0.6, 0.8, 0.28)} c={C.violet} pos={[0, 1.16, 0]} /><M g={cyl(0.85, 0.85, 0.07)} c={C.yellow} pos={[0, 1.02, 0.1]} />
    <M g={cyl(0.3, 0.3, 0.5)} c={C.steel} pos={[0, -0.6, 0]} /><M g={box(1.5, 0.5, 1, 0.2)} c={C.violet} pos={[0, -1, 0]} />
    <Limb a={[-0.9, 0.15, 0.1]} b={[-1.35, -0.35, 0.6]} /><Limb a={[-1.35, -0.35, 0.6]} b={[-1.95, -0.75, 0.9]} /><M g={ball(0.19)} c={C.violet} pos={[-1.35, -0.35, 0.6]} /><M g={ball(0.22)} c={C.violet} pos={[-1.95, -0.75, 0.9]} />
  </group>
);
const Log = ({t}: {t: number}) => {
  const hit = (a: number) => ramp(t, a - 0.16, a) * (1 - ramp(t, a + 0.1, a + 0.4));
  const down = hit(29.7) + hit(30.26);
  const go = ramp(t, 29.2, 29.6) , back = ramp(t, 30.45, 30.8);
  const st: V3 = [lerp(lerp(2.2, lerp(-0.75, 0.8, ramp(t, 29.85, 30.12)), go), 2.3, back), lerp(0.55 + Math.sin(t * 3) * 0.05, -0.81, down), lerp(1.3, 2.01, down)];
  const fly = ramp(t, 27.2, 28.1);
  return (
    <group position={[X.log, 0.7, 0]}>
      <M g={box(7, 0.35, 3, 0.1)} c="#4A2F78" pos={[0, -1.9, 0.8]} /><M g={box(6.6, 2.4, 0.3, 0.1)} c="#38235E" pos={[0, -3.1, 1.8]} />
      <group position={[0, 0, -1.2]}><Clerk t={t} down={down} /></group>
      <M g={box(2.6, 0.9, 1.4, 0.1)} c={C.violet} pos={[0, -1.45, 0.75]} />
      {/* ledger */}
      <group position={[0, -0.95, 1.3]} rotation={[-0.95, 0, 0]}>
        <M g={box(3.5, 2.4, 0.25, 0.06)} c="#8A2F4F" pos={[0, 0, -0.12]} />
        <Panel id="ledger" w={3.3} h={2.2} pos={[0, 0, 0.04]} paint={(g, w, h) => { g.fillStyle = '#D9CBAE'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B9A98A'; g.lineWidth = 3; for (let y = 100; y < h; y += 78) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); } g.fillStyle = C.ink; g.font = `58px ${style.comic}`; g.fillText('THE LOG', 30, 72); }} />
        <Panel id="rowyou" order={7} w={3.1} h={0.4} s={1} o={ramp(t, 28.1, 28.6)} pos={[0, 0.3, 0.06]} paint={(g, w, h) => { g.font = `700 50px ${mono}`; g.fillStyle = '#3B2A6E'; g.fillText('you', 16, 54); g.fillText('your_crush', 280, 54); heartPath(g, 200, 40, 24); g.fillStyle = C.pink; g.fill(); }} />
        <Panel id="noted" order={7} w={1.5} h={0.62} s={t > 29.7 ? 1 : 0} pos={[-0.75, -0.45, 0.08]} rot={[0, 0, 0.16]} paint={stampArt('NOTED', C.pink)} />
        <Panel id="done" order={7} w={1.4} h={0.62} s={t > 30.26 ? 1 : 0} pos={[0.8, -0.55, 0.09]} rot={[0, 0, -0.12]} paint={stampArt('DONE', '#169C6B')} />
      </group>
      <Dim a={[-1.75, -2.12, 2.15]} b={[1.75, -2.12, 2.15]} label="APPEND ONLY" k={ramp(t, 28, 28.6)} off={[0, -0.27, 0]} />
      {/* stamp, held by the clerk */}
      <Limb a={[1.0, 0.25, -0.8]} b={[2.1, 0.75, 0.2]} /><Limb a={[2.1, 0.75, 0.2]} b={[st[0], st[1] + 0.62, st[2] + 0.35]} />
      <M g={ball(0.2)} c={C.violet} pos={[2.1, 0.75, 0.2]} /><M g={ball(0.2)} c={C.violet} pos={[1.0, 0.25, -0.8]} />
      <group position={st} rotation={[0.62, 0, 0]}>
        <M g={box(1.2, 0.2, 0.6, 0.06)} c={C.ink} pos={[0, -0.35, 0]} /><M g={box(1.25, 0.2, 0.65, 0.08)} c={C.orange} pos={[0, -0.18, 0]} />
        <M g={cyl(0.14, 0.2, 0.6)} c={C.orange} pos={[0, 0.15, 0]} /><M g={ball(0.25)} c={C.orange} pos={[0, 0.5, 0]} /><M g={ball(0.22)} c={C.violet} pos={[0, 0.72, 0]} />
      </group>
      <M g={heart()} c={C.pink} glow={0.5} s={lerp(1.1, 0.28, ramp(t, 27.9, 28.5)) * (1 - ramp(t, 28.4, 28.6))} pos={[lerp(-7, -0.1, fly), lerp(3, 0.9, fly) - ramp(t, 27.9, 28.5) * 1.1, 2.2]} rot={[0, t * 4, 0]} />
    </group>
  );
};
function stampArt(txt: string, c: string): Paint { return (g, w, h) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 12; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 16); g.stroke(); g.font = `${h * 0.68}px ${style.comic}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * 0.54); }; }

const PhoneTeardown = ({t}: {t: number}) => {
  const open = ramp(t, 30.9, 32.0);
  const red = pop(t, 31.6);
  const lag = t < 34.22;
  const layer = (z: number) => z * open * 1.5;
  return (
    <group position={[X.log + 20, 0.5, 0]} rotation={[0.12, 0.35 - open * 0.15, 0]}>
      {/* back, battery */}
      <group position={[0, 0, layer(-2)]}><M g={box(3, 5.8, 0.3, 0.3)} c="#1F1840" /><Holo g={box(3.1, 5.9, 0.4, 0.3)} c={C.violet} t={t} /><M g={box(1.8, 2.6, 0.2, 0.1)} c={C.mint} glow={0.1} pos={[0, -1, 0.22]} /><Txt pos={[0, -1, 0.36]} size={0.3} c={C.ink} add={false}>BATTERY</Txt></group>
      <group position={[0, 0, layer(-0.9)]}>
        <Holo g={box(2.9, 5.7, 0.12, 0.2)} c={C.yellow} t={t} />
        <Panel id="board" w={2.7} h={5.4} px={120} o={open} pos={[0, 0, 0.08]} paint={(g, w, h) => { g.fillStyle = 'rgba(20,70,60,.85)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E8C45A'; g.lineWidth = 4; for (let i = 0; i < 16; i++) { const x = 20 + rnd(i) * (w - 40), y = rnd(i, 1) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 90); g.lineTo(x + (rnd(i, 2) - 0.5) * 160, y + 160); g.stroke(); } g.fillStyle = '#0B0718'; g.fillRect(60, 120, 140, 140); g.fillRect(170, 380, 100, 160); }} />
      </group>
      {/* the count, still catching up */}
      <group position={[-0.5 * open, -0.35 * open, layer(0.4)]}>
        <Holo g={box(2.9, 5.7, 0.1, 0.2)} c={lag ? C.orange : C.mint} t={t} />
        <group position={[style.bp ? -0.35 : -0.75, -2.1, 0.12]}>
          <Panel id={`count${lag}`} order={9} w={2.5} h={0.8} o={open} paint={big(lag ? '2,566' : '2,567', lag ? C.orange : C.mint)} />
        </group>
      </group>
      {/* the screen: red straight away */}
      <group position={[0.55 * open, 0, layer(1.7) + 0.17]}>
        <Panel id={`screen${red > 0}`} w={2.75} h={5.5} px={140} o={lerp(1, 0.88, open)} paint={(g, w, h) => post(red > 0, '')(g, w, h)} />
        <Holo g={box(3, 5.8, 0.1, 0.3)} c={C.cyan} t={t} o={0.6} />
        <M g={heart()} c={C.pink} glow={0.45} s={red * (1.15 + Math.sin(t * 8) * 0.06)} pos={[0, 0.2, 0.6]} rot={[0, Math.sin(t * 2) * 0.3, 0]} />
      </group>
    </group>
  );
};

/* ---------- 5. the queue and the workers ---------- */

const Bot = ({t, x, grab, c}: {t: number; x: number; grab: number; c: string}) => (
  <group position={[x, 0, -1.7]} rotation={[0, Math.sin(t * 1.7 + x) * 0.15, 0]}>
    <M g={box(1.25, 1.1, 0.9, 0.25)} c={c} pos={[0, 1.15 + Math.sin(t * 6 + x) * 0.05, 0]} />
    <M g={ball(0.33)} c="#fff" glow={0.3} pos={[0, 1.22, 0.36]} s={[1, t % (2.7 + x * 0.1) < 0.12 ? 0.15 : 1, 1]} ink={0.03} /><M g={ball(0.14)} c={C.ink} ink={0} pos={[Math.sin(t * 2 + x) * 0.08, 1.14 - grab * 0.06, 0.66]} />
    <M g={cyl(0.04, 0.04, 0.4, 8)} c={C.steel} pos={[0.3, 1.9, 0]} ink={0.025} /><M g={ball(0.1)} c={C.yellow} glow={Math.sin(t * 8 + x) > 0 ? 1 : 0.2} pos={[0.3, 2.14, 0]} ink={0.025} />
    <M g={cyl(0.28, 0.4, 0.8)} c={C.steel} pos={[0, 0.2, 0]} /><M g={cyl(0.22, 0.22, 2.2)} c={C.steel} pos={[0, -1.4, 0]} /><M g={cyl(0.6, 0.75, 0.35)} c={C.dark} pos={[0, -2.6, 0]} /><M g={box(1.1, 0.4, 0.9, 0.18)} c={C.dark} pos={[0, -0.3, 0]} />
    {[-1, 1].map((k) => (
      <group key={k} position={[k * 0.68, 1.0, 0.1]} rotation={[lerp(-2.2, -1.0, grab), 0, k * 0.1]}>
        <M g={ball(0.17)} c={C.steel} ink={0.03} /><M g={cap(0.1, 0.8)} c={C.steel} pos={[0, -0.5, 0]} ink={0.03} />
        {[-1, 1].map((q) => <M key={q} g={cap(0.06, 0.22)} c={C.yellow} ink={0.025} pos={[q * 0.14, -1.15, 0]} rot={[0, 0, q * 0.35]} />)}
      </group>
    ))}
  </group>
);
const Queue = ({t}: {t: number}) => {
  const grab = (p: number) => (t > 36.5 ? Math.pow(Math.max(0, Math.sin(t * 5.2 + p)), 2) : 0);
  const fast = ramp(t, 41.5, 42.2);
  const shut = pop(t, 39.9);
  const solo = during(t, 38.4, 39.45, 0.3);
  const out = ramp(t, 41.5, 42.5);
  return (
    <group position={[X.queue, 0, 0]}>
      <M g={cyl(16, 16, 0.3, 50)} c={style.toy ? '#7ED46A' : '#1E1642'} pos={[0, -3.0, 0]} ink={0} />
      {/* belt */}
      <M g={box(13, 0.3, 1.5, 0.14)} c={C.dark} pos={[-4, -1.25, 0.2]} />
      <Many n={26} g={box(0.12, 0.06, 1.45, 0.02)} c={C.cyan} glow={0.5} at={(i) => [-10.4 + ((i * 0.5 + t * (1.5 + fast * 4)) % 13), -1.08, 0.2, 1]} />
      <Many n={9} g={cyl(0.28, 0.28, 1.55, 20)} c={C.steel} ink={0.035} at={(i) => [-10 + i * 1.5, -1.45, 0.2, 1, Math.PI / 2, 0, 0]} />
      <Many n={5} g={cyl(0.1, 0.1, 1.5, 12)} c={C.steel} ink={0.03} at={(i) => [-9 + i * 2.6, -2.2, 0.2, 1]} />
      <group position={[-2.6, 1.9, 0.2]}>
        <M g={cyl(1.1, 0.6, 1.1)} c={C.orange} /><M g={cyl(1.18, 1.18, 0.16)} c={C.yellow} pos={[0, 0.55, 0]} /><M g={cyl(0.5, 0.5, 0.5)} c={C.steel} pos={[0, -0.75, 0]} />
        <Txt pos={[0, -0.02, 1.02]} size={0.46} font="comic" c="#fff" stroke={C.ink}>LIKES</Txt>
      </group>
      <Txt pos={[-1.7, -1.95, 1.05]} size={0.5} c={C.cyan}>QUEUE &gt;&gt;&gt;</Txt>
      {/* hearts rain into the hopper, out onto the belt */}
      <Many n={16} g={heart()} c={C.pink} glow={0.6} at={(i) => { const k = (t * 0.9 + i / 16) % 1; return [-2.6 + Math.sin(i * 5) * 0.6, 5.5 - k * 3.2, 0.2 + Math.cos(i * 3) * 0.4, 0.5, 0, t * 3 + i]; }} />
      <Many n={5} g={heart()} c={C.pink} glow={0.6} at={(i) => { const k = (t * 1.6 + i / 5) % 1; return [-2.6, 0.7 - k * k * 1.4, 0.2, 0.5, 0, t * 5 + i]; }} />
      <Many n={9} g={heart()} c={C.pink} glow={0.5} ink={0.07} at={(i) => { const k = (i * 0.5 + t * (1.5 + fast * 3)) % 4.4; return [-2.6 + k, -0.7, 0.2, 0.62, 0, 0.4 + Math.sin(i) * 0.4]; }} />
      <Bot t={t} x={0.7} grab={grab(0)} c="#4C79E8" /><Bot t={t} x={2.6} grab={grab(1.6)} c={style.bp ? '#4C79E8' : '#E85C9A'} />
      {/* armfuls of hearts thrown into the crate */}
      <Many n={24} g={heart()} c={C.pink} glow={0.6} at={(i) => { const k = (t * 1.5 + rnd(i)) % 1; const go = t > 36.8 && t < 39.8; return [lerp(1.0 + rnd(i, 1) * 0.6, 3.2, k), -0.5 + Math.sin(k * 3.14) * 1.2 - k * 0.2, 0.5 + rnd(i, 2) * 0.5, go ? 0.42 : 0, t * 5, t * 4 + i]; }} />
      {/* crate of 100 */}
      <group position={[3.2 + out * 16, -1.1 + Math.sin(out * 3) * 0.6, 0.9]} rotation={[0, 0, -out * 0.2]} scale={1 + 0.12 * during(t, 39.9, 40.1)}>
        <M g={box(2.2, 1.5, 1.6, 0.1)} c={C.orange} /><M g={box(2.3, 0.2, 1.7, 0.06)} c={C.yellow} pos={[0, -0.6, 0]} /><M g={box(2.3, 0.2, 1.7, 0.06)} c={C.yellow} pos={[0, 0.6, 0]} />
        <Many n={30} g={heart()} c={C.pink} glow={0.4} ink={0.07} at={(i) => [(rnd(i) - 0.5) * 1.8, 0.75 + rnd(i, 1) * 0.35, (rnd(i, 2) - 0.5) * 1.2, t > 37 + i * 0.09 && shut < 0.5 ? 0.45 : 0, rnd(i, 3) * 2, rnd(i, 4) * 3]} />
        <M g={box(2.35, 0.18, 1.75, 0.06)} c={C.yellow} pos={[0, 0.82, 0]} s={Math.max(0.001, shut)} />
        <Panel id="x100" w={2} h={0.95} s={pop(t, 40.1)} pos={[0, 0, 0.86]} paint={big('100 LIKES', '#fff', style.bp ? 0.36 : style.toy ? 0.42 : 0.5)} />
        {out > 0.02 && [0, 1].map((k) => <M key={k} g={box(0.9, 0.4, 0.5, 0.12)} c={C.orange} pos={[-1.5, -0.4 + k * 0.6, 0]} glow={1} />)}
      </group>
      <Dim a={[2.1, -2.35, 1.8]} b={[4.3, -2.35, 1.8]} label="BATCH=100" k={ramp(t, 40, 40.5) * (1 - ramp(t, 41.4, 41.6))} off={[0, -0.36, 0]} size={0.4} />
      {/* not one by one */}
      <group position={[0.6, 4.0, 1.4]} scale={solo}>
        <Panel id="solo" w={2.3} h={2.3} rot={[0, 0.1, 0]} paint={(g, w, h) => { heartPath(g, w / 2, h * 0.52, w * 0.17); g.fillStyle = C.pink; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 12; g.stroke(); g.strokeStyle = C.ink; g.lineWidth = 60; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.moveTo(w * 0.22, h * 0.22); g.lineTo(w * 0.78, h * 0.78); g.stroke(); g.strokeStyle = C.yellow; g.lineWidth = 34; g.stroke(); }} />
      </group>
    </group>
  );
};

/* ---------- 6. the split counters ---------- */

const PARTS = [318, 402, 277, 341, 296, 355, 289, 289]; // adds up to 2,567
const spot = (i: number): V3 => [i % 2 ? 1.85 : -1.85, 2.9 - Math.floor(i / 2) * 1.75, 0];
const Shards = ({t}: {t: number}) => {
  const split = ramp(t, 44.1, 45.2);
  const sum = ramp(t, 48.3, 48.9);
  return (
    <group position={[X.shard, 0, 0]} rotation={[0, Math.sin(t * 0.8) * 0.08, 0]}>
      {split < 0.5 && <group scale={pop(t, 42.65) * (1 - split * 0.6)}><Holo g={box(5.2, 2.4, 1, 0.2)} t={t} c={C.cyan} /><Panel id="big2567" w={5} h={2.1} pos={[0, 0, 0.6]} paint={big('2,567', '#fff')} /></group>}
      {PARTS.map((n, i) => {
        const [x, y] = spot(i);
        const v = Math.round((n * ramp(t, 45.2 + (i % 4) * 0.1, 48.0)) / 1) ;
        const live = Math.floor(t * 3 + i * 1.3) % 3 === 0 && t < 48.2 ? 1 : 0;
        return (
          <group key={i} position={[x * split, y * split, 0]} scale={split > 0.02 ? lerp(0.5, 1, split) * (1 + live * 0.02) : 0.001} rotation={[0, (1 - split) * 3 * (i % 2 ? 1 : -1), 0]}>
            {style.bp && <Txt pos={[0.92, 0.42, 0.72]} size={0.24} c="#fff">{`C-0${i + 1}`}</Txt>}<M g={box(3.1, 1.4, 1.3, 0.14)} c="#3B3A8A" /><M g={box(3.16, 0.16, 1.36, 0.05)} c={C.violet} pos={[0, 0.62, 0]} />
            <M g={box(1.75, 0.9, 0.1, 0.08)} c={C.ink} ink={0} pos={[-0.5, -0.06, 0.64]} />
            <Panel id={`n${v}`} w={1.7} h={0.85} pos={[-0.5, -0.06, 0.72]} paint={(g, w, h) => { g.font = `700 ${h * 0.75}px ${mono}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COLS[i % 6] === C.violet ? C.white : COLS[i % 6]; g.fillText(String(v), w / 2, h * 0.54); }} />
            {[0, 1, 2].map((k) => <M key={k} g={box(0.62, 0.1, 0.05, 0.02)} c={C.steel} ink={0} pos={[0.95, 0.2 - k * 0.22, 0.67]} />)}
            <M g={ball(0.08)} c={live ? C.mint : C.pink} glow={1} ink={0.015} pos={[0.75, -0.44, 0.68]} /><M g={ball(0.08)} c={C.yellow} glow={Math.sin(t * 9 + i) > 0 ? 1 : 0.1} ink={0.015} pos={[1.1, -0.44, 0.68]} />
          </group>
        );
      })}
      {/* hearts landing on their own server */}
      <Many n={48} g={heart()} c={C.pink} glow={0.6} at={(i) => { const k = (t * 1.1 + rnd(i)) % 1; const [x, y] = spot(i % 8); return [lerp(x * 2.2, x + 0.95, k), lerp(y + (rnd(i, 1) - 0.5) * 3, y, k), lerp(7, 0.9, k), t > 45.2 && t < 48.1 ? 0.34 * (1 - k * 0.5) : 0, 0, t * 4 + i]; }} />
      {PARTS.map((_, i) => { const [x, y] = spot(i); return <Beam key={i} a={[x * 0.18, y, 0.8]} b={[0, 0.25, 2]} k={sum} r={0.05} c={COLS[i % 6]} o={0.9 * sum} />; })}
      <group position={[0, 0.25, 2.3]} scale={pop(t, 48.8, 0.4)}>
        <M g={box(4.2, 1.7, 0.4, 0.25)} c={C.pink} glow={0.15} /><Panel id="sum2567" w={4} h={1.5} pos={[0, 0, 0.26]} paint={big('2,567', C.yellow, 0.8)} />
      </group>
    </group>
  );
};

/* ---------- 7. the cache ---------- */

const PH = 10;
const Cache = ({t}: {t: number}) => {
  const fire = ramp(t, 51.8, 52.5);
  const ph = (i: number): V3 => { const a = (i / PH) * Math.PI * 2 + t * 0.12; return [Math.cos(a) * 3.1, -1.1 + Math.sin(i * 2.4) * 0.25, Math.sin(a) * 3.1]; };
  return (
    <group position={[X.cache, 0, 0]}>
      <pointLight position={[0, 1.2, 2.5]} color={C.cyan} intensity={14} distance={14} />
      <M g={cyl(4.6, 5, 0.3, 60)} c="#1E1642" pos={[0, -2.7, 0]} /><M g={cyl(1.6, 2.1, 0.7, 8)} c={C.dark} pos={[0, -2.2, 0]} /><M g={cyl(1.2, 1.5, 0.35, 8)} c={C.violet} pos={[0, -1.7, 0]} />
      <M g={ring(4.3, 0.07)} c={C.cyan} glow={1} ink={0} pos={[0, -2.5, 0]} rot={[Math.PI / 2, 0, 0]} />
      {/* crystal */}
      <group position={[0, 0.9 + Math.sin(t * 2) * 0.12, 0]} rotation={[0, t * 0.9, 0]}>
        <Holo g={octa(2)} t={t} c={C.cyan} s={[0.9, 1.15, 0.9]} /><Holo g={octa(1.3)} t={t} c={C.violet} s={[0.9, 1.15, 0.9]} rot={[0, -t * 1.8, 0]} />
      </group>
      <Panel id="c2567" front w={3} h={1.2} pos={[0, 0.9 + Math.sin(t * 2) * 0.12, 2.1]} s={pop(t, 49.9) * (1 - ramp(t, 53.2, 53.5))} paint={big('2,567', '#fff')} />
      {[2.2, 2.6].map((r, i) => <M key={r} g={ring(r, 0.035)} c={i ? C.pink : C.yellow} glow={0.9} ink={0} pos={[0, 0.9, 0]} rot={[1.2 + i * 0.7, t * (i ? -1.2 : 1), 0]} />)}
      <Txt add={false} o={style.bp ? 0 : 1} pos={[0, 3.75, 0]} size={0.9} c={C.cyan} s={pop(t, 51.1) * (1 - ramp(t, 53.2, 53.5))}>CACHE</Txt>
      {/* bolts: super fast */}
      <Many n={18} g={ball(0.09)} c={C.yellow} basic at={(i) => { const a = t * (5 + rnd(i) * 3) + i; return [Math.cos(a) * 2.4, 0.9 + Math.sin(a * 0.7 + i) * 1.8, Math.sin(a) * 2.4, 1]; }} />
      {Array.from({length: PH}, (_, i) => { const p = ph(i); const lit = t > 51.9 + i * 0.07; return (
        <group key={i}>
          <Beam a={[0, 0.9, 0]} b={p} k={clamp((t - 51.8 - i * 0.07) / 0.15)} r={0.035} o={0.8 * fire} />
          <group position={p} rotation={[0, 0, Math.sin(t * 2 + i) * 0.08]} scale={pop(t, 50.2 + i * 0.06)}>
            <M g={box(0.95, 1.6, 0.14, 0.12)} c={C.ink} /><M g={box(0.82, 1.44, 0.1, 0.08)} c={lit ? C.pink : C.dark} glow={lit ? 0.4 : 0} ink={0} pos={[0, 0, 0.06]} /><M g={heart()} c="#fff" glow={0.6} ink={0} s={lit ? 0.34 + 0.08 * Math.sin(t * 8 + i) : 0.2} pos={[0, 0.3, 0.14]} />
            <Panel id={`p${lit}`} w={0.8} h={0.34} pos={[0, -0.3, 0.13]} paint={(g, w, h) => { g.font = `700 ${h * 0.68}px ${mono}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(lit ? '2,567' : '...', w / 2, h / 2); }} />
          </group>
        </group>); })}
    </group>
  );
};

// Not always exact: a split-flap board that is 67 hearts behind.
const Board = ({t}: {t: number}) => {
  const right = t > 60.2;
  const shown = t < 57.6 ? (t < 54.9 ? '2,567' : `2,5${['??', '6?', '?7', '0?'][Math.floor(t * 9) % 4]}`) : right ? '2,567' : '2,500';
  const jit = (t > 54.9 && t < 57.6 ? 0.05 : 0) + during(t, 60.1, 60.3) * 0.08;
  return (
    <group position={[X.cache + 20 + Math.sin(t * 77) * jit, 0.6 + Math.cos(t * 67) * jit, 0]} rotation={[0, Math.sin(t * 0.9) * 0.1, 0]}>
      <M g={box(5.6, 2.7, 0.7, 0.2)} c={C.dark} /><M g={box(5.75, 0.25, 0.85, 0.1)} c={C.violet} pos={[0, 1.35, 0]} /><M g={box(5.75, 0.25, 0.85, 0.1)} c={C.violet} pos={[0, -1.35, 0]} />
      <M g={box(5.1, 2.2, 0.1, 0.1)} c={C.ink} ink={0} pos={[0, 0, 0.36]} />
      {shown.split('').map((ch, i) => { const x = [-1.95, -1.1, -0.2, 0.85, 1.9][i]; return ch === ',' ? <Panel key={i} id="comma" w={0.5} h={2} pos={[x - 0.1, 0, 0.46]} paint={big(',', C.steel, 0.8)} /> : (
        <group key={i} position={[x + (i === 0 ? -0.05 : 0.05), 0, 0.44]}>
          <M g={box(0.92, 1.8, 0.08, 0.08)} c="#2E2766" ink={0.02} />
          <Panel id={`d${ch}${right}${t < 54.9}`} w={0.9} h={1.8} pos={[0, 0, 0.07]} paint={big(ch, right || t < 54.9 ? C.mint : ch === '?' ? C.orange : C.yellow, 0.82)} />
          <M g={box(0.94, 0.04, 0.02, 0.005)} c={C.ink} ink={0} pos={[0, 0, 0.1]} />
        </group>); })}
      {Array.from({length: 9}, (_, i) => <M key={i} g={ball(0.1)} c={i % 2 ? C.yellow : C.pink} glow={Math.floor(t * 4 + i) % 2 ? 1 : 0.15} ink={0.02} pos={[-2.5 + i * 0.625, 1.36, 0.45]} />)}
      <Panel id={right ? 'real' : 'ish'} w={3} h={0.75} s={t < 55 ? 0 : right ? pop(t, 60.2) : pop(t, 55.4)} pos={[1.2, 1.95, 0.4]} rot={[0, 0, -0.07]} paint={(g, w, h) => { g.fillStyle = right ? C.mint : C.orange; g.fillRect(0, 0, w, h); g.strokeStyle = C.ink; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.font = `92px ${style.comic}`; g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText(right ? 'CAUGHT UP' : 'ROUGHLY-ISH', w / 2, 112); }} />
      <Dim a={[-2.6, -3.2, 0.6]} b={[2.6, -3.2, 0.6]} label="67 STILL MISSING" k={ramp(t, 58.5, 58.9) * (1 - ramp(t, 59.9, 60.1))} off={[0, -0.36, 0]} size={0.36} />
      <Dim a={[-2.8, -1.65, 0.6]} b={[2.8, -1.65, 0.6]} label="TOLERANCE: ABOUT 1 SECOND" k={ramp(t, 56.3, 57) * (1 - ramp(t, 57.6, 57.9))} off={[0, -0.36, 0]} />
      {/* the 67 late hearts, running in */}
      <Many n={67} g={heart()} c={C.pink} glow={0.55} ink={0.07} at={(i) => {
        const go = ramp(t, 59.2 + rnd(i) * 0.5, 59.95 + rnd(i) * 0.5);
        const x = -2.5 + (i % 17) * 0.31, y = -1.75 - Math.floor(i / 17) * 0.36 + Math.abs(Math.sin(t * 6 + i)) * 0.1;
        return [lerp(x, 1.5, go), lerp(y, 0, go) + Math.sin(go * 3.14) * 0.8, lerp(0.6, 0.3, go) + Math.sin(go * 3.14) * 2, t > 57.9 && go < 1 ? 0.27 * pop(t, 58 + i * 0.008) : 0, 0, Math.sin(t * 3 + i) * 0.5];
      }} />
    </group>
  );
};

/* ---------- 8. tomorrow ---------- */

const URL_TXT = 'google.com';
const End = ({t}: {t: number}) => {
  const n = Math.floor(clamp((t - 69.8) / 0.9) * URL_TXT.length);
  const enter = ramp(t, 71.2, 71.5);
  return (
    <group position={[X.end, 0, 0]}>
      {Array.from({length: 14}, (_, i) => { const z = -2 - ((i * 2.2 - t * 5 + 3000) % 30.8); return <M key={i} g={ring(4.4, 0.05)} c={i % 3 ? C.violet : C.cyan} glow={1} ink={0} pos={[0, 0.2, z]} rot={[0, 0, i + t * 0.3]} s={[1, 1.25, 1]} />; })}
      <Many n={60} g={heart()} c={C.pink} glow={0.4} at={(i) => { const z = -28 + ((rnd(i) * 40 + t * 9) % 34); const a = rnd(i, 1) * 6.3; return [Math.cos(a) * 3.6, 0.2 + Math.sin(a) * 4.4, z, 0.3, 0, t * 2 + i]; }} />
      <group position={[0, -1.5, 1]} scale={0.82 * pop(t, 68.3, 0.4)} rotation={[0, Math.sin(t) * 0.1, 0]}>
        <M g={box(4.4, 1.0, 0.3, 0.3)} c={C.white} /><M g={ring(0.17, 0.05)} c={C.violet} ink={0} pos={[-1.75, 0.04, 0.22]} /><M g={cap(0.05, 0.16)} c={C.violet} ink={0} pos={[-1.58, -0.16, 0.22]} rot={[0, 0, 0.8]} />
        <Panel id={`url${n}${t % 0.7 < 0.4}`} w={3.4} h={0.7} pos={[0.2, 0, 0.2]} paint={(g, w, h) => { g.font = `700 84px ${mono}`; g.textBaseline = 'middle'; g.fillStyle = style.bp ? '#fff' : C.ink; g.fillText(URL_TXT.slice(0, n) + (t % 0.7 < 0.4 ? '|' : ''), 20, h * 0.54); }} />
        {enter > 0 && <Holo g={box(4.4, 1, 0.3, 0.3)} t={t} c={C.cyan} s={1 + (t - 71.2) * 0.35} o={clamp(1 - (t - 71.2) / 1.2)} />}
      </group>
    </group>
  );
};

/* ---------- host cameos ---------- */

// [from, to, x, y, scale, lid] in camera space, 10 units ahead of the lens (frame is about 4.3 x 7.7 there).
const CAMEOS: [number, number, number, number, number, number][] = [
  [4.5, 5.8, -1.3, 0.1, 0.42, 0.62],
  [13.5, 15.8, -1.35, 2.6, 0.4, 0.2],
  [16.6, 17.4, -1.3, -0.35, 0.45, 0.45],
  [24.75, 26.95, 0, 0.7, 1.0, 0.55],
  [53.6, 55.0, 0, 0.75, 1.0, 0.5],
  [61.9, 64.2, 0, 0.6, 0.8, 0.75],
  [67.2, 73, 0, 0.85, 0.78, 0.35],
];
const Cameo = ({t, talk}: {t: number; talk: number}) => (
  <>
    {CAMEOS.map(([a, b, x, y, sc, lid], i) => {
      const k = during(t, a, b, 0.25);
      if (k <= 0.001 && t < a || t > b + 0.3) return null;
      return (
        <group key={i} position={[x + (1 - clamp(k)) * (i % 2 ? -3 : 3) * (x === 0 ? 0 : 1), y - (x === 0 ? (1 - k) * 3 : 0), -10]} scale={Math.max(0.001, sc * clamp(k, 0, 1.1))} rotation={[0.05, (x ? -Math.sign(x) * -0.25 : 0) + (1 - clamp(k)) * 3, 0]}>
          <pointLight position={[1.5, 2, 4]} color="#fff" intensity={style.toy ? 0 : 5} distance={9} />
          {sc > 0.6 && a < 54 && <><Dim a={[0.5, 0.9, 1.2]} b={[0.95, 1.6, 1.2]} label="BRAIN" k={ramp(t, a + 0.3, a + 0.7)} off={[0.6, 0.5, 0]} size={0.26} /><Dim a={[0.6, -0.95, 1.2]} b={[0.95, -1.5, 1.2]} label="VOICE" k={ramp(t, a + 0.45, a + 0.85)} off={[0.55, -0.45, 0]} size={0.26} /></>}
          <Host t={t} talk={talk} lid={lid + (i === 3 ? 0.3 * during(t, 26.0, 26.5) : 0)} look={i === 1 ? [0.8, -0.6] : [Math.sin(t * 0.7) * 0.5, i === 6 ? -0.4 : 0]} mug={i === 5 ? during(t, 62.9, 63.7, 0.3) : i === 0 ? 0.7 : 0.15} card={i === 3 ? pop(t, 25.6) * (1 - ramp(t, 26.7, 27)) : 0} />
        </group>
      );
    })}
  </>
);

/* ---------- sound ---------- */

const CUES: Cue[] = [
  [0.05, 'beep', 0.12], [1.36, 'whoosh', 0.3], [3.26, 'pop', 0.4], [5.6, 'whoosh', 0.4], [13.0, 'whoosh', 0.4], [15.92, 'boom', 0.4],
  [17.45, 'whoosh', 0.35], [20.3, 'honk', 0.22], [21.7, 'thud', 0.35], [22.9, 'honk', 0.3], [25.6, 'coin', 0.25], [26.8, 'whoosh', 0.3],
  [29.68, 'stamp', 0.4], [30.24, 'stamp', 0.4], [31.6, 'ding', 0.25], [34.7, 'whoosh', 0.35], [40.0, 'thud', 0.4], [41.55, 'whoosh', 0.45],
  [44.2, 'lever', 0.35], [48.85, 'chime', 0.3], [51.9, 'ping', 0.25], [55.0, 'glitch', 0.1], [60.2, 'ding', 0.25], [61.5, 'whoosh', 0.35],
  [64.95, 'tick', 0.35], [65.75, 'tick', 0.35], [67.3, 'pop', 0.35], [71.2, 'chime', 0.25],
];
const MUSIC: [number, number][] = [[0, 0], [1, 0.1], [23.4, 0.1], [66.8, 0.1], [71.2, 0.13], [71.6, 0.26], [72.2, 0.22], [73, 0]];
const HOT: Record<string, string> = {
  '2': C.yellow, 'a.m': C.yellow, crush: C.pink, like: C.pink, instantly: C.pink, '2,567': C.yellow, 'exploding': C.orange, 'traffic': C.orange, 'jam': C.orange, 'same': C.yellow, row: C.yellow,
  cheats: C.mint, saved: C.mint, noted: C.mint, done: C.mint, red: C.pink, queue: C.cyan, workers: C.yellow, batches: C.yellow, hundred: C.yellow, faster: C.mint, split: C.cyan, counters: C.yellow,
  servers: C.cyan, added: C.mint, cache: C.cyan, "isn't": C.orange, '2,500': C.orange, nobody: C.cyan, refreshing: C.pink, follow: C.yellow, 'google.com': C.cyan, alone: C.cyan, lonely: C.pink,
};
const LIST = chunks(WORDS, 72.4);

/* ---------- the reel ---------- */

const Num = ({t}: {t: number}) => {
  const k = during(t, 7.4, 12.9, 0.2);
  const v = Math.round(2567 * inOut(clamp((t - 7.1) / 3.6)));
  return k <= 0.01 ? null : (
    <div style={{position: 'absolute', top: 250, left: 0, width: 1080, textAlign: 'center', fontFamily: style.comic, fontSize: style.bp ? 210 : 250, color: style.bp ? '#fff' : C.yellow, fontWeight: style.toy ? 700 : undefined, WebkitTextStroke: `26px ${style.bp ? BP.paper : C.ink}`, paintOrder: 'stroke fill', textShadow: style.bp ? 'none' : `12px 14px 0 ${C.pink}`, transform: `scale(${k}) rotate(-3deg)`, fontVariantNumeric: 'tabular-nums'}}>
      {v.toLocaleString('en-US')} <span style={{color: style.bp ? BP.red : C.pink, textShadow: style.bp ? 'none' : `10px 12px 0 ${C.ink}`}}>♥</span>
    </div>
  );
};

export const LikesReel = ({still, look: kind = 'comic'}: {still?: number; look?: 'comic' | 'bp' | 'toy'}) => {
  const now = useT();
  const t = still ?? now;
  const toyReel = kind === 'toy';
  const bp = kind === 'bp' || (toyReel && SHEETS.some(([a, b]) => t >= a && t < b));
  const toy = toyReel && !bp;
  setStyle(bp ? 'bp' : kind);
  const ready = useFonts();
  const [pos, look] = toyReel ? toyCam(t) : camAt(SHOTS, t);
  const word = WORDS.find((w) => t >= w[1] && t < w[2] + 0.03);
  const talk = word ? 0.45 + 0.55 * Math.abs(Math.sin(t * 13)) : 0;
  const shake = during(t, 15.92, 15.98, 0.5) * 0.35 + during(t, 22.86, 23, 0.3) * 0.12;
  const p: V3 = [pos[0] + Math.sin(t * 91) * shake + Math.sin(t * 0.9) * 0.05, pos[1] + Math.cos(t * 83) * shake + Math.cos(t * 1.1) * 0.05, pos[2]];
  // Whip between stations: how fast the camera travels, for the speed lines and the colour split.
  const [q] = toyReel ? toyCam(t - 0.04) : camAt(SHOTS, t - 0.04);
  const whip = clamp((Math.hypot(pos[0] - q[0], pos[1] - q[1], pos[2] - q[2]) - 0.6) / 3);
  const ab = Math.max(whip * 0.5, during(t, 54.95, 55.3, 0.4) * 0.8, during(t, 60.1, 60.25, 0.25) * 0.9, during(t, 15.92, 16.08, 0.3) * 0.7);
  const night = toy && (t < 13.1 || (t > 61.5 && t < 67.25)) ? 1 : 0;
  const sky = night ? '#5568B8' : '#BDE7F7';
  if (!ready) return null;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <ThreeCanvas width={1080} height={1920} flat dpr={1} shadows={toyReel} camera={{fov: toyReel ? TOY_FOV : 42, near: 0.1, far: 400}} gl={{antialias: false, powerPreference: 'high-performance'}}>
        <color attach="background" args={[toy ? sky : '#140C30']} />
        <fog attach="fog" args={[toy ? sky : '#140C30', toy ? 120 : 60, toy ? 260 : 170]} />
        {toy ? (
          <>
            <hemisphereLight args={night ? ['#D5DCFF', '#A07FA0', 2.0] : ['#FFFFFF', '#C9B8A6', 1.75]} />
            <Sun look={look} night={night} wide={Math.hypot(pos[0] - look[0], pos[2] - look[2]) > 70 ? 3.2 : 1} />
            <Scenery t={t} x={pos[0]} />
          </>
        ) : (
          <>
            <hemisphereLight args={['#A9B4FF', '#3A1D5E', 0.85]} />
            <directionalLight position={[4, 8, 9]} intensity={1.25} />
            <directionalLight position={[-8, 3, -6]} intensity={1.1} color={C.cyan} />
            <directionalLight position={[8, 1, -5]} intensity={0.9} color={C.pink} />
          </>
        )}
        <Rig pos={p} look={look} roll={Math.sin(t * 0.6) * 0.012 + whip * 0.06}><group scale={toyReel ? 0.5 : 1}><group position={[0, 0, toyReel ? -10 * (TOY_K - 1) : 0]}><Cameo t={t} talk={talk} /></group></group></Rig>
        {(on(t, 0, 14.2) || on(t, 61.3, 67.7)) && <Room t={t} />}
        {on(t, 12.6, 17.95) && <Machine t={t} />}
        {on(t, 16.9, 25) && <Jam t={t} />}
        {!bp && !toy && on(t, 24.4, 27.4) && <Panel id="rays" w={24} h={24} px={60} pos={[X.host, 1, -4]} rot={[0, 0, t * 0.15]} o={0.9} paint={(g, w) => { g.translate(w / 2, w / 2); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#2B1C66' : '#4A2AA0'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, w / 2, (i / 20) * 6.2832, ((i + 1.01) / 20) * 6.2832); g.fill(); } }} />}
        {on(t, 26.5, 31.1) && <Log t={t} />}
        {on(t, 30.4, 35) && <PhoneTeardown t={t} />}
        {on(t, 34.4, 43) && <Queue t={t} />}
        {on(t, 42.4, 50) && <Shards t={t} />}
        {on(t, 49.2, 54.4) && <Cache t={t} />}
        {on(t, 53.2, 62) && <Board t={t} />}
        {t > 66.8 && <End t={t} />}
        {/* pipeline floor and dust, always there */}
        {!toy && <Backdrop t={t} x={pos[0]} hide={pos[2] > 25 || (t < 6.5 || t > 64 || (t > 24.9 && t < 27.0))} />}
        {bp ? <BlueprintFinish t={t} draw={still !== undefined ? 1 : toyReel ? clamp((t - SHEETS.find(([, b]) => t < b)![0] + 0.08) / 0.5) : sweep(t)} /> : toy ? <ToyFinish night={night} /> : <Finish t={t} ab={ab} />}
      </ThreeCanvas>
      <Speed t={t} o={Math.max(whip * 0.8, during(t, 41.6, 42.3, 0.2) * 0.7, during(t, 15.92, 16.25, 0.2) * 0.8)} />
      <AbsoluteFill style={{background: '#fff', opacity: (bp ? 0.35 : 1) * clamp(1 - Math.abs(t - 15.94) / 0.1) * 0.85}} />
      <Num t={t} />
      <Balloon t={t} from={4.65} to={5.5} x={270} y={560} w={360} text="ZERO SHAME." tail={-30} />
      <Burst t={t} from={15.94} to={16.6} x={540} y={720} w={1060} text="KABOOM!" />
      <Balloon t={t} from={20.35} to={21.9} x={250} y={790} w={330} text="MOVE!" tail={40} />
      <Balloon t={t} from={20.9} to={22.3} x={800} y={880} w={380} text="I WAS FIRST" tail={-30} />
      <Burst t={t} from={22.95} to={24.5} x={540} y={420} w={900} text="HOOOONK" size={118} fill={C.orange} c="#fff" rot={-6} />
      <Burst t={t} from={29.72} to={30.2} x={760} y={430} w={480} text="THUNK" size={140} c="#fff" rot={10} />
      <Burst t={t} from={30.28} to={30.85} x={300} y={430} w={480} text="THUNK" size={140} c="#fff" rot={-12} fill={C.mint} />
      <Balloon t={t} from={62.9} to={64.0} x={800} y={330} w={330} text="*SIP*" tail={-40} />
      <Burst t={t} from={67.28} to={73} x={540} y={225} w={600} text="FOLLOW" size={150} rot={-5} />
      {toyReel && <Roll t={t} />}
      {still === undefined && <Captions t={t} list={LIST} hot={HOT} y={bp ? 1405 : 1360} />}
      {bp && <Sheet t={t} thumb={still !== undefined} />}
      {/* series tag */}
      <div style={{visibility: bp ? 'hidden' : 'visible', textShadow: toy ? '0 3px 8px rgba(20,25,70,.5)' : undefined, position: 'absolute', top: 120, left: 60, display: 'flex', gap: 14, alignItems: 'center', fontFamily: mono, fontWeight: 700, fontSize: 30, color: '#fff', opacity: 1 - ramp(t, 1.0, 1.3)}}>
        <span style={{background: C.yellow, color: C.ink, padding: '4px 14px', borderRadius: 8}}>01</span><span style={{opacity: 0.9}}>SYSTEM DESIGN, UNHINGED</span>
      </div>
      {still === undefined && <><Audio src={staticFile('voice/sysdesign-01.mp3')} /><Music src="music/circuit-synthwave.mp3" keys={MUSIC} /><Sfx cues={CUES} /></>}
    </AbsoluteFill>
  );
};

const tower = (i: number, x: number) => { const id = Math.floor(x / 3) - 17 + i; return {id: ((id % 97) + 97) % 97, x: id * 3 + rnd(id, 1), z: -17 - rnd(id, 2) * 7, w: 1.6 + rnd(id, 3) * 1.1, h: 4 + rnd(id, 4) * 8.5}; };
const Backdrop = ({t, x, hide}: {t: number; x: number; hide: boolean}) => hide ? null : (
  <>
    {!style.bp && <Many n={90} g={ball(0.05)} c={C.cyan} basic at={(i) => [x + (rnd(i) - 0.5) * 26, (rnd(i, 1) - 0.4) * 18, -6 - rnd(i, 2) * 10 + Math.sin(t * 0.5 + i), 0.4 + rnd(i, 3)]} />}
    {/* skyline of server towers */}
    <Many n={34} g={box(1, 1, 1, 0.02)} c="#2C2168" at={(i) => { const w = tower(i, x); return [w.x, -4.2 + w.h / 2, w.z, [w.w, w.h, 2]]; }} />
    <Many n={34 * 14} g={box(1, 1, 1, 0.02)} c="#fff" basic at={(k) => { const i = Math.floor(k / 14), j = k % 14, w = tower(i, x), on = rnd(w.id * 31 + j, Math.floor(t * 1.5 + rnd(k) * 5)) > 0.35; const y = -3.5 + j * 0.8; return [w.x + (rnd(w.id + j, 3) - 0.5) * w.w * 0.4, y, w.z + 1.02, y < w.h - 4.8 ? [w.w * 0.4, 0.09, 0.04] : 0, 0, 0, 0, on ? style.bp ? C.cyan : [C.cyan, C.pink, C.violet, C.yellow][(w.id + j) % 4] : '#1B1440']; }} />
    <gridHelper layers={1} visible={!style.bp} args={[160, 80, '#7A62FF', '#4632A8']} position={[Math.round(x / 2) * 2, -4.2, 0]} />
  </>
);

/* ---------- toy world (version C): the same stations as a tabletop model, with a blueprint sheet for teardowns ---------- */

const SHEETS: [number, number][] = [[16.45, 17.6], [30.72, 34.7], [43.95, 46.55]];
const TOY_FOV = 24;
const TOY_K = Math.tan((21 * Math.PI) / 180) / Math.tan((12 * Math.PI) / 180);
// Long lens from further away and a little higher, like photographing a model.
const toyCam = (t: number): [V3, V3] => {
  const [p, l] = camAt(SHOTS, t);
  const o = p.map((v, i) => v - l[i]), flat = Math.hypot(o[0], o[2]), d = Math.hypot(flat, o[1]);
  const up = p[0] > 30 && p[0] < 470 && !(p[0] > 440 && t > 61) ? 0.2 : 0.03;
  const a = Math.min(0.9, Math.atan2(o[1], flat) + up), D = d * TOY_K * (up > 0.1 ? 1.09 : 1);
  return [[l[0] + (o[0] / flat) * Math.cos(a) * D, l[1] + Math.sin(a) * D, l[2] + (o[2] / flat) * Math.cos(a) * D], l];
};
// The sheet that unrolls over the model, and rolls back up.
const Roll = ({t}: {t: number}) => {
  const s = SHEETS.find(([a, b]) => t > a - 0.22 && t < b + 0.32);
  if (!s) return null;
  const k = t < s[0] ? ramp(t, s[0] - 0.22, s[0]) : t >= s[1] ? 1 - ramp(t, s[1], s[1] + 0.3) : 0;
  return k <= 0 ? null : (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 * k, background: `repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 2px, transparent 2px 36px), repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 2px, transparent 2px 36px), ${BP.paper}`}} />
      {k < 1 && <div style={{position: 'absolute', left: -10, top: 1920 * k - 45, width: 1100, height: 90, borderRadius: 45, background: 'linear-gradient(180deg,#0B2B5E,#4B82D6 45%,#0B2B5E)', boxShadow: '0 30px 40px rgba(10,20,50,.45)'}} />}
    </>
  );
};
const House = ({pos, c, roof, w = 1.4, h = 1.2, ry = 0}: {pos: V3; c: string; roof: string; w?: number; h?: number; ry?: number}) => (
  <group position={pos} rotation={[0, ry, 0]}>
    <M g={box(w, h, w, 0.08)} c={c} pos={[0, h / 2, 0]} /><M g={cyl(0.02, w * 0.82, w * 0.6, 4)} c={roof} pos={[0, h + w * 0.3, 0]} rot={[0, Math.PI / 4, 0]} />
    <M g={box(w * 0.24, h * 0.45, 0.08, 0.03)} c="#7A4B34" pos={[0, h * 0.23, w / 2]} />
    {[-1, 1].map((k) => <M key={k} g={box(w * 0.2, w * 0.2, 0.06, 0.03)} c="#FFE9A8" glow={0.6} pos={[k * w * 0.3, h * 0.65, w / 2]} />)}
  </group>
);
// Islands under every station, the belt of parcels that joins them, clouds, and each station's own building.
const Scenery = ({t, x}: {t: number; x: number}) => {
  const near = (at: number) => Math.abs(x - at) < 34;
  return (
    <>
      {x > 25 && <Clouds x={x} t={t} />}
      {x > 25 && x < 470 && (
        <>
          <M g={box(120, 0.25, 1.5, 0.1)} c="#E9EDF7" pos={[Math.round(x / 10) * 10, -4.6, -7.2]} /><M g={box(120, 0.3, 0.16, 0.05)} c={C.orange} pos={[Math.round(x / 10) * 10, -4.45, -6.4]} />
          <Many n={34} g={box(0.8, 0.7, 0.8, 0.06)} c="#D9A566" at={(i) => [Math.floor(x / 3) * 3 - 48 + i * 3 + ((t * 2.2) % 3), -4.1, -7.2, 1]} />
          <Many n={34} g={heart()} c={C.pink} at={(i) => [Math.floor(x / 3) * 3 - 48 + i * 3 + ((t * 2.2) % 3), -4.05, -6.75, 0.5]} />
        </>
      )}
      {near(X.machine) && <><Island x={X.machine} y={-1.85} r={6.6} seed={1} t={t} /><House pos={[X.machine + 4, -1.85, -3]} c="#FFE0C2" roof="#FF6B6B" /><House pos={[X.machine - 4.4, -1.85, -2.6]} c="#D6E4FF" roof="#7B8CFF" ry={0.4} /></>}
      {near(X.jam) && <group position={[X.jam, -2.57, 0]}>
        {Array.from({length: 9}, (_, i) => { const a = -0.35 - i * 0.3; return <House key={i} pos={[Math.cos(a) * 6.2, 0, Math.sin(a) * 5.2]} ry={-a - Math.PI / 2 + Math.PI} w={1.3 + rnd(i) * 0.7} h={1.2 + rnd(i, 2) * 1.6} c={['#FFE0C2', '#D6E4FF', '#FFD1DF', '#E5F7D4'][i % 4]} roof={['#FF6B6B', '#7B8CFF', '#FFB84D', '#4DC3A1'][(i * 3) % 4]} />; })}
        <Many n={26} g={cyl(0.02, 0.5, 1.3, 10)} c="#39B56B" at={(i) => { const l = -1.4 + (i % 6) * 0.57, d = 5 + Math.floor(i / 6) * 2.4; return [Math.sin(l) * d, 0.65, Math.cos(l) * d, 0.8]; }} />
        <M g={cyl(0.03, 1.75, 0.9, 40)} c="#FF6B6B" pos={[0, 4.0, 0]} s={0.001} />
      </group>}
      {near(X.host) && <><Island x={X.host} y={-5.2} r={7} seed={4} t={t} clear={2.4} folk={0} /></>}
      {near(X.log) && <group position={[X.log, 0, 0]}>
        <Island y={-3.5} r={7.2} seed={6} t={t} clear={4.6} />
        {/* post office awning */}
        {[-3.2, 3.2].map((k) => <M key={k} g={cyl(0.13, 0.13, 6.4, 12)} c="#FFFFFF" pos={[k, -0.4, -2.2]} />)}
        {Array.from({length: 9}, (_, i) => <M key={i} g={box(0.82, 0.16, 2.2, 0.06)} c={i % 2 ? '#FFFFFF' : '#FF5B6E'} pos={[-3.28 + i * 0.82, 2.85, -1.6]} rot={[0.35, 0, 0]} />)}
        <M g={box(7.2, 6, 0.4, 0.1)} c="#FFE0C2" pos={[0, -0.5, -2.8]} />
        <M g={box(4.2, 1.0, 0.3, 0.2)} c="#3D6BE0" pos={[0, 3.5, -1.2]} /><Panel id="po" w={4} h={0.9} pos={[0, 3.5, -1.0]} paint={(g, w, h) => { g.font = `700 ${h * 0.6}px ${toyFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('LIKE OFFICE', w / 2, h * 0.54, w * 0.94); }} />
      </group>}
      {near(X.queue) && <group position={[X.queue, -2.85, -4.6]}>
        <M g={box(9, 3.2, 2.4, 0.1)} c="#FFE0C2" pos={[0.6, 1.6, 0]} />
        {[0, 1, 2].map((i) => <M key={i} g={cyl(0.02, 2.1, 1.5, 4)} c="#FF7A6B" pos={[-2.4 + i * 3, 3.9, 0]} rot={[0, Math.PI / 4, 0]} />)}
        {[0, 1, 2, 3].map((i) => <M key={i} g={box(1.1, 0.9, 0.1, 0.08)} c="#BFE9FF" glow={0.3} pos={[-2.6 + i * 2.1, 2.1, 1.22]} />)}
        <M g={cyl(0.4, 0.55, 3.4)} c="#E85C5C" pos={[5.4, 1.7 + 1.2, 0]} /><M g={cyl(0.46, 0.46, 0.3)} c="#FFFFFF" pos={[5.4, 4.2, 0]} />
        <Many n={7} g={ball(0.42)} c="#FFFFFF" at={(i) => { const k = (t * 0.35 + i / 7) % 1; return [5.4 + Math.sin(i * 3 + t) * 0.3 * k + k, 4.7 + k * 3, 0, (0.5 + k * 1.1) * (1 - k)]; }} />
        <M g={box(3.2, 0.06, 9, 0.02)} c="#F3E2BF" pos={[3.2, 0.03, 9.2]} />
        <Many n={60} g={ball(0.13)} c="#fff" at={(i) => { const bx = (rnd(i, 1) - 0.5) * 15; return [bx > 1.2 && bx < 5.2 ? bx - 6 : bx, 0.1, 6.2 + rnd(i, 2) * 6, 0.7 + rnd(i, 3) * 0.6, 0, 0, 0, ['#FF6B8B', '#FFD23F', '#FFFFFF', '#B58CFF'][i % 4]]; }} />
        <Many n={9} g={ball(0.45)} c="#39B56B" at={(i) => [[-5.4, -4.2, -2.7, -1.2, 0.4, 6.2, 7, -6, 5.8][i], 0.25, 7.2 + rnd(i, 4) * 4, 0.6 + rnd(i) * 0.7]} />
        <Many n={12} g={ball(0.55)} c="#39B56B" at={(i) => [-9 + i * 1.6, 0.4, 2 + (i % 2) * 0.8 - (Math.abs(i - 6) < 5 ? 3.4 : 0), 0.9]} />
      </group>}
      {near(X.shard) && <group position={[X.shard, 0, 0]}>
        <Island y={-3.35} r={7} seed={9} t={t} clear={4.4} />
        {t > 46 && <>{[-3.75, 0, 3.75].map((k) => <M key={k} g={box(0.22, 8, 0.6, 0.08)} c="#FFFFFF" pos={[k, 0.5, -0.7]} />)}{[3.7, 1.98, 0.23, -1.52, -3.2].map((y, i) => <M key={y} g={box(7.8, i ? 0.14 : 0.3, 1.9, 0.06)} c={i ? '#FFFFFF' : '#FF7A6B'} pos={[0, y + (i ? 0.02 : 0.2), -0.1]} />)}</>}
      </group>}
      {near(X.cache) && <Island x={X.cache} y={-2.95} r={7.4} seed={12} t={t} clear={5} />}
      {near(X.cache + 20) && <group position={[X.cache + 20, 0, 0]}>
        <Island y={-4.2} r={6.6} seed={15} t={t} clear={3.2} />
        {[-2, 2].map((k) => <M key={k} g={cyl(0.18, 0.22, 4, 14)} c="#FFFFFF" pos={[k, -2.4, -0.2]} />)}
      </group>}
    </>
  );
};
export const LikesToyThumbnail = () => setStyle('toy') ?? (
  <AbsoluteFill>
    <LikesReel still={25.95} look="toy" />
    <div style={{position: 'absolute', top: 1260, width: 1080, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, padding: '0 60px', boxSizing: 'border-box', fontFamily: toyFamily, fontWeight: 700, fontSize: 112, lineHeight: 1.1}}>
      {['How', 'Instagram', 'counts', 'likes'].map((w, i) => <span key={w} style={{background: i % 2 ? '#FF4F74' : '#fff', color: i % 2 ? '#fff' : '#2B2D55', borderRadius: 30, padding: '2px 30px 10px', boxShadow: '0 10px 0 rgba(30,35,80,.3)'}}>{w}</span>)}
    </div>
  </AbsoluteFill>
);

// Blueprint: every new scene is drawn on, and has its own figure name.
const FIGS: [number, string][] = [[0, 'THE SUBJECT'], [6, '2,567 SUBJECTS'], [13.3, 'THE LIKE MACHINE'], [17.6, 'ONE ROW (DO NOT BUILD)'], [24.6, 'THE ENGINEER'], [26.85, 'THE LOG'], [30.8, 'THE PHONE, EXPLODED'], [34.8, 'THE QUEUE'], [42.6, 'SPLIT COUNTERS'], [49.6, 'THE CACHE'], [53.7, 'THE COUNT, ROUGHLY'], [61.6, '2,567 SUBJECTS, ASLEEP'], [64.5, 'THE SUBJECT, STILL AWAKE'], [67.25, 'NEXT SHEET']];
const sweep = (t: number) => { const f = [...FIGS].reverse().find(([a]) => t >= a - 0.05)!; return f[0] === 0 ? clamp(0.5 + t / 1.2) : f[0] === 64.5 || f[0] === 6 ? 1 : clamp(0.15 + (t - f[0]) / 0.6); };
const Sheet = ({t, thumb}: {t: number; thumb: boolean}) => {
  const i = FIGS.filter(([a]) => t >= a).length - 1;
  const f = FIGS[Math.max(0, i)];
  const line = '3px solid rgba(234,243,255,.8)';
  const cell = {padding: '8px 18px', borderRight: line, display: 'flex', flexDirection: 'column', justifyContent: 'center'} as const;
  const small = {fontSize: 20, opacity: 0.75, fontFamily: mono} as const;
  return (
    <AbsoluteFill style={{fontFamily: style.comic, color: '#fff'}}>
      <div style={{position: 'absolute', inset: 22, border: line}} /><div style={{position: 'absolute', inset: 34, border: '1.5px solid rgba(234,243,255,.5)'}} />
      {!thumb && <div style={{position: 'absolute', left: 60, top: 60, fontSize: 40, background: BP.paper, padding: '2px 14px', border: '2px solid #fff', clipPath: `inset(0 ${(1 - ramp(t, f[0], f[0] + 0.5)) * 100}% 0 0)`}}>FIG. {i + 1}: {f[1]}</div>}
      <div style={{position: 'absolute', left: 34, right: 34, bottom: 34, height: 128, borderTop: line, display: 'flex', fontSize: 32, background: 'rgba(12,46,100,.82)'}}>
        <div style={{...cell, flex: 1.7}}><span style={small}>PROJECT</span>SYSTEM DESIGN, UNHINGED</div>
        <div style={cell}><span style={small}>SHEET</span>01</div>
        <div style={cell}><span style={small}>SCALE</span>1:2,567</div>
        <div style={{...cell, borderRight: 0}}><span style={small}>REV</span>2 A.M.</div>
      </div>
    </AbsoluteFill>
  );
};

export const LikesBlueprintThumbnail = () => setStyle('bp') ?? (
  <AbsoluteFill>
    <LikesReel still={25.95} look="bp" />
    <div style={{position: 'absolute', top: 1390, width: 1080, textAlign: 'center', fontFamily: style.comic, fontSize: 108, lineHeight: 1.15, color: '#fff', WebkitTextStroke: `18px ${BP.paper}`, paintOrder: 'stroke fill'}}>
      HOW <span style={{color: BP.red}}>INSTAGRAM</span><br />COUNTS <span style={{color: BP.yellow}}>LIKES</span>
    </div>
  </AbsoluteFill>
);

export const LikesThumbnail = () => (
  <AbsoluteFill>
    <LikesReel still={25.95} />
    <div style={{position: 'absolute', top: 1230, width: 1080, textAlign: 'center', fontFamily: bangers, fontSize: 150, lineHeight: 1.02, color: '#fff', WebkitTextStroke: `22px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `10px 12px 0 ${C.ink}`, transform: 'rotate(-3deg)'}}>
      HOW <span style={{color: C.pink}}>INSTAGRAM</span><br />COUNTS <span style={{color: C.yellow}}>LIKES</span>
    </div>
    <div style={{position: 'absolute', top: 110, left: 0, width: 1080, display: 'flex', justifyContent: 'center', gap: 16, fontFamily: mono, fontWeight: 700, fontSize: 38, color: '#fff'}}><span style={{background: C.yellow, color: C.ink, padding: '4px 16px', borderRadius: 8}}>01</span><span>SYSTEM DESIGN, UNHINGED</span></div>
  </AbsoluteFill>
);

````

## `src/likes-words.json`

````json
[["2", 0.0, 0.18], ["a.m.", 0.18, 0.6], ["Your", 0.9, 1.06], ["crush", 1.06, 1.36], ["posts", 1.36, 1.7], ["on", 1.7, 1.86], ["Instagram.", 1.86, 2.22], ["You", 2.58, 2.88], ["like", 2.88, 3.26], ["it.", 3.26, 3.66], ["Instantly.", 3.82, 4.42], ["No", 4.6, 4.9], ["shame.", 4.9, 5.24], ["But", 5.58, 6.04], ["you're", 6.04, 6.34], ["not", 6.34, 6.52], ["alone.", 6.52, 6.86], ["2,567", 7.22, 9.02], ["other", 9.02, 9.36], ["lonely", 9.36, 9.68], ["souls", 9.68, 10.04], ["just", 10.04, 10.44], ["liked", 10.44, 10.68], ["it", 10.68, 10.84], ["too.", 10.84, 11.12], ["In", 11.44, 12.04], ["the", 12.04, 12.16], ["same", 12.16, 12.52], ["second.", 12.52, 13.0], ["So", 13.36, 13.64], ["how", 13.64, 13.94], ["does", 13.94, 14.14], ["Instagram", 14.14, 14.48], ["count", 14.48, 14.94], ["all", 14.94, 15.1], ["of", 15.1, 15.22], ["that", 15.22, 15.36], ["without", 15.36, 15.54], ["exploding?", 15.54, 16.14], ["Here's", 16.42, 16.78], ["the", 16.78, 16.88], ["thing.", 16.88, 17.12], ["If", 17.26, 17.5], ["every", 17.5, 17.78], ["like", 17.78, 18.04], ["went", 18.04, 18.24], ["straight", 18.24, 18.54], ["into", 18.54, 18.78], ["one", 18.78, 19.08], ["number", 19.08, 19.34], ["in", 19.34, 19.48], ["the", 19.48, 19.56], ["database,", 19.56, 19.9], ["everyone's", 20.26, 20.84], ["fighting", 20.84, 21.12], ["to", 21.12, 21.32], ["update", 21.32, 21.58], ["the", 21.58, 21.78], ["same", 21.78, 22.04], ["row.", 22.04, 22.48], ["Total", 22.86, 23.46], ["traffic", 23.46, 23.94], ["jam.", 23.94, 24.28], ["So", 24.64, 24.94], ["Instagram", 24.94, 25.52], ["cheats.", 25.52, 26.06], ["A", 26.06, 26.48], ["little.", 26.48, 26.66], ["Your", 26.86, 27.2], ["like", 27.2, 27.44], ["gets", 27.44, 27.66], ["saved", 27.66, 27.96], ["first.", 27.96, 28.3], ["Like,", 28.68, 28.82], ["you", 28.98, 29.14], ["liked", 29.14, 29.38], ["it?", 29.38, 29.52], ["Noted.", 29.7, 30.12], ["Done.", 30.26, 30.56], ["Your", 30.92, 31.4], ["heart", 31.4, 31.6], ["turns", 31.6, 31.9], ["red", 31.9, 32.14], ["right", 32.14, 32.42], ["away,", 32.42, 32.78], ["even", 32.98, 33.18], ["before", 33.18, 33.54], ["the", 33.54, 33.72], ["count", 33.72, 33.9], ["catches", 33.9, 34.22], ["up.", 34.22, 34.56], ["Then", 34.74, 35.0], ["the", 35.0, 35.18], ["likes", 35.18, 35.38], ["get", 35.38, 35.58], ["dropped", 35.58, 35.84], ["into", 35.84, 36.04], ["a", 36.04, 36.2], ["queue,", 36.2, 36.5], ["and", 36.5, 36.86], ["workers", 36.86, 37.2], ["grab", 37.2, 37.52], ["them", 37.52, 37.66], ["in", 37.66, 37.82], ["batches.", 37.82, 38.34], ["Not", 38.46, 38.7], ["one", 38.7, 38.86], ["by", 38.86, 39.0], ["one.", 39.0, 39.32], ["Like,", 39.5, 39.78], ["a", 40.02, 40.12], ["hundred", 40.12, 40.56], ["at", 40.56, 40.82], ["a", 40.82, 40.92], ["time.", 40.92, 41.32], ["Way", 41.66, 42.14], ["faster.", 42.14, 42.6], ["And", 42.84, 43.06], ["that", 43.06, 43.2], ["big", 43.2, 43.38], ["number?", 43.38, 43.66], ["It's", 43.82, 44.16], ["split", 44.16, 44.34], ["into", 44.34, 44.54], ["lots", 44.54, 44.86], ["of", 44.86, 45.04], ["little", 45.04, 45.22], ["counters", 45.22, 45.56], ["on", 45.56, 45.78], ["different", 45.78, 46.06], ["servers.", 46.06, 46.48], ["Each", 46.7, 47.0], ["one", 47.0, 47.22], ["counts", 47.22, 47.52], ["a", 47.52, 47.64], ["piece.", 47.64, 47.96], ["Then", 48.14, 48.44], ["they", 48.44, 48.6], ["get", 48.6, 48.78], ["added", 48.78, 49.02], ["up.", 49.02, 49.3], ["The", 49.44, 49.62], ["final", 49.62, 49.88], ["count", 49.88, 50.14], ["sits", 50.14, 50.4], ["in", 50.4, 50.52], ["a", 50.52, 50.64], ["super", 50.64, 50.92], ["fast", 50.92, 51.22], ["cache,", 51.22, 51.66], ["so", 51.7, 51.86], ["everyone", 51.86, 52.3], ["sees", 52.3, 52.62], ["it", 52.62, 52.78], ["instantly.", 52.78, 53.22], ["Fun", 53.62, 53.86], ["fact,", 53.86, 54.2], ["That", 54.2, 54.62], ["number", 54.62, 54.94], ["isn't", 54.94, 55.28], ["always", 55.28, 55.56], ["exact.", 55.56, 56.08], ["For", 56.3, 56.56], ["a", 56.56, 56.68], ["second,", 56.68, 56.98], ["it", 57.22, 57.3], ["might", 57.3, 57.5], ["say", 57.5, 57.76], ["2,500", 57.76, 58.64], ["when", 58.64, 59.14], ["it's", 59.14, 59.38], ["actually", 59.38, 59.86], ["2,567.", 59.86, 61.58], ["Nobody", 61.74, 62.1], ["notices.", 62.1, 62.48], ["Nobody", 62.84, 63.06], ["cares.", 63.06, 63.44], ["Except", 63.64, 64.1], ["you.", 64.1, 64.56], ["Refreshing.", 65.06, 65.66], ["At", 65.84, 66.14], ["2", 66.14, 66.42], ["a.m.", 66.42, 66.96], ["Follow!", 67.26, 67.56], ["Tomorrow,", 67.86, 68.34], ["what", 68.5, 68.7], ["actually", 68.7, 69.16], ["happens", 69.16, 69.52], ["when", 69.52, 69.74], ["you", 69.74, 69.86], ["type", 69.86, 70.08], ["google.com.", 70.08, 71.0]]
````

## `src/facetime.tsx`

````tsx
import {Boss, BLUE, CORAL, CREAM, Desk, EndCard, GREEN, INK, Laptop, Legs, Line, Person, sora, TEAL, Them, YELLOW} from './kit';
import {Thumbnail} from './thumbnail';

// Office Psychology, Part 14: guilt about leaving on time. Elsbach 2010 (face time), Reid 2015 (passing at 80 hours),
// Pencavel (output per hour after ~50 hours).
export const VOICE = 'voice/ElevenLabs_2026-11-23T05_58_22_Henry - Deep, Professional, and Soothing_pvc_s50_sim75_v4.mp3';
export const P14_SECONDS = 127;

// The 2015 layer (61.0-79.4) has its own background, so no tint changes inside it.
export const MOODS: [number, string][] = [
  [0, '#FFE6C4'],
  [6.82, '#F7F1E5'],
  [9.96, '#FDE4D6'],
  [16.78, '#FFF0C7'],
  [25.34, '#D9F2EC'],
  [30.04, '#E2E7FF'],
  [52.56, '#FFE0EB'],
  [79.42, '#EDE6FF'],
  [92.32, '#DCE1EC'],
  [98.68, '#D9F2EC'],
  [109.0, '#FFF0C7'],
  [116.62, '#FFE6C4'],
  [122.12, '#F4EFE7'],
];

/* ---------- the world: one office at six o'clock ---------- */

export const TORSO = 1300;
export const FEET = TORSO + 146;
export const HEADY = TORSO - 218;
export const ME = 540;
export const MATES: [number, number][] = [[230, 0], [800, 1]]; // coworkers in the back row: x, which look
export const CLOCK: [number, number] = [540, 820];
export const DOOR = 995;
export const WIN: [number, number, number, number] = [20, 860, 150, 240]; // the manager's glass office

// A coworker in the back row (smaller, at their own desk). Origin = torso bottom; drawn at 0.7 scale.
export const Mate = ({k, look, blink, typing, t, nod = 0, raise = 0}: {k: number; look: number; blink: number; typing: number; t: number; nod?: number; raise?: number}) => (
  <g>
    {k === 1 ? <Them look={look} blink={blink} nod={nod} raise={raise} brow={0} /> : <Person shirt={YELLOW} hair="#6B4A2E" look={look} blink={blink} nod={nod} raise={raise} brow={0} />}
    <g transform="translate(0 -32)">
      <Laptop />
      <Desk w={300} />
    </g>
    {[-1, 1].map((s) => <circle key={s} cx={s * 30} cy={-48 - Math.abs(Math.sin(t * 15 + s + k)) * 8 * typing} r={14} fill="#F2C29F" opacity={typing} />)}
  </g>
);

// The wall clock. hours: 18 = 6 p.m. (minute hand from the fraction).
export const Clock = ({hours}: {hours: number}) => (
  <g>
    <circle r={70} fill={CREAM} stroke={INK} strokeWidth={7} />
    {Array.from({length: 12}, (_, i) => <circle key={i} cx={Math.sin((i * Math.PI) / 6) * 54} cy={-Math.cos((i * Math.PI) / 6) * 54} r={i % 3 ? 2.5 : 5} fill={INK} />)}
    <path d="M 0 0 L 0 -30" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(hours % 12) * 30})`} />
    <path d="M 0 0 L 0 -46" stroke={CORAL} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(hours % 1) * 360})`} />
    <circle r={6} fill={INK} />
  </g>
);

// The exit door with its green sign. open: 0..1.
export const Door = ({open}: {open: number}) => (
  <g>
    <rect x={DOOR - 70} y={1060} width={140} height={FEET - 1060} rx={6} fill="#3B3550" />
    <rect x={DOOR - 70} y={1060} width={140 * (1 - 0.8 * open)} height={FEET - 1060} rx={6} fill="#8FA3C8" stroke={INK} strokeWidth={5} />
    <circle cx={DOOR - 70 + 140 * (1 - 0.8 * open) - 20} cy={1270} r={8} fill={INK} />
    <rect x={DOOR - 60} y={995} width={120} height={46} rx={8} fill="#2E9E5B" stroke={INK} strokeWidth={4} />
    <text x={DOOR} y={1028} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={28} fill={CREAM}>EXIT</text>
  </g>
);

// The manager's glass office with the manager inside (clipped).
export const ManagerWindow = ({show, look = 1, blink = 0, talk = 0, nod = 0}: {show: number; look?: number; blink?: number; talk?: number; nod?: number}) => {
  const [x, y, w, h] = WIN;
  return (
    <g>
      <defs>
        <clipPath id="p14-win"><rect x={x} y={y} width={w} height={h} rx={10} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#DDEBF5" />
      <g clipPath="url(#p14-win)">
        <g transform={`translate(${x + w / 2} ${y + h + 120 - 120 * show}) scale(0.75)`}>
          <Boss look={look} blink={blink} talk={talk} nod={nod} />
        </g>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x} y={y + 14 + i * 58} width={w} height={8} fill="#FFFFFF" opacity={0.5} />)}
      </g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );
};

// All on-screen text for Part 14.
export const Captions = () => (
  <>
    <Line y={270} size={54} until={6.6} words={[['Ever', 0], ['finished', 0.26, {color: CREAM, block: TEAL}], ['all', 0.64], ['your', 0.98], ['work,', 1.2]]} />
    <Line y={370} size={54} until={6.6} words={[['logged', 1.76], ['off', 2.46], ['right', 2.74], ['on', 3.06], ['time,', 3.26, {color: INK, block: YELLOW}]]} />
    <Line y={470} size={48} weight={600} until={6.6} words={[['and', 3.8], ['still', 4.28], ['felt', 4.7], ['like', 5.04], ['you', 5.2], ['were', 5.32], ['doing', 5.44], ['something', 5.6], ['wrong?', 5.92, {color: CORAL}]]} />
    <Line y={330} size={60} weight={600} until={9.8} words={[['Office', 6.82], ['Psychology', 7.46]]} />
    <Line y={420} size={140} until={9.8} words={[['Part', 8.5, {color: CREAM, block: INK}], ['14', 8.92, {color: CREAM, block: INK}]]} />

    <Line y={270} size={60} until={16.6} words={[["It's", 9.96], ['six', 10.58], ["o'clock.", 10.76, {color: INK, block: YELLOW}]]} />
    <Line y={370} size={54} until={16.6} words={[['Your', 11.48], ['tasks', 11.82], ['are', 12.2], ['done,', 12.5, {color: CREAM, block: TEAL}]]} />
    <Line y={460} size={48} weight={600} until={16.6} words={[['but', 12.98], ['you', 13.56], ['look', 13.68], ['around', 13.86], ['and', 14.3], ["everyone's", 14.96], ['still', 15.68], ['typing.', 15.94, {color: BLUE}]]} />
    <Line y={270} size={54} until={25.15} words={[['So', 16.78], ['you', 17.28], ['wait', 17.68], ['10', 18.02, {color: INK, block: YELLOW}], ['more', 18.74], ['minutes,', 18.92], ['then', 19.58], ['20.', 20.12, {color: INK, block: YELLOW}]]} />
    <Line y={420} size={48} weight={600} until={25.15} words={[['You', 20.88], ['pretend', 21.32], ['to', 21.64], ['check', 21.82], ['one', 22.06], ['more', 22.4], ['email', 22.68], ['just', 23.1], ['so', 23.7], ["you're", 23.94], ['not', 24.12], ['the', 24.24], ['first', 24.36, {color: CREAM, block: CORAL}], ['to', 24.6], ['leave.', 24.78]]} />
    <Line y={270} size={54} weight={600} until={29.85} words={[['If', 25.34], ["that's", 25.94], ['you,', 26.22]]} />
    <Line y={360} size={56} until={29.85} words={[["you're", 26.7], ['not', 27.18], ['lazy', 27.34, {color: CORAL}]]} />
    <Line y={450} size={52} until={29.85} words={[['and', 27.74], ["you're", 28.3], ['definitely', 28.46], ['not', 28.98], ['alone.', 29.36, {color: CREAM, block: TEAL}]]} />

    <Line y={270} size={56} until={35.6} words={[['In', 30.04], ['2010,', 30.6, {color: CREAM, block: BLUE}], ['researcher', 31.88]]} />
    <Line y={370} size={56} until={35.6} words={[['Kimberly', 32.28, {color: BLUE}], ['Elsbach', 32.72, {color: BLUE}]]} />
    <Line y={460} size={48} weight={600} until={35.6} words={[['studied', 33.34], ['how', 33.74], ['managers', 33.96], ['judge', 34.48, {color: INK, block: YELLOW}], ['employees.', 34.9]]} />
    <Line y={270} size={50} until={45.4} words={[['She', 35.86], ['found', 36.42], ['that', 36.66], ['people', 36.84], ['who', 37.1], ['were', 37.28], ['simply', 37.42], ['seen', 37.74, {color: INK, block: YELLOW}], ['at', 38.22], ['the', 38.38], ['office', 38.5], ['early', 38.86], ['or', 39.22], ['late', 39.48]]} />
    <Line y={470} size={48} weight={600} until={45.4} words={[['were', 39.84], ['quietly', 40.34], ['labeled', 40.86], ['as', 41.24], ['more', 41.58], ['committed,', 41.84, {color: CREAM, block: TEAL}], ['even', 42.64], ['when', 43.16], ['nobody', 43.38], ['checked', 43.78], ['their', 44.16], ['actual', 44.42], ['work.', 44.76, {color: CORAL}]]} />
    <Line y={290} size={56} weight={600} until={49.75} words={[['She', 45.58], ['called', 45.92], ['it', 46.18]]} />
    <Line y={380} size={76} until={49.75} words={[['face', 46.36, {color: CREAM, block: CORAL}], ['time,', 46.6, {color: CREAM, block: CORAL}]]} />
    <Line y={490} size={48} weight={600} until={49.75} words={[['and', 47.18], ['it', 47.76], ['teaches', 47.86], ['all', 48.14], ['of', 48.52], ['us', 48.68], ['a', 48.86], ['hidden', 49.04], ['rule:', 49.26, {color: INK, block: YELLOW}]]} />
    <Line y={300} size={66} until={52.4} words={[['Being', 49.98], ['seen', 50.5, {color: INK, block: YELLOW}], ['counts', 51.02], ['as', 51.62], ['working.', 51.82]]} />
    <Line y={270} size={52} until={58.8} words={[['So', 52.56], ['when', 52.98], ['you', 53.14], ['leave', 53.24], ['on', 53.46], ['time,', 53.64, {color: CREAM, block: TEAL}], ['your', 54.24], ['brain', 54.6], ['worries.', 54.92]]} />
    <Line y={420} size={54} until={58.8} words={[['"What', 55.8], ['will', 56.16], ['they', 56.3], ['think?', 56.48]]} />
    <Line y={510} size={54} until={58.8} words={[['Will', 57.08], ['I', 57.48], ['look', 57.58], ['less', 57.76], ['dedicated?"', 58.0, {color: CORAL}]]} />
    <Line y={290} size={60} until={60.9} words={[['But', 58.96], ["here's", 59.44], ['the', 59.78], ['surprising', 59.92, {color: INK, block: YELLOW}], ['part.', 60.42]]} />

    <Line y={270} size={56} until={66.95} words={[['In', 61.04], ['2015,', 61.48, {color: CREAM, block: BLUE}]]} />
    <Line y={360} size={56} until={66.95} words={[['Erin', 63.0, {color: BLUE}], ['Reid', 63.18, {color: BLUE}], ['studied', 63.56]]} />
    <Line y={450} size={48} weight={600} until={66.95} words={[['a', 63.96], ['consulting', 64.12], ['firm', 64.58], ['where', 64.92], ['long', 65.18], ['hours', 65.52], ['were', 65.94], ['expected.', 66.16]]} />
    <Line y={270} size={52} until={74.35} words={[['Some', 67.1], ['employees', 67.54], ['really', 68.06], ['worked', 68.56], ['80', 68.94, {color: CREAM, block: CORAL}], ['hours', 69.3], ['a', 69.64], ['week.', 69.84]]} />
    <Line y={420} size={50} weight={600} until={74.35} words={[['Others', 70.28], ['quietly', 70.96], ['worked', 71.54], ['normal', 71.9, {color: CREAM, block: TEAL}], ['hours', 72.26], ['and', 72.7], ['just', 73.14], ["didn't", 73.34], ['talk', 73.62], ['about', 73.86], ['it.', 74.08]]} />
    <Line y={270} size={54} until={79.25} words={[['Their', 74.52], ['managers', 74.88], ["couldn't", 75.28], ['tell', 75.8], ['the', 75.98], ['difference.', 76.14, {color: INK, block: YELLOW}]]} />
    <Line y={420} size={62} until={79.25} words={[['Same', 76.9], ['reviews,', 77.3], ['same', 78.1], ['ratings.', 78.42, {color: CREAM, block: TEAL}]]} />

    <Line y={290} size={62} until={80.45} words={[['And', 79.42], ["there's", 79.74], ['more.', 79.96, {color: INK, block: YELLOW}]]} />
    <Line y={270} size={52} until={86.9} words={[['Economist', 80.6], ['John', 81.32, {color: BLUE}], ['Pencavel', 81.64, {color: BLUE}], ['found', 82.18], ['that', 82.56], ['after', 82.72], ['about', 83.0], ['50', 83.32, {color: INK, block: YELLOW}], ['hours', 83.78], ['a', 84.14], ['week,', 84.3]]} />
    <Line y={420} size={52} until={86.9} words={[['output', 84.58], ['per', 85.28], ['hour', 85.58], ['drops', 85.88], ['sharply.', 86.36, {color: CREAM, block: CORAL}]]} />
    <Line y={270} size={50} until={92.15} words={[['People', 87.38], ['working', 87.84], ['70', 88.18, {color: CREAM, block: CORAL}], ['hours', 88.68], ['got', 89.06], ['barely', 89.54], ['more', 89.96], ['done', 90.24], ['than', 90.52], ['people', 90.72], ['working', 91.0], ['55.', 91.36, {color: CREAM, block: TEAL}]]} />
    <Line y={270} size={52} until={98.5} words={[['So', 92.32], ['those', 92.86], ['extra', 93.1], ['hours', 93.46], ['often', 93.88], ["don't", 94.3], ['show', 94.62], ['up', 94.84], ['in', 95.06], ['your', 95.2], ['work.', 95.32]]} />
    <Line y={420} size={56} until={98.5} words={[['They', 95.84], ['only', 96.2], ['show', 96.54], ['up', 96.82], ['in', 97.04], ['how', 97.22], ['tired', 97.36, {color: CREAM, block: BLUE}], ['you', 97.78], ['are.', 97.98]]} />
    <Line y={290} size={60} until={99.75} words={[["Here's", 98.68], ['what', 99.18], ['helps:', 99.32, {color: CREAM, block: TEAL}]]} />
    <Line y={270} size={52} until={105.35} words={[['Before', 99.9], ['you', 100.54], ['log', 100.76], ['off,', 101.02], ['send', 101.62], ['a', 101.74], ['quick', 101.86], ['end-of-day', 102.12], ['update.', 102.72, {color: INK, block: YELLOW}]]} />
    <Line y={420} size={56} until={105.35} words={[['What', 103.54], ['you', 103.88], ['finished,', 103.98, {color: TEAL}], ["what's", 104.6], ['next.', 104.98, {color: BLUE}]]} />
    <Line y={270} size={54} until={108.85} words={[['Your', 105.54], ['work', 106.06], ['becomes', 106.28], ['visible', 106.66, {color: CREAM, block: TEAL}], ['without', 107.16], ['you', 107.66], ['sitting', 107.98], ['there.', 108.28]]} />
    <Line y={270} size={50} until={113.55} words={[['And', 109.0], ['remember,', 109.28], ['the', 109.86], ['person', 110.2], ['who', 110.5], ['leaves', 110.7], ['first', 110.98, {color: INK, block: YELLOW}], ["isn't", 111.44], ['the', 111.92], ['one', 112.02], ['who', 112.2], ['cares', 112.34], ['least.', 112.66, {color: CORAL}]]} />
    <Line y={270} size={54} until={116.45} words={[['Often,', 113.7], ["they're", 114.24], ['the', 114.56], ['one', 114.68], ['who', 114.86], ['planned', 115.02, {color: CREAM, block: TEAL}], ['their', 115.38], ['day', 115.58], ['best.', 115.8]]} />
    <Line y={270} size={54} until={119.2} words={[['Logging', 116.62], ['off', 117.26], ['on', 117.48], ['time', 117.68], ["isn't", 118.0], ['quitting', 118.46], ['early.', 118.72, {color: CORAL}]]} />
    <Line y={300} size={90} until={120.7} words={[["It's", 119.34], ['finishing.', 119.84, {color: CREAM, block: TEAL}]]} />
    <Line y={330} size={80} until={122.05} words={[['This', 120.84], ['is', 121.48], ['a', 121.72], ['series.', 121.86, {color: CREAM, block: INK}]]} />
    <EndCard follow={122.58} tail={[['so', 123.64], ['you', 123.86], ["don't", 124.0], ['miss', 124.32], ['the', 124.52], ['next', 124.66], ['part.', 124.84, {color: CREAM, block: GREEN}]]} />
  </>
);

const ThumbArt = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform="translate(0 150)">
      <g transform={`translate(${CLOCK[0]} ${CLOCK[1]})`}><Clock hours={18} /></g>
      <Door open={0.3} />
      {MATES.map(([x, k]) => (
        <g key={x} transform={`translate(${x} 1200) scale(0.7)`}>
          <Mate k={k} look={k ? -1 : 1} blink={0} typing={0} t={0} />
        </g>
      ))}
      <g transform={`translate(${ME} ${TORSO})`}>
        <Legs />
        <Person shirt={TEAL} look={1} mood="unsure" brow={0.9} />
        <path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform="translate(70 -260) scale(1.4)" />
        <rect x={60} y={-150} width={60} height={70} rx={10} fill="#C98A4B" stroke={INK} strokeWidth={4} />
      </g>
    </g>
    <rect x={0} y={1535} width={1080} height={385} fill="#FFE6C4" />
  </svg>
);

export const P14Thumbnail = () => (
  <Thumbnail
    tag="OFFICE PSYCHOLOGY · PART 14"
    lines={[['Why leaving'], ['on time feels'], ['wrong', true]]}
    footer="It's not quitting early. It's finishing."
    bg="#FFE6C4"
    logo="icons/whyvine-logo.png"
    art={<ThumbArt />}
  />
);

````

## `src/facetime-reel.tsx`

````tsx
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {acting, blend, Blobs, Boss, BLUE, CORAL, CREAM, Cue, Desk, Ease, INK, Legs, Music, Person, prog, Sfx, sora, span, SPARK, STAR, stageCamera, TEAL, Them, track, useT, YELLOW} from './kit';
import {Captions, CLOCK, Clock, Door, DOOR, FEET, HEADY, ManagerWindow, Mate, MATES, ME, MOODS, P14_SECONDS, TORSO, VOICE, WIN} from './facetime';

// Office Psychology Part 14: leaving on time.
// The world: one office at six o'clock, seen from your desk. Two coworkers type in the back row, the manager's glass
// office sits on the left, the EXIT door on the right, and the wall clock between. The 2015 study opens through an
// iris out of the clock and closes into a SAME stamp. At the end you send your end-of-day update, pack up and walk
// out of the EXIT door: "It's finishing."

const SKIN = '#F2C29F';
const wrap = (v: number, m: number) => ((v % m) + m) % m;
const SHOTS: [number, number, number, number][] = [
  [9.96, 16.6, 0.05, ME],
  [52.56, 58.8, 0.07, ME],
  [92.3, 98.5, 0.06, ME],
];

const Card = ({on, h = 132, y = 860, children}: {on: number; h?: number; y?: number; children: React.ReactNode}) => (
  <Ease x={540} y={y} on={on}>
    <rect x={-340} y={-h / 2} width={680} height={h} rx={22} fill={CREAM} stroke={INK} strokeWidth={5} />
    {children}
  </Ease>
);
const Name = ({on, name, sub}: {on: number; name: string; sub: string}) => (
  <Card on={on}>
    <rect x={-30} y={-80} width={60} height={26} rx={9} fill={INK} />
    <text y={-4} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={40} fill={INK}>{name}</text>
    <text y={38} textAnchor="middle" fontFamily={sora} fontWeight={600} fontSize={26} fill={INK} opacity={0.6}>{sub}</text>
  </Card>
);

const Stage = () => {
  const t = useT();
  const {pose, blinkOf, talking, nodding, breathe} = acting(t);
  const on = span(t, 0, 122.12, 0.4);
  const hours = track(t, [[0, 18], [16.78, 18], [18.3, 18 + 10 / 60], [20.4, 18 + 20 / 60], [98.3, 18 + 20 / 60], [98.9, 42]]);

  // you
  const worried = pose([[3.8, 6.6, 1], [13.56, 25.2, 0.9], [52.56, 58.8, 1], [92.32, 98.5, 0.6]]);
  const happy = pose([[0.2, 3.6, 1], [26.7, 29.9, 0.7], [72.7, 79.2, 0.6], [99.3, 122.2, 1]]);
  const sweat = Math.max(span(t, 4.28, 6.6, 0.3), span(t, 20.88, 25.15, 0.3), span(t, 55.8, 58.8, 0.3));
  const tired = span(t, 95.84, 98.5, 0.4);
  const lid = 1 - Math.max(span(t, 1.76, 9.9, 0.3), prog(t, 116.4, 116.9));
  const youTyping = Math.max(span(t, 9.96, 12.4, 0.3), span(t, 21.82, 24.8, 0.3), span(t, 101.62, 105.3, 0.3)) * lid;
  const route: [number, number][] = [[0, ME], [117.0, ME], [119.3, DOOR]];
  const youX = track(t, route);
  const walking = Math.abs(track(t + 0.05, route) - youX) > 1.2;
  const gone = prog(t, 119.2, 119.8);
  const bag = prog(t, 116.62, 117.0);
  const screen = t > 22.68 && t < 24.9 ? 'mail' : (t > 0.26 && t < 1.8) || (t > 12.5 && t < 21.8) ? 'done' : t > 101.62 && t < 105.5 ? 'update' : 'work';

  // coworkers
  const glanceAtYou = pose([[4.28, 6.4, 1], [24.36, 25.2, 1], [116.62, 119.3, 1]]);
  const atClock = pose([[28.98, 29.9, 1]]);
  const mateTyping = 1 - Math.max(glanceAtYou, atClock, pose([[109.0, 116.4, 1]]));
  const seenTag = span(t, 41.84, 45.4, 0.3);

  // the manager (in the glass office)
  const boss = Math.max(span(t, 33.96, 51.9, 0.5), span(t, 55.8, 58.8, 0.4), span(t, 104.9, 108.9, 0.4));
  const door = span(t, 118.4, 120.6, 0.4);

  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g opacity={on} transform={stageCamera(t, SHOTS, HEADY)}>
        <rect x={-300} y={720} width={1680} height={FEET - 720} fill="#FFFFFF" opacity={0.42} />
        <rect x={-300} y={FEET} width={1680} height={500} fill={INK} opacity={0.06} />
        <rect x={-300} y={FEET - 2} width={1680} height={5} fill={INK} opacity={0.12} />
        <g transform={`translate(${CLOCK[0]} ${CLOCK[1]})`}><Clock hours={hours} /></g>
        <Door open={door} />
        <ManagerWindow show={boss} look={pose([[36.84, 45.4, 1]]) > 0.5 ? 1 : 0.6} blink={blinkOf(2.2)} talk={talking([[106.66, 107.6, 0.5]])} nod={nodding([[106.66, 108.2, 4]])} />

        {/* the coworkers in the back row */}
        {MATES.map(([x, k]) => (
          <g key={x} transform={`translate(${x} 1200) scale(0.7)`}>
            <Mate k={k} t={t} look={(k ? -1 : 1) * 0.5 * glanceAtYou + (k ? 1 : -1) * 0.2 * (1 - glanceAtYou)} blink={blinkOf(k + 1.1)} typing={mateTyping} nod={nodding([[110.98, 112.0, 4], [115.02, 116.0, 4]])} raise={atClock * 0.8} />
          </g>
        ))}
        {/* "is it ok to go?" — they're watching the clock too */}
        {MATES.map(([x], i) => (
          <Ease key={x} x={x + (i ? -60 : 60)} y={930} on={span(t, 28.98 + i * 0.12, 29.9, 0.25)} s={0.8}>
            <circle r={44} fill={CREAM} stroke={INK} strokeWidth={4} />
            <g transform="scale(0.45)"><Clock hours={18.33} /></g>
          </Ease>
        ))}
        {/* seen early and late = "committed" */}
        <Ease x={800} y={950} on={span(t, 38.86, 45.4, 0.3)} s={0.8}>
          <circle cx={-70} r={34} fill={YELLOW} stroke={INK} strokeWidth={4} />
          <g transform="translate(70 0)" opacity={prog(t, 39.48, 39.8)}>
            <circle r={34} fill="#2B3566" stroke={INK} strokeWidth={4} />
            <path d="M 10 -18 A 20 20 0 1 0 14 18 A 16 16 0 1 1 10 -18 Z" fill="#FFF4D6" />
          </g>
        </Ease>
        <g opacity={seenTag} transform="translate(800 1080)">
          <rect x={-90} y={-22} width={180} height={44} rx={14} fill={YELLOW} stroke={INK} strokeWidth={4} />
          <text y={9} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={22} fill={INK}>COMMITTED</text>
        </g>
        <path d={`M ${WIN[0] + WIN[2]} ${WIN[1] + 80} Q 450 ${WIN[1] - 40} 760 1040`} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 9" opacity={span(t, 36.84, 45.4, 0.4) * 0.6} />
        <Ease x={640} y={1080} on={span(t, 43.78, 45.4, 0.3)} s={0.8}>
          <rect x={-40} y={-50} width={80} height={100} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <text y={22} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={60} fill={CORAL}>?</text>
        </Ease>
        {/* the hidden rule on the wall */}
        <Ease x={540} y={955} on={span(t, 50.5, 52.4, 0.3)}>
          <rect x={-190} y={-34} width={380} height={68} rx={14} fill={INK} />
          <text y={12} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={32} fill={YELLOW}>SEEN = WORKING</text>
        </Ease>

        {/* you */}
        <g opacity={1 - gone}>
          <ellipse cx={youX} cy={FEET + 4} rx={90} ry={12} fill={INK} opacity={0.1} />
          <g transform={`translate(${youX} ${TORSO + (walking ? -Math.abs(Math.sin(t * 11)) * 10 : 0)}) scale(1 ${breathe(0)})`}>
            <Legs swing={walking ? Math.sin(t * 11) * 22 : 0} />
            <Person
              shirt={TEAL}
              mood={happy > 0.5 ? 'happy' : worried > 0.4 || tired > 0.5 ? 'unsure' : 'flat'}
              look={walking ? 1 : 0.1 + pose([[13.68, 14.3, -1], [14.3, 16.0, 1]]) - pose([[4.28, 6.4, 0.5]]) + pose([[104.9, 108.9, -1.1]])}
              blink={Math.max(blinkOf(0), 0.5 * tired)}
              brow={0.9 * worried - 0.2 * happy}
              raise={pose([[0.26, 1.0, 0.5], [18.02, 18.8, 0.7], [20.12, 20.9, 0.9], [76.9, 77.8, 0.6], [119.84, 120.6, 0.6]])}
              nod={4 * youTyping + 6 * tired + nodding([[29.36, 30.0, 4], [115.8, 116.5, 4]])}
              tilt={pose([[5.0, 6.6, -5], [55.8, 58.8, 5]])}
              talk={0.6 * pose([[97.0, 97.8, 1]])}
            />
            <path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform={`translate(70 ${-262 + 14 * wrap(t * 0.8, 1)}) scale(1.4)`} opacity={sweat} />
            <g opacity={bag}>
              <path d="M -60 -150 L 50 -40" stroke={INK} strokeWidth={6} />
              <rect x={30} y={-90} width={70} height={60} rx={10} fill="#C98A4B" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        </g>

        {/* your desk */}
        <g transform={`translate(${ME} 1268)`}>
          <Desk w={420} />
          <rect x={-90} y={-8} width={180} height={12} rx={6} fill="#2A2A36" />
          <g transform={`translate(0 -4) scale(1 ${0.08 + 0.92 * lid})`}>
            <rect x={-72} y={-96} width={144} height={92} rx={10} fill="#2A2A36" />
            <rect x={-62} y={-86} width={124} height={72} rx={6} fill={screen === 'done' ? '#9BE3D6' : screen === 'update' ? '#FFF0C7' : '#8FB2FF'} />
          </g>
          <g opacity={lid}>
            {screen === 'done' && <path d="M -18 -50 L -4 -36 L 20 -62" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
            {screen === 'mail' && <g transform="translate(0 -50)"><rect x={-26} y={-18} width={52} height={36} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={3} /><path d="M -26 -18 L 0 4 L 26 -18" fill="none" stroke={INK} strokeWidth={3} /></g>}
            {screen === 'update' && [0, 1, 2].map((i) => <path key={i} d={`M -46 ${-72 + i * 18} L ${-46 + 90 * prog(t, 101.8 + i * 0.9, 102.6 + i * 0.9)} ${-72 + i * 18}`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}
          </g>
        </g>
        {[-1, 1].map((s) => <circle key={s} cx={ME + s * 32} cy={1252 - Math.abs(Math.sin(t * 16 + s)) * 7 * youTyping} r={14} fill={SKIN} opacity={youTyping * (1 - gone)} />)}

        {/* hook: done, logged off, still guilty */}
        <Ease x={ME + 150} y={HEADY - 230} on={span(t, 5.92, 6.7, 0.25)}>
          <circle r={46} fill={CREAM} stroke={INK} strokeWidth={4} />
          <text y={20} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={60} fill={CORAL}>?</text>
        </Ease>
        {/* tasks done */}
        <Ease x={ME + 200} y={900} on={span(t, 12.5, 16.6, 0.35)}>
          <rect x={-90} y={-80} width={180} height={160} rx={16} fill={CREAM} stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => <path key={i} d={`M -56 ${-36 + i * 40} l 12 12 l 22 -24 M 4 ${-30 + i * 40} L 60 ${-30 + i * 40}`} fill="none" stroke={i < 3 ? TEAL : INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />)}
        </Ease>
        {/* +10, +20 minutes */}
        {[[18.02, '+10 min'], [20.12, '+20 min']].map(([at, label], i) => (
          <Ease key={i} x={CLOCK[0] + 150} y={CLOCK[1] - 10 + i * 60} on={span(t, at as number, 25.15, 0.3)} s={0.9}>
            <rect x={-80} y={-24} width={160} height={48} rx={20} fill={CORAL} stroke={INK} strokeWidth={3} />
            <text y={9} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={26} fill={CREAM}>{label as string}</text>
          </Ease>
        ))}
        {/* not lazy */}
        <Ease x={ME - 260} y={900} on={span(t, 27.34, 29.85, 0.3)}>
          <rect x={-100} y={-34} width={200} height={68} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <text y={12} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={32} fill={INK} opacity={0.7}>lazy</text>
          <path d="M -80 0 L 80 0" stroke={CORAL} strokeWidth={8} strokeLinecap="round" opacity={prog(t, 27.7, 28.0)} />
        </Ease>
        {/* the worries */}
        {[0, 1].map((k) => <circle key={k} cx={ME + 30 + k * 30} cy={HEADY - 110 - k * 40} r={8 + k * 4} fill={CREAM} stroke={INK} strokeWidth={3} opacity={span(t, 55.8 + k * 0.1, 58.8, 0.3)} />)}
        <Ease x={ME + 170} y={900} on={span(t, 55.8, 58.8, 0.35)}>
          <rect x={-110} y={-70} width={220} height={140} rx={44} fill={CREAM} stroke={INK} strokeWidth={4} />
          <circle cx={-34} cy={0} r={30} fill={SKIN} stroke={INK} strokeWidth={3} />
          <path d="M -60 -14 Q -34 -46 -8 -14" fill="#9A9AA8" />
          <text x={40} y={22} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={60} fill={CORAL}>?</text>
          <path d="M 70 -40 L 70 30 M 52 12 L 70 32 L 88 12" fill="none" stroke={BLUE} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={prog(t, 57.76, 58.1)} />
        </Ease>

        {/* Elsbach */}
        <Name on={span(t, 32.28, 35.6, 0.35)} name="Kimberly Elsbach" sub="how managers judge commitment · 2010" />
        {/* Pencavel: output per hour flattens after ~50 */}
        <Name on={span(t, 81.32, 83.0, 0.3)} name="John Pencavel" sub="hours and output" />
        <Card on={span(t, 83.0, 92.15, 0.35)} h={300} y={825}>
          {(() => {
            const X = (h: number) => -270 + (h / 80) * 520;
            const Y = (h: number) => 110 - (h < 50 ? h * 3.6 : 180 + (h - 50) * 0.5);
            const pts = Array.from({length: 41}, (_, i) => i * 2).filter((h) => h / 80 <= prog(t, 83.0, 84.6));
            return (
              <g>
                <path d="M -270 -130 L -270 110 L 270 110" fill="none" stroke={INK} strokeWidth={4} />
                <text x={0} y={140} textAnchor="middle" fontFamily={sora} fontWeight={600} fontSize={22} fill={INK} opacity={0.6}>hours a week</text>
                <text x={-290} y={-110} textAnchor="end" fontFamily={sora} fontWeight={600} fontSize={22} fill={INK} opacity={0.6} transform="rotate(-90 -290 -110)">output</text>
                <path d={`M ${X(50)} -130 L ${X(50)} 110`} stroke={CORAL} strokeWidth={4} strokeDasharray="10 8" opacity={prog(t, 83.32, 83.7)} />
                <text x={X(50)} y={-112} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={24} fill={CORAL} opacity={prog(t, 83.32, 83.7)}>50</text>
                {pts.length > 1 && <path d={`M ${pts.map((h) => `${X(h)} ${Y(h)}`).join(' L ')}`} fill="none" stroke={TEAL} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
                {[[55, 91.36, TEAL], [70, 88.18, CORAL]].map(([h, at, c]) => (
                  <g key={h as number} opacity={prog(t, at as number, (at as number) + 0.3)}>
                    <circle cx={X(h as number)} cy={Y(h as number)} r={13} fill={c as string} stroke={INK} strokeWidth={3} />
                    <text x={X(h as number)} y={Y(h as number) - 24} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={24} fill={INK}>{h}h</text>
                  </g>
                ))}
              </g>
            );
          })()}
        </Card>
        {/* tired: a draining battery */}
        <Ease x={ME + 200} y={900} on={span(t, 95.84, 98.5, 0.3)}>
          <rect x={-70} y={-36} width={140} height={72} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <rect x={70} y={-14} width={12} height={28} rx={4} fill={INK} />
          <rect x={-60} y={-26} width={120 * (1 - 0.85 * prog(t, 95.84, 97.6))} height={52} rx={6} fill={CORAL} />
        </Ease>

        {/* the end-of-day update flies to the manager */}
        {(() => {
          const fly = prog(t, 105.54, 106.4);
          return (
            <Ease x={540 + (WIN[0] + WIN[2] / 2 - 540) * fly} y={880 + 60 * fly} on={span(t, 101.62, 106.4, 0.35)} s={1 - 0.6 * fly}>
              <rect x={-170} y={-90} width={340} height={180} rx={20} fill={CREAM} stroke={INK} strokeWidth={5} />
              <text x={-140} y={-44} fontFamily={sora} fontWeight={800} fontSize={26} fill={TEAL}>Done ✓</text>
              {[0, 1].map((i) => <path key={i} d={`M -140 ${-18 + i * 28} L ${-140 + 260 * prog(t, 103.98 + i * 0.3, 104.5 + i * 0.3)} ${-18 + i * 28}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.5} />)}
              <text x={-140} y={70} fontFamily={sora} fontWeight={800} fontSize={26} fill={BLUE} opacity={prog(t, 104.98, 105.3)}>Next →</text>
            </Ease>
          );
        })()}
        <Ease x={WIN[0] + WIN[2] + 110} y={880} on={span(t, 106.66, 108.9, 0.3)}>
          <rect x={-100} y={-40} width={200} height={80} rx={34} fill={CREAM} stroke={INK} strokeWidth={4} />
          <text y={13} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={36} fill={TEAL}>Thanks!</text>
        </Ease>
        {/* planned the day best */}
        <Ease x={ME + 200} y={900} on={span(t, 113.7, 116.45, 0.35)}>
          <rect x={-90} y={-90} width={180} height={180} rx={14} fill={CREAM} stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => <path key={i} d={`M -56 ${-40 + i * 40} l 12 12 l 22 -24`} fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />)}
          <path d={STAR} fill={YELLOW} stroke={INK} strokeWidth={2} transform={`translate(52 -56) scale(${1 + 0.15 * Math.sin(t * 5)})`} />
        </Ease>
        {/* finishing */}
        <Ease x={DOOR - 30} y={895} on={span(t, 119.84, 122.2, 0.3)}>
          <circle r={50} fill={TEAL} stroke={INK} strokeWidth={5} />
          <path d="M -22 0 L -6 18 L 24 -18" fill="none" stroke={CREAM} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </Ease>
        {Array.from({length: 6}, (_, i) => {
          const s = span(t, 119.84 + i * 0.08, 122.2, 0.3);
          const a = (i / 6) * Math.PI * 2;
          return s > 0.01 ? <path key={i} d={SPARK} fill={YELLOW} stroke={INK} strokeWidth={1.5} transform={`translate(${DOOR - 30 + Math.cos(a) * 110} ${895 + Math.sin(a) * 80}) scale(${s}) rotate(${t * 60})`} /> : null;
        })}
      </g>
    </svg>
  );
};

/* ---------- 2015: the consulting firm where nobody could tell ---------- */

const Firm = () => {
  const t = useT();
  const {blinkOf, pose, talking} = acting(t);
  const fig = (x: number, children: React.ReactNode) => <g transform={`translate(${x} ${FEET}) scale(0.85) translate(0 -146)`}><ellipse cy={150} rx={80} ry={12} fill={INK} opacity={0.12} /><Legs />{children}</g>;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect width={1080} height={1920} fill="#E9EEF2" />
      <rect x={0} y={FEET} width={1080} height={500} fill="#CBD5DE" />
      <rect x={0} y={FEET - 2} width={1080} height={5} fill={INK} opacity={0.15} />
      <Ease x={540} y={1000} on={span(t, 63.0, 66.95, 0.35)}>
        <rect x={-300} y={-62} width={600} height={124} rx={20} fill={CREAM} stroke={INK} strokeWidth={5} />
        <rect x={-30} y={-76} width={60} height={26} rx={9} fill={INK} />
        <text y={-4} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={40} fill={INK}>Erin Reid</text>
        <text y={36} textAnchor="middle" fontFamily={sora} fontWeight={600} fontSize={26} fill={INK} opacity={0.6}>a consulting firm · 2015</text>
      </Ease>
      {/* really 80 hours: tired, a pile of late nights */}
      {fig(250, <>
        <Person shirt={BLUE} look={0.4} blink={Math.max(blinkOf(0), 0.5 * prog(t, 68.94, 69.6))} mood={t > 68.94 ? 'unsure' : 'flat'} brow={0.6 * prog(t, 68.94, 69.6)} />
      </>)}
      <g opacity={prog(t, 68.94, 69.4)}>
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${110 + (i % 2) * 40} ${1300 - i * 36})`}><circle r={18} fill="#2B3566" stroke={INK} strokeWidth={3} /><path d="M 5 -10 A 11 11 0 1 0 7 10 A 9 9 0 1 1 5 -10 Z" fill="#FFF4D6" /></g>)}
        <rect x={170} y={880} width={160} height={50} rx={20} fill={CORAL} stroke={INK} strokeWidth={3} />
        <text x={250} y={914} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={26} fill={CREAM}>80 h / week</text>
      </g>
      {/* normal hours, said nothing */}
      {fig(830, <>
        <Person shirt="#B9A6F0" hair="#5A3A2A" look={-0.4} blink={blinkOf(1.3)} mood="happy" />
        <g opacity={prog(t, 73.62, 74.0)}>
          <path d="M -6 -196 L -6 -170" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <circle cx={-6} cy={-160} r={13} fill="#F2C29F" stroke={INK} strokeWidth={2} />
        </g>
      </>)}
      <g opacity={prog(t, 71.9, 72.3)}>
        <rect x={730} y={880} width={200} height={50} rx={20} fill={TEAL} stroke={INK} strokeWidth={3} />
        <text x={830} y={914} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={26} fill={CREAM}>normal hours</text>
      </g>
      {/* the manager between them: can't tell */}
      {fig(540, <>
        <Boss look={Math.sin(t * 1.5)} blink={blinkOf(2)} brow={0.4 * pose([[75.28, 76.9, 1]])} tilt={pose([[75.28, 76.9, 5]])} talk={talking([[76.9, 77.6, 0.4]])} />
        <text x={70} y={-300} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={56} fill={CORAL} opacity={span(t, 75.28, 76.9, 0.25)}>?</text>
      </>)}
      {/* same reviews, same ratings */}
      {[250, 830].map((x, i) => (
        <Ease key={x} x={x} y={1010} on={prog(t, 76.9 + i * 0.2, 77.3 + i * 0.2)} s={0.85}>
          <rect x={-110} y={-40} width={220} height={80} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((k) => <path key={k} d={STAR} fill={k < 4 ? YELLOW : '#E2E2EA'} stroke={INK} strokeWidth={2} transform={`translate(${-76 + k * 38} 0) scale(0.75)`} />)}
        </Ease>
      ))}
      {/* the stamp (the iris closes into it, where the clock hangs) */}
      <Ease x={CLOCK[0]} y={CLOCK[1]} on={prog(t, 78.42, 78.7)}>
        <circle r={78} fill={CREAM} stroke={TEAL} strokeWidth={10} />
        <text y={14} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={40} fill={TEAL}>SAME</text>
      </Ease>
    </svg>
  );
};

const Iris = () => {
  const t = useT();
  const open = prog(t, 61.04, 62.2);
  const close = prog(t, 78.75, 79.4);
  if (open <= 0 || close >= 1) return null;
  const r = close > 0 ? 2100 * Math.pow(1 - close, 2) : 70 + 2030 * open;
  const ring = open < 0.98 || close > 0.02 ? 1 : 0;
  return (
    <>
      <AbsoluteFill style={{clipPath: `circle(${r}px at ${CLOCK[0]}px ${CLOCK[1]}px)`}}>
        <Firm />
      </AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <circle cx={CLOCK[0]} cy={CLOCK[1]} r={r} fill="none" stroke={YELLOW} strokeWidth={16} opacity={ring * Math.min(1, r / 160)} />
      </svg>
    </>
  );
};

const CUES: Cue[] = [
  [0.26, 'ding', 0.15], // all done
  [1.76, 'tick', 0.15], // laptop closes
  [5.92, 'thud', 0.12], // still feels wrong
  [8.92, 'chime', 0.18], // Part 14
  [12.5, 'ding', 0.15], // tasks done
  [18.02, 'tick', 0.18], [20.12, 'tick', 0.18], // +10, +20 minutes
  [22.68, 'ping', 0.15], // the pretend email
  [32.28, 'pop', 0.15], // Elsbach
  [41.84, 'coin', 0.15], // "committed"
  [50.5, 'thud', 0.12], // the hidden rule
  [61.04, 'whoosh', 0.4], // iris opens
  [76.9, 'tick', 0.15], // same reviews
  [78.42, 'thud', 0.15], // SAME stamp
  [78.75, 'whoosh', 0.4], // iris closes
  [81.64, 'pop', 0.15], // Pencavel
  [83.32, 'tick', 0.15], // the 50-hour line
  [105.54, 'ping', 0.2], // update sent
  [106.66, 'ding', 0.18], // thanks
  [115.02, 'chime', 0.18], // planned
  [118.4, 'whoosh', 0.25], // the door
  [119.84, 'chime', 0.28], // finishing
];
const MUSIC: [number, number][] = [[0, 0], [1.5, 0.12], [122.1, 0.12], [122.7, 0.28], [126.2, 0.28], [127, 0]];

export const FacetimeReel = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: blend(MOODS, t)}}>
      <Audio src={staticFile(VOICE)} />
      <Sfx cues={CUES} gain={1.5} />
      <Music src="music/curious-ambience.mp3" keys={MUSIC} loop />
      <Blobs t={t} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * (t / P14_SECONDS)})`}}>
        <Stage />
        <Iris />
        <Captions />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

````

## `src/boat.tsx`

````tsx
import type {ReactNode} from 'react';
import {BLUE, CORAL, CREAM, EndCard, Figure, GREEN, INK, Line, STAR, TEAL, YELLOW} from './kit';
import {Thumbnail} from './thumbnail';

// Office Psychology, Part 17: confidence over competence (Anderson, Brion, Moore & Kennedy 2012).
export const VOICE = 'voice/ElevenLabs_2026-11-24T07_18_40_Henry - Deep, Professional, and Soothing_pvc_s50_sim75_v4.mp3';
export const P17_SECONDS = 66;

export const MOODS: [number, string][] = [
  [0, '#D9F2EC'], [5.4, '#F7F1E5'], [8.6, '#FFE0EB'], [32.3, '#E2E7FF'], [39.1, '#EDE6FF'], [43.8, '#FDE4D6'], [48.2, '#FFF0C7'], [57.7, '#D9F2EC'], [61.8, '#F4EFE7'],
];

// Boat-local coordinates: x 0 = middle of the boat, y as on the frame.
export const DECK = 1130;
export const FLOOR_IN = 1422;
export const BUOY: [number, number] = [255, 1240];
const HULL = 'M -372 1130 L 320 1130 Q 372 1124 412 1088 Q 396 1330 262 1476 L -238 1476 Q -346 1440 -372 1130 Z';
const SHAFT = 1453; // propeller shaft height: gear -> shaft -> propeller hub all sit on this line
const HUB = -318;

export const Medal = () => (
  <g>
    <path d="M -20 -44 L 0 -8 L 20 -44" fill="none" stroke={CORAL} strokeWidth={11} strokeLinejoin="round" />
    <circle cy={14} r={27} fill={YELLOW} stroke={INK} strokeWidth={4} />
    <path d={STAR} fill={CREAM} transform="translate(0 14) scale(0.75)" />
  </g>
);
export const CaptainHat = () => (
  <g transform="translate(0 -276)">
    <path d="M -56 0 Q -78 -44 -34 -54 L 34 -54 Q 78 -44 56 0 Z" fill={CREAM} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -58 0 L 58 0 L 64 16 L -64 16 Z" fill={INK} />
    <path d={STAR} fill={YELLOW} transform="translate(0 -26) scale(0.8)" />
  </g>
);
export const Megaphone = () => (
  <g>
    <path d="M -16 -15 L 62 -46 L 62 46 L -16 15 Z" fill={CORAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-32} y={-16} width={20} height={32} rx={6} fill={CREAM} stroke={INK} strokeWidth={4} />
  </g>
);

// Behind the people on deck: funnel with smoke (puffs while the engine runs), stern flag and rope railing.
export const BoatBack = ({t, smoke}: {t: number; smoke: number}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = (t * 0.45 + i / 3) % 1;
      return <circle key={i} cx={-232 - 70 * k} cy={985 - 105 * k} r={14 + 24 * k} fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeOpacity={0.25} opacity={smoke * Math.min(1, k * 5) * (1 - k)} />;
    })}
    <path d="M -264 1000 L -200 1000 L -192 1118 L -272 1118 Z" fill={CORAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -267 1040 L -197 1040 L -195 1070 L -269 1070 Z" fill={CREAM} />
    <rect x={-274} y={986} width={84} height={20} rx={7} fill={INK} />
    <path d="M -352 1120 L -352 975" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d={`M -349 980 Q -322 ${972 + 5 * Math.sin(t * 3)} -292 ${988 + 5 * Math.sin(t * 3 + 1)} Q -322 ${1004 + 5 * Math.sin(t * 3)} -349 1020 Z`} fill={TEAL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-160, -60, 40, 140, 240, 335].map((x) => <path key={x} d={`M ${x} 1118 L ${x} 1058`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
    <path d="M -160 1064 Q -110 1082 -60 1064 Q -10 1082 40 1064 Q 90 1082 140 1064 Q 190 1082 240 1064 Q 288 1080 335 1064 Q 372 1066 400 1084" fill="none" stroke="#B98B5E" strokeWidth={6} />
  </g>
);

// closed: 0 = cutaway (you can see the engine room), 1 = planks hide the work.
export const Boat = ({t, closed, spin = 1, shine = 0, inside}: {t: number; closed: number; spin?: number; shine?: number; inside?: ReactNode}) => (
  <g>
    <defs><clipPath id="p17-hull"><path d={HULL} /></clipPath></defs>
    {/* propeller: hub centred on the shaft, blades sweep seen from the side */}
    <path d={`M -220 ${SHAFT} L ${HUB} ${SHAFT}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <path d={`M -220 ${SHAFT} L ${HUB} ${SHAFT}`} stroke="#8FA3C8" strokeWidth={11} strokeLinecap="round" />
    {[0, Math.PI / 2].map((o) => <ellipse key={o} cx={HUB - 8} cy={SHAFT} rx={10} ry={Math.max(8, 46 * Math.abs(Math.cos(t * 7 * spin + o)))} fill={YELLOW} stroke={INK} strokeWidth={4} />)}
    <path d={`M ${HUB - 24} ${SHAFT} Q ${HUB - 22} ${SHAFT - 13} ${HUB - 4} ${SHAFT - 13} L ${HUB + 8} ${SHAFT - 13} L ${HUB + 8} ${SHAFT + 13} L ${HUB - 4} ${SHAFT + 13} Q ${HUB - 22} ${SHAFT + 13} ${HUB - 24} ${SHAFT} Z`} fill="#8FA3C8" stroke={INK} strokeWidth={4} />
    {/* hull: navy, white stripe, coral below the waterline */}
    <path d={HULL} fill="#3F5F95" />
    <g clipPath="url(#p17-hull)">
      <rect x={-400} y={1130} width={830} height={20} fill={CREAM} />
      <rect x={-400} y={1440} width={830} height={50} fill={CORAL} />
      <rect x={-400} y={1434} width={830} height={7} fill={CREAM} />
      <path d="M 420 1080 Q 396 1330 262 1476 L 225 1476 Q 340 1330 356 1126 Z" fill={INK} opacity={0.12} />
    </g>
    <rect x={-275} y={1166} width={450} height={264} rx={26} fill={CREAM} />
    <rect x={-275} y={1166} width={450} height={264} rx={26} fill={YELLOW} opacity={0.35 * shine} />
    {inside}
    {/* shaft under the engine-room floor, from the gear to the stern */}
    <g opacity={1 - closed}>
      <path d={`M -45 ${SHAFT} L -262 ${SHAFT}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <path d={`M -45 ${SHAFT} L -262 ${SHAFT}`} stroke="#8FA3C8" strokeWidth={10} strokeLinecap="round" />
      <circle cx={-45} cy={SHAFT} r={15} fill="#8FA3C8" stroke={INK} strokeWidth={4} />
    </g>
    <rect x={-275} y={1166} width={450} height={264} rx={26} fill="none" stroke={INK} strokeWidth={5} />
    <g opacity={closed}>
      <rect x={-279} y={1162} width={458} height={272} rx={26} fill="#3F5F95" />
      <g clipPath="url(#p17-hull)">{[1225, 1300, 1375].map((y) => <path key={y} d={`M -400 ${y} L 420 ${y}`} stroke={INK} strokeWidth={4} opacity={0.2} />)}</g>
      {[-190, -50, 90].map((x) => <g key={x} transform={`translate(${x} 1262)`}><circle r={34} fill="#2B3566" stroke={INK} strokeWidth={5} /><circle r={28} fill="none" stroke={CREAM} strokeWidth={5} /><path d="M -14 -12 L 4 -20" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.5} /></g>)}
    </g>
    <path d={HULL} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -386 1125 L 322 1125 Q 376 1120 420 1080" fill="none" stroke={INK} strokeWidth={28} strokeLinecap="round" />
    <path d="M -386 1125 L 322 1125 Q 376 1120 420 1080" fill="none" stroke="#B98B5E" strokeWidth={18} strokeLinecap="round" />
    <g transform={`translate(${BUOY[0]} ${BUOY[1]})`}>
      <circle r={40} fill="none" stroke={INK} strokeWidth={30} />
      <circle r={40} fill="none" stroke={CREAM} strokeWidth={23} />
      <circle r={40} fill="none" stroke={CORAL} strokeWidth={23} strokeDasharray="31.4 31.4" />
    </g>
    {/* bow wash */}
    {[0, 1, 2].map((i) => <ellipse key={i} cx={268 + i * 24} cy={1440 + 6 * Math.sin(t * 4 + i)} rx={24 - i * 5} ry={9} fill="#FFFFFF" opacity={0.75} />)}
  </g>
);

export const Gear = ({t}: {t: number}) => (
  <g transform={`rotate(${t * 150})`}>
    {Array.from({length: 8}, (_, i) => <rect key={i} x={-9} y={-64} width={18} height={24} rx={4} fill="#8FA3C8" stroke={INK} strokeWidth={3} transform={`rotate(${i * 45})`} />)}
    <circle r={48} fill="#8FA3C8" stroke={INK} strokeWidth={5} />
    <circle r={13} fill={CREAM} stroke={INK} strokeWidth={4} />
    <circle cx={28} r={9} fill={CORAL} stroke={INK} strokeWidth={3} />
  </g>
);

export const Waves = ({t}: {t: number}) => (
  <g>
    <defs><linearGradient id="p17-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={BLUE} stopOpacity={0.22} /><stop offset="1" stopColor={BLUE} stopOpacity={0} /></linearGradient></defs>
    {[0, 1].map((k) => {
      const off = ((t * (40 + 25 * k)) % 240) + 240;
      const d = Array.from({length: 9}, (_, i) => `q 60 ${-26 + 8 * k} 120 0 t 120 0`).join(' ');
      return <path key={k} d={`M ${-off} ${1428 + k * 34 + 5 * Math.sin(t * 1.5 + k)} ${d} l 0 300 l -2160 0 Z`} fill="url(#p17-sea)" />;
    })}
  </g>
);

export const Pier = ({children}: {children?: ReactNode}) => (
  <g>
    {[40, 190].map((x) => <rect key={x} x={x} y={1260} width={26} height={230} rx={8} fill="#8A5A34" stroke={INK} strokeWidth={4} />)}
    <rect x={0} y={1240} width={420} height={34} rx={8} fill="#A9744A" stroke={INK} strokeWidth={5} />
    {children}
  </g>
);

export const Captions = () => (
  <>
    <Line y={265} size={54} weight={600} until={5.38} words={[['Ever', 0.00], ['watch', 0.24], ['the', 0.56], ['most', 0.74]]} />
    <Line y={349} size={54} weight={800} until={5.38} words={[['confident', 0.94, {color: INK, block: YELLOW}], ['person', 1.58], ['get', 2.00], ['promoted', 2.22, {color: CORAL}]]} />
    <Line y={433} size={54} weight={800} until={5.38} words={[['over', 2.62], ['the', 3.34], ['person', 3.48], ['actually', 3.84, {color: CREAM, block: TEAL}]]} />
    <Line y={517} size={64} weight={800} until={5.38} words={[['doing', 4.44], ['the', 4.70], ['work?', 4.86]]} />
    <Line y={290} size={66} weight={600} until={8.52} words={[['Office', 5.66], ['Psychology', 6.26]]} />
    <Line y={420} size={140} weight={800} until={8.52} words={[['Part', 7.38, {color: CREAM, block: INK}], ['17', 7.76, {color: CREAM, block: INK}]]} />
    <Line y={290} size={66} weight={800} until={10.08} words={[['It', 8.80], ['feels', 9.30], ['unfair,', 9.74, {color: CREAM, block: CORAL}]]} />
    <Line y={290} size={66} weight={600} until={12.92} words={[['but', 10.36], ['there\'s', 11.24], ['a', 11.46], ['reason', 11.58, {color: CREAM, block: BLUE}]]} />
    <Line y={388} size={62} weight={800} until={12.92} words={[['it', 11.96], ['keeps', 12.16], ['happening.', 12.38]]} />
    <Line y={265} size={58} weight={600} until={17.22} words={[['In', 13.20], ['2012,', 13.72, {color: CREAM, block: BLUE}], ['psychologist', 14.96]]} />
    <Line y={353} size={58} weight={800} until={17.22} words={[['Cameron', 15.52, {color: BLUE}], ['Anderson', 15.96, {color: BLUE}]]} />
    <Line y={441} size={74} weight={800} until={17.22} words={[['and', 16.44], ['his', 16.72], ['team', 16.90]]} />
    <Line y={265} size={58} weight={600} until={20.50} words={[['studied', 17.50], ['students', 17.94]]} />
    <Line y={353} size={58} weight={800} until={20.50} words={[['working', 18.38], ['in', 18.70], ['groups', 18.92]]} />
    <Line y={441} size={62} weight={800} until={20.50} words={[['for', 19.20], ['a', 19.44], ['whole', 19.58, {color: INK, block: YELLOW}], ['semester.', 19.84]]} />
    <Line y={265} size={58} weight={600} until={23.64} words={[['Some', 20.78], ['of', 21.24], ['them', 21.36], ['believed', 21.52]]} />
    <Line y={353} size={58} weight={800} until={23.64} words={[['they', 21.90], ['were', 22.10], ['better', 22.24, {color: INK, block: YELLOW}]]} />
    <Line y={441} size={62} weight={800} until={23.64} words={[['than', 22.56], ['they', 22.80], ['really', 22.94], ['were.', 23.18]]} />
    <Line y={290} size={66} weight={800} until={24.76} words={[['And', 23.92], ['their', 24.20], ['teammates?', 24.32]]} />
    <Line y={265} size={54} weight={600} until={29.10} words={[['They', 25.04], ['saw', 25.62], ['those', 25.88], ['people', 26.20]]} />
    <Line y={349} size={54} weight={800} until={29.10} words={[['as', 26.52], ['more', 26.78], ['skilled', 27.04, {color: CREAM, block: TEAL}]]} />
    <Line y={433} size={54} weight={800} until={29.10} words={[['and', 27.52], ['gave', 28.12], ['them', 28.34]]} />
    <Line y={517} size={64} weight={800} until={29.10} words={[['more', 28.52], ['influence,', 28.76, {color: CREAM, block: CORAL}]]} />
    <Line y={265} size={58} weight={600} until={32.24} words={[['even', 29.38], ['when', 30.14], ['their', 30.36]]} />
    <Line y={353} size={58} weight={800} until={32.24} words={[['actual', 30.52], ['work', 30.98]]} />
    <Line y={441} size={74} weight={800} until={32.24} words={[['wasn\'t', 31.38, {color: CORAL}], ['better.', 31.92]]} />
    <Line y={290} size={66} weight={600} until={34.04} words={[['Because', 32.52], ['in', 33.04]]} />
    <Line y={388} size={74} weight={800} until={34.04} words={[['a', 33.20], ['busy', 33.32], ['office,', 33.56]]} />
    <Line y={290} size={66} weight={600} until={36.20} words={[['people', 34.32], ['can\'t', 34.72, {color: CREAM, block: CORAL}], ['always', 35.06]]} />
    <Line y={388} size={74} weight={800} until={36.20} words={[['see', 35.34], ['your', 35.66], ['work,', 35.88]]} />
    <Line y={290} size={66} weight={600} until={39.00} words={[['but', 36.48], ['they', 36.82], ['can', 36.96], ['always', 37.36, {color: TEAL}]]} />
    <Line y={388} size={62} weight={800} until={39.00} words={[['see', 38.02], ['your', 38.34], ['confidence.', 38.50]]} />
    <Line y={265} size={58} weight={600} until={43.64} words={[['So', 39.28], ['the', 39.88], ['brain', 40.02], ['quietly', 40.38]]} />
    <Line y={353} size={58} weight={800} until={43.64} words={[['uses', 41.00], ['confidence', 41.38]]} />
    <Line y={441} size={56} weight={800} until={43.64} words={[['as', 41.96], ['a', 42.40], ['shortcut', 42.52, {color: INK, block: YELLOW}], ['for', 42.94], ['skill.', 43.24]]} />
    <Line y={265} size={58} weight={600} until={46.26} words={[['So', 43.92], ['the', 44.34], ['person', 44.48], ['who', 44.78]]} />
    <Line y={353} size={58} weight={800} until={46.26} words={[['speaks', 44.96], ['first', 45.26, {color: INK, block: YELLOW}]]} />
    <Line y={441} size={74} weight={800} until={46.26} words={[['in', 45.68], ['the', 45.86], ['meeting', 45.94]]} />
    <Line y={290} size={66} weight={600} until={48.02} words={[['often', 46.54], ['looks', 46.82], ['like', 47.28]]} />
    <Line y={388} size={74} weight={800} until={48.02} words={[['the', 47.48], ['expert.', 47.60, {color: CREAM, block: CORAL}]]} />
    <Line y={290} size={66} weight={800} until={49.42} words={[['Here\'s', 48.30], ['the', 48.82], ['good', 48.92, {color: CREAM, block: TEAL}], ['part.', 49.08]]} />
    <Line y={290} size={66} weight={600} until={51.62} words={[['Confidence', 49.70]]} />
    <Line y={388} size={74} weight={800} until={51.62} words={[['isn\'t', 50.34], ['fixed.', 50.84, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={600} until={53.96} words={[['Speak', 51.90], ['once', 52.18, {color: TEAL}], ['early', 52.62, {color: CREAM, block: TEAL}]]} />
    <Line y={388} size={62} weight={800} until={53.96} words={[['in', 52.96], ['every', 53.22], ['meeting.', 53.60]]} />
    <Line y={290} size={66} weight={600} until={57.58} words={[['Say,', 54.24], ['“I', 54.84, {color: CREAM, block: TEAL}], ['did', 55.14, {color: CREAM, block: TEAL}], ['this”', 55.36, {color: CREAM, block: TEAL}]]} />
    <Line y={388} size={56} weight={800} until={57.58} words={[['not', 55.92], ['“we', 56.20], ['tried', 56.60], ['something.”', 56.94]]} />
    <Line y={290} size={66} weight={600} until={59.88} words={[['Your', 57.86], ['work', 58.16], ['deserves', 58.54]]} />
    <Line y={388} size={74} weight={800} until={59.88} words={[['to', 58.92], ['be', 59.36], ['seen.', 59.50, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={800} until={61.60} words={[['This', 60.16], ['is', 60.76], ['a', 61.00], ['series.', 61.12, {color: CREAM, block: INK}]]} />
    <EndCard follow={62.03} tail={[['so', 62.88], ['you', 63.10], ['don\'t', 63.24], ['miss', 63.54], ['the', 63.74], ['next', 63.88], ['part.', 64.06, {color: CREAM, block: GREEN}]]} />
  </>
);

const ThumbArt = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform="translate(540 203) scale(0.86)">
      <BoatBack t={1} smoke={1} />
      <g transform="translate(60 1112) scale(0.68) translate(0 -146)">
        <Figure who="other" shirt={YELLOW} hair="#6B4A2E" look={0.8} brow={-0.3} hands={[[-92, -24], [60, -192]]}><CaptainHat /><g transform="translate(-30 -92) scale(1)"><Medal /></g><g transform="translate(86 -196)"><Megaphone /></g></Figure>
      </g>
      <Boat t={0.1} closed={0} inside={<>
        <path d="M -45 1330 L -45 1430" stroke="#8FA3C8" strokeWidth={14} /><g transform="translate(-45 1330)"><Gear t={0.1} /></g>
        <g transform="translate(-150 1425) scale(0.58) translate(0 -146)"><Figure mood="unsure" brow={1} look={0.6} hands={[[150, -70], [170, -20]]}><path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform="translate(72 -262) scale(1.6)" /></Figure></g>
      </>} />
    </g>
    <g transform="translate(0 10)"><Waves t={1} /></g>
    <rect y={1545} width={1080} height={375} fill="#FFF0C7" />
  </svg>
);

export const P17Thumbnail = () => (
  <Thumbnail tag="OFFICE PSYCHOLOGY · PART 17" lines={[['Why confidence'], ['gets the'], ['promotion', true]]} footer="Your work deserves to be seen." bg="#FFF0C7" logo="icons/whyvine-logo.png" art={<ThumbArt />} />
);

````

## `src/boat-reel.tsx`

````tsx
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {acting, blend, Blobs, BLUE, Bubble, CORAL, CREAM, Cue, Ease, Figure, Hand, INK, Music, prog, Sfx, span, SPARK, STAR, T, TEAL, useT, YELLOW} from './kit';
import {Boat, BoatBack, BUOY, CaptainHat, Captions, DECK, FLOOR_IN, Gear, Medal, Megaphone, MOODS, P17_SECONDS, Pier, VOICE, Waves} from './boat';

// Office Psychology Part 17: confidence over competence.
// The world: one boat. A coworker with a megaphone stands on deck; you turn the engine inside the hull; the manager on the
// pier only sees the deck. The 2012 study opens through an iris out of the lifebuoy. At the end you climb up, speak, and the hull opens.

const mixN = (a: number, b: number, k: number) => a + (b - a) * k;
const mixH = (a: Hand, b: Hand, k: number): Hand => [mixN(a[0], b[0], k), mixN(a[1], b[1], k)];
const Drop = ({t, on}: {t: number; on: number}) => <path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform={`translate(72 ${-266 + 18 * ((t * 0.8) % 1)}) scale(1.5)`} opacity={on} />;
const Brain = () => (
  <g>
    <path d="M 0 -44 Q -24 -58 -42 -36 Q -68 -24 -56 4 Q -60 34 -30 38 Q -10 52 0 38 Q 10 52 30 38 Q 60 34 56 4 Q 68 -24 42 -36 Q 24 -58 0 -44 Z" fill="#FF9DB5" stroke={INK} strokeWidth={5} />
    <path d="M 0 -42 L 0 36 M -40 -14 q 16 -8 22 8 M 40 -14 q -16 -8 -22 8" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
  </g>
);

// The pier (and the manager) is on screen only for the manager's beats; the boat makes room for it.
const pierAt = (t: number) => Math.max(1 - prog(t, 5.2, 6.4), span(t, 33.2, 48.0, 0.9), prog(t, 50.6, 51.7));
const boatX = (t: number) => 540 - 115 * pierAt(t);

const Stage = () => {
  const t = useT();
  const {pose, blinkOf, talking, nodding, breathe} = acting(t);
  const on = 1 - prog(t, 61.6, 62.0);
  const pier = pierAt(t);
  const bx = boatX(t);
  const bob = Math.sin(t * 1.6) * 7;
  const roll = Math.sin(t * 1.3) * 0.8 - 2.6 * span(t, 9.3, 12.9, 0.6);

  // you
  const up = prog(t, 49.0, 50.3);
  const climbing = t > 49.0 && t < 50.0;
  const k = mixN(0.58, 0.7, up);
  const youY = mixN(FLOOR_IN, DECK - 14, up);
  const youX = mixN(-140, -50, up);
  const a = t * 150 * (Math.PI / 180);
  const crank = 1 - Math.max(span(t, 5.8, 8.6, 0.4), span(t, 9.6, 12.9, 0.4), prog(t, 48.2, 48.8));
  const handOnGear = (o: number): Hand => [(95 + 28 * Math.cos(a) + o) / 0.58, (-11 + 28 * Math.sin(a)) / 0.58];
  const tired = span(t, 3.4, 8.6, 0.3) + span(t, 9.3, 13.2, 0.3) + span(t, 34.3, 48.0, 0.4);
  const speak = Math.max(span(t, 51.9, 53.9, 0.25), span(t, 54.8, 56.0, 0.2));
  const win = prog(t, 58.9, 59.4);
  const wave = prog(t, 60.2, 60.6);
  const w = Math.sin(t * 12) * 12;
  let L: Hand = [-92, -24];
  let R: Hand = [92, -24];
  L = mixH(L, handOnGear(-14), crank); R = mixH(R, handOnGear(6), crank);
  R = mixH(R, [40, -186], span(t, 9.6, 12.9, 0.4)); // chin in hand, unfair
  if (climbing) { L = [-60, -200 + Math.sin(t * 14) * 50]; R = [60, -200 - Math.sin(t * 14) * 50]; }
  R = mixH(R, [112, -180], speak);
  L = mixH(L, [-20, -90], span(t, 54.8, 57.6, 0.3)); // hand on chest: "I"
  R = mixH(R, [100, -240 + w], wave);

  // the captain
  const capX = mixN(60, 170, up);
  const shout = Math.max(span(t, 0.9, 3.0, 0.3), span(t, 36.9, 39.0, 0.3), span(t, 44.7, 48.0, 0.3), span(t, 10.4, 12.9, 0.3));
  const medalFly = prog(t, 2.2, 3.1);
  const proud = Math.max(span(t, 3.0, 8.6, 0.3), span(t, 46.2, 48.0, 0.3));
  const clap = span(t, 58.9, 60.2, 0.3);
  let cL: Hand = [-92, -24];
  let cR: Hand = mixH([92, -24], [74, -192], shout);
  cL = mixH(cL, [-40, -60], proud * (1 - shout));
  cR = mixH(cR, [56, -246], Math.max(span(t, 40.4, 42.2, 0.3), span(t, 33.6, 34.8, 0.3), span(t, 48.2, 49.1, 0.2))); // salute
  cL = mixH(cL, [-60, -60], span(t, 42.4, 44.4, 0.3)); cR = mixH(cR, [60, -60], span(t, 42.4, 44.4, 0.3)); // hands on hips
  cR = mixH(cR, [-18 + 14 * Math.sin(t * 16), -90], clap); cL = mixH(cL, [-50 - 14 * Math.sin(t * 16), -90], clap);
  cR = mixH(cR, [100, -230 - w], wave);

  // the manager
  const bossClap = Math.max(span(t, 3.0, 4.8, 0.3), span(t, 46.2, 47.9, 0.3), span(t, 59.4, 60.3, 0.3));
  const seeing = span(t, 36.4, 38.9, 0.3);
  const blind = span(t, 34.7, 36.2, 0.3);
  let bL: Hand = mixH([-92, -24], [-110, -130], Math.max(span(t, 1.8, 2.6, 0.3), span(t, 58.4, 59.2, 0.3)));
  let bR: Hand = [92, -24];
  bL = mixH(bL, [-20 - 14 * Math.sin(t * 15), -90], bossClap); bR = mixH(bR, [20 + 14 * Math.sin(t * 15), -90], bossClap);
  bR = mixH(bR, [30, -186], Math.max(span(t, 40.0, 43.6, 0.3), span(t, 52.0, 54, 0.3)));
  bR = mixH(bR, [100, -230 + w], wave);

  const closed = span(t, 33.4, 57.9, 0.7);
  const medal2 = prog(t, 58.9, 59.7);
  const deckY = DECK - 16;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g opacity={on}>
        {/* pier and manager */}
        <g transform={`translate(${850 + 320 * (1 - pier)} 0)`}>
          <Pier>
            <g transform={`translate(105 1240) scale(0.7) translate(0 -146) scale(1 ${breathe(2)})`}>
              <Figure who="boss" look={pose([[0, 8, -0.8], [33.2, 48, -0.8], [50.6, 62, -0.8]])} blink={blinkOf(2)} brow={0.5 * blind} raise={pose([[0.9, 3.4, 0.5], [36.9, 38.9, 0.8], [46.2, 47.6, 0.6], [52.0, 53.6, 1], [58.4, 60.2, 1]])} tilt={pose([[34.7, 36.2, 5], [40, 43.6, -4]])} nod={nodding([[1.2, 3.2, 4], [45.2, 47.8, 4], [55.2, 57.4, 5]])} talk={talking([[2.6, 3.2, 0.5], [59.4, 60.0, 0.7]])} mood={blind > 0.5 ? 'flat' : 'happy'} hands={[bL, bR]} />
            </g>
          </Pier>
        </g>

        {/* the boat */}
        <g transform={`translate(${bx} ${bob}) rotate(${roll} 0 1300)`}>
          {/* rays behind the confident one */}
          <g opacity={Math.max(seeing, 0.8 * proud) * 0.7} transform={`translate(${capX} 960) rotate(${t * 12})`}>
            {Array.from({length: 12}, (_, i) => <path key={i} d="M 0 0 L -14 -175 L 14 -175 Z" fill={YELLOW} opacity={0.5} transform={`rotate(${i * 30})`} />)}
          </g>
          <g opacity={win * 0.7} transform={`translate(-50 960) rotate(${t * 12})`}>
            {Array.from({length: 12}, (_, i) => <path key={i} d="M 0 0 L -14 -175 L 14 -175 Z" fill={YELLOW} opacity={0.5} transform={`rotate(${i * 30})`} />)}
          </g>
          <BoatBack t={t} smoke={crank > 0.5 || t > 58 ? 1 : crank} />
          {/* captain */}
          <g transform={`translate(${capX} ${deckY}) scale(0.7) translate(0 -146) scale(1 ${breathe(1)})`}>
            <Figure who="other" shirt={YELLOW} hair="#6B4A2E" swing={t > 49.2 && t < 50.2 ? Math.sin(t * 11) * 16 : 0} look={pose([[0, 9, 0.8], [9.4, 13, 0.6], [33.2, 48.0, 0.8], [48.8, 59, -0.8]])} blink={blinkOf(0.9)} brow={-0.25} raise={pose([[2.4, 3.4, 0.8], [49.4, 50.6, 1], [52, 53, 0.8]])} tilt={pose([[3.2, 4.8, -5], [6.2, 8.2, 4], [46.2, 48, -5]]) + 3 * shout * Math.sin(t * 4)} nod={nodding([[55.2, 57.2, 4]])} talk={talking([[1.0, 2.9, 1], [10.5, 12.8, 0.9], [37, 38.9, 1], [44.8, 47.6, 1]])} hands={[cL, cR]}>
              <CaptainHat />
              {[0, 1, 2].map((i) => {
                const s = i === 0 ? (medalFly >= 0.98 ? 1 : 0) : prog(t, 10.6 + i * 0.7, 10.9 + i * 0.7);
                return s > 0.01 ? <g key={i} transform={`translate(${-40 + i * 34} -96) scale(${0.72 * s})`}><Medal /></g> : null;
              })}
              <g opacity={shout} transform={`translate(98 -196) rotate(${-6 + 3 * Math.sin(t * 9)})`}><Megaphone /></g>
            </Figure>
          </g>
          {/* sound lines from the megaphone */}
          {[0, 1, 2].map((i) => <path key={i} d={`M 0 ${-26 - i * 16} Q ${18 + i * 6} 0 0 ${26 + i * 16}`} fill="none" stroke={CORAL} strokeWidth={6} strokeLinecap="round" transform={`translate(${capX + 130 + i * 24} 892)`} opacity={shout * (0.3 + 0.7 * Math.abs(Math.sin(t * 5 - i)))} />)}
          {/* medals fly from the manager */}
          {medalFly > 0.01 && medalFly < 0.98 && <g transform={`translate(${mixN(430, capX - 28, medalFly)} ${mixN(1030, 945, medalFly) - 90 * Math.sin(Math.PI * medalFly)}) scale(0.8)`}><Medal /></g>}

          {/* you on deck are drawn behind the rail; below deck inside the hull */}
          {up > 0.5 && (
            <g transform={`translate(${youX} ${youY}) scale(${k}) translate(0 -146) scale(1 ${breathe(0)})`}>
              <Figure look={pose([[50.2, 51.6, 0.6], [51.8, 61, 0.9]])} blink={blinkOf(0)} brow={0.3 * pose([[50.2, 51.9, 1]])} raise={pose([[50.2, 51.4, 0.6], [58.9, 59.8, 1]])} nod={nodding([[55.2, 56, 4]])} tilt={pose([[50.4, 51.6, -4], [56.2, 57.6, 5]])} talk={talking([[51.9, 53.5, 0.9], [54.8, 55.7, 0.9]])} mood={t < 51.4 ? 'flat' : 'happy'} hands={[L, R]}>
                {medal2 >= 0.98 && <g transform="translate(-10 -96) scale(0.85)"><Medal /></g>}
              </Figure>
            </g>
          )}
          {medal2 > 0.01 && medal2 < 0.98 && <g transform={`translate(${mixN(430, -57, medal2)} ${mixN(1030, 945, medal2) - 130 * Math.sin(Math.PI * medal2)}) scale(0.85)`}><Medal /></g>}
          <Boat t={t} closed={closed} spin={crank > 0.5 || t > 49 ? 1 : 0} shine={prog(t, 58.2, 59)} inside={
            <>
              <path d="M -45 1330 L -45 1430" stroke={INK} strokeWidth={20} /><path d="M -45 1330 L -45 1430" stroke="#8FA3C8" strokeWidth={12} />
              <g transform="translate(-45 1330)"><Gear t={crank > 0.5 || t > 49 ? t : 0} /></g>
              {/* ladder to the hatch */}
              <path d="M 70 1166 L 70 1430 M 126 1166 L 126 1430" stroke="#8A5A34" strokeWidth={9} />
              {[1200, 1250, 1300, 1350, 1400].map((y) => <path key={y} d={`M 70 ${y} L 126 ${y}`} stroke="#8A5A34" strokeWidth={7} />)}
              {up <= 0.5 && (
                <g transform={`translate(${youX} ${youY}) scale(${k}) translate(0 -146) scale(1 ${breathe(0)})`}>
                  <Figure look={crank > 0.5 ? 0.7 : 0.2} blink={blinkOf(0)} brow={0.9 * Math.min(1, tired)} raise={pose([[2.4, 3.3, 0.8], [48.9, 49.6, 0.8]])} nod={4 * crank * Math.sin(a) - 8 * span(t, 5.9, 8.4, 0.4)} tilt={pose([[6, 8.4, -6], [9.8, 12.8, 6]])} mood={tired > 0.3 ? 'unsure' : 'flat'} hands={[L, R]}>
                    <Drop t={t} on={Math.max(span(t, 0.2, 5.4, 0.3), span(t, 32.6, 34, 0.3))} />
                  </Figure>
                </g>
              )}
            </>
          } />
          {/* your work shines out when the hull opens */}
          {Array.from({length: 6}, (_, i) => { const s = prog(t, 58.4 + i * 0.12, 58.8 + i * 0.12); return s > 0.01 ? <path key={i} d={SPARK} fill={YELLOW} stroke={INK} strokeWidth={1.5} transform={`translate(${[-235, -170, -10, 30, 150, 148][i]} ${[1220, 1400, 1225, 1405, 1205, 1410][i] + Math.sin(t * 3 + i) * 6}) scale(${s})`} /> : null; })}
          {/* busy office: tags fly past on deck */}
          <Ease x={-50} y={1368} on={span(t, 34.4, 36.3, 0.3)}><T s={96} c={CREAM}>?</T></Ease>
          {/* expert flag */}
          <Ease x={capX} y={728} on={span(t, 46.3, 48.1, 0.3)}><rect x={-100} y={-28} width={200} height={56} rx={14} fill={INK} /><T s={32} c={YELLOW}>EXPERT</T></Ease>
          <Ease x={capX} y={712} on={span(t, 45.2, 46.3, 0.25)}><circle r={46} fill={YELLOW} stroke={INK} strokeWidth={4} /><T s={36}>1st</T></Ease>
          {/* what you say */}
          <Ease x={-80} y={712} on={span(t, 52.1, 53.9, 0.25)}><Bubble w={300} h={84} tail={1}><T s={34}>Quick update!</T></Bubble></Ease>
          <Ease x={-130} y={712} on={span(t, 54.84, 58.2, 0.25)}><Bubble w={260} h={88} fill={TEAL} tail={1}><T s={40} c={CREAM}>I did this</T></Bubble></Ease>
          <Ease x={190} y={690} on={span(t, 56.2, 57.9, 0.25)}><Bubble w={320} h={76} fill="#E6E6EC"><T s={28} c="#7C7C8A">we tried something</T><path d="M -140 0 L 140 0" stroke={CORAL} strokeWidth={7} strokeLinecap="round" strokeDasharray={280} strokeDashoffset={280 * (1 - prog(t, 56.7, 57.1))} /></Bubble></Ease>
          {/* confidence dial: not fixed */}
          <Ease x={-50} y={720} on={span(t, 49.9, 51.9, 0.3)}>
            <path d="M -80 30 A 80 80 0 0 1 80 30" fill={CREAM} stroke={INK} strokeWidth={5} />
            <path d="M -62 30 A 62 62 0 0 1 62 30" fill="none" stroke={TEAL} strokeWidth={18} strokeDasharray={195} strokeDashoffset={195 * (1 - (0.15 + 0.7 * prog(t, 50.3, 51.5)))} />
            <path d="M 0 30 L 0 -32" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-63 + 126 * prog(t, 50.3, 51.5)} 0 30)`} />
            <rect x={-92} y={28} width={184} height={8} rx={4} fill={INK} />
          </Ease>
          {/* unfair: a thought inside the hull */}
          <Ease x={75} y={1225} on={span(t, 9.7, 12.9, 0.3)}><Bubble w={150} h={74}><T s={28} c={CORAL}>unfair!</T></Bubble></Ease>
        </g>
        <Waves t={t} />

        {/* the manager's gaze */}
        <path d={`M 900 1080 Q 720 1050 ${bx + 34} 1168`} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" opacity={blind} />
        <Ease x={bx + 20} y={1200} on={blind} s={0.8}><circle r={34} fill={CORAL} stroke={INK} strokeWidth={4} /><path d="M -13 -13 L 13 13 M 13 -13 L -13 13" stroke={CREAM} strokeWidth={8} strokeLinecap="round" /></Ease>
        <path d={`M 900 1055 Q 800 960 ${bx + capX + 75} 1000`} fill="none" stroke={TEAL} strokeWidth={7} strokeDasharray="4 16" strokeDashoffset={-t * 30} strokeLinecap="round" opacity={Math.max(span(t, 37.4, 39.0, 0.3), span(t, 46.2, 47.9, 0.3))} />
        {/* the shortcut */}
        <Ease x={800} y={665} on={span(t, 40.0, 43.7, 0.35)}>
          <rect x={-235} y={-115} width={470} height={215} rx={50} fill={CREAM} stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={130 + i * 8} cy={122 + i * 34} r={11 - i * 3} fill={CREAM} stroke={INK} strokeWidth={4} />)}
          <path d="M -140 30 C -110 110 -50 -20 -10 60 C 30 120 70 10 130 40" fill="none" stroke="#B9B9C6" strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
          <path d="M -140 10 L 125 10" stroke={CORAL} strokeWidth={9} strokeLinecap="round" strokeDasharray={265} strokeDashoffset={265 * (1 - prog(t, 41.4, 42.4))} />
          <g transform="translate(0 -62)"><T s={28} c={CORAL}>{t > 41.4 ? 'confidence' : ''}</T></g>
          <g transform="translate(175 14)"><path d={STAR} fill={YELLOW} stroke={INK} strokeWidth={2.5} transform="scale(1.7)" /></g>
          <g transform="translate(175 66)"><T s={24}>skill?</T></g>
          <g transform={`translate(${-165 + 260 * prog(t, 41.4, 42.8)} ${8 - 10 * Math.abs(Math.sin(t * 9)) * span(t, 41.4, 42.6, 0.1)}) scale(0.62)`}><Brain /></g>
        </Ease>
      </g>
    </svg>
  );
};

/* ---------- 2012: the student groups ---------- */

const Study = () => {
  const t = useT();
  const {pose, blinkOf, talking, nodding} = acting(t);
  const puff = span(t, 21.3, 29.7, 0.6);
  const real = span(t, 22.9, 24.0, 0.3);
  const admire = span(t, 25.6, 30.0, 0.4);
  const flip = Math.min(16, 1 + Math.floor(Math.max(0, t - 18.4) * 11));
  const cards = prog(t, 30.1, 30.6);
  const X = [215, 540, 865];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect width={1080} height={1920} fill="#EFE6D2" />
      <rect y={1444} width={1080} height={5} fill={INK} opacity={0.12} />
      <Ease x={540} y={850} on={span(t, 15.5, 17.3, 0.35)}>
        <rect x={-320} y={-64} width={640} height={128} rx={20} fill={CREAM} stroke={INK} strokeWidth={5} />
        <g transform="translate(0 -16)"><T s={42}>Cameron Anderson</T></g><g transform="translate(0 32)"><T s={26}>and his team · 2012</T></g>
      </Ease>
      <Ease x={540} y={845} on={span(t, 18.4, 20.9, 0.3)}>
        <rect x={-105} y={-80} width={210} height={160} rx={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><rect x={-105} y={-80} width={210} height={46} rx={16} fill={CORAL} /><g transform="translate(0 22)"><T s={42}>{`week ${flip}`}</T></g>
      </Ease>
      {/* the size they believe they are */}
      <defs><clipPath id="p17-table"><rect x={0} y={0} width={1080} height={1302} /></clipPath></defs>
      <g clipPath="url(#p17-table)"><g opacity={puff * 0.6} transform={`translate(540 ${1104 + 224 * (0.9 + 0.5 * puff)}) scale(${0.9 + 0.5 * puff + 0.02 * Math.sin(t * 2)})`}>
        <path d="M -90 0 L -90 -92 Q -90 -168 -34 -172 A 64 64 0 1 1 34 -172 Q 90 -168 90 -92 L 90 0 Z" fill={YELLOW} stroke={INK} strokeWidth={4} strokeDasharray="12 10" />
      </g></g>
      {X.map((x, i) => {
        const mid = i === 1;
        return (
          <g key={x} transform={`translate(${x} 1300) scale(0.9)`}>
            <Figure who={i === 2 ? 'crush' : 'other'} shirt={['#B9A6F0', YELLOW, CORAL][i]} hair={['#16161D', '#6B4A2E', '#3B2A20'][i]}
              look={mid ? 0.3 * Math.sin(t * 1.4) : (i ? -0.9 : 0.9) * Math.max(admire, 0.4)} blink={blinkOf(i * 1.1)} brow={mid ? -0.25 * puff : 0} raise={mid ? 0 : pose([[24.2, 29.8, 0.8], [31.0, 31.9, 0.6]])} tilt={mid ? pose([[21.6, 24, -5], [27, 29.6, 4]]) : pose([[24.3, 26, i ? -5 : 5]])}
              nod={(mid ? 0 : nodding([[26.4, 28.8, 4]])) + (t < 21 ? 4 + 3 * Math.sin(t * 2 + i) : 0)} talk={mid ? talking([[21.4, 23.2, 0.8], [26.4, 28.8, 0.8]]) : talking([[18.6, 20.4, 0.4]])} mood={real > 0.5 && mid ? 'flat' : 'happy'}
              hands={mid ? [mixH([-70, -40], [-40, -100], puff), mixH([70, -40], [112, -200], span(t, 26.4, 29.4, 0.4))] : [[-60 + 8 * Math.sin(t * 6 + i), -30], mixH([60, -30], [i ? -110 : 110, -110], span(t, 28.2, 30, 0.3))]}
            />
          </g>
        );
      })}
      <rect x={60} y={1300} width={960} height={30} rx={10} fill={INK} /><rect x={110} y={1330} width={22} height={116} fill={INK} /><rect x={948} y={1330} width={22} height={116} fill={INK} />
      {X.map((x, i) => <g key={x} opacity={1 - cards} transform={`translate(${x} 1298)`}><path d="M -54 0 L -54 -36 L 0 -24 L 54 -36 L 54 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>)}
      <Ease x={540} y={860} on={span(t, 21.5, 24.1, 0.3)}><Bubble w={330} h={88} tail={-1}><T s={36}>{t > 22.9 ? 'really…?' : "I'm the best!"}</T></Bubble></Ease>
      {/* teammates' view: stars; then influence tokens */}
      {[0, 1, 2, 3, 4].map((i) => <Ease key={i} x={420 + i * 60} y={875} on={span(t, 26.4 + i * 0.12, 28.2, 0.25)}><path d={STAR} fill={YELLOW} stroke={INK} strokeWidth={2.5} transform="scale(1.4)" /></Ease>)}
      {[0, 1, 2, 3].map((i) => { const p = prog(t, 28.5 + i * 0.22, 29.4 + i * 0.22); const x0 = i % 2 ? 865 : 215; return p > 0.01 && t < 30.2 ? <g key={i} transform={`translate(${mixN(x0, 420 + i * 80, p)} ${mixN(1000, 870, p) - 60 * Math.sin(Math.PI * p)})`} opacity={1 - prog(t, 29.9, 30.2)}><circle r={36} fill={TEAL} stroke={INK} strokeWidth={4} /><path d="M 0 16 L 0 -14 M -12 -2 L 0 -16 L 12 -2" fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></g> : null; })}
      {/* the actual work: the same */}
      {X.map((x, i) => <Ease key={x} x={x} y={930} on={prog(t, 30.1 + i * 0.2, 30.5 + i * 0.2)} s={0.9}><rect x={-58} y={-70} width={116} height={140} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><path d="M -36 -44 L 36 -44 M -36 -26 L 20 -26" stroke={INK} strokeWidth={5} opacity={0.4} strokeLinecap="round" /><g transform="translate(0 24)"><T s={56} c={BLUE}>B</T></g></Ease>)}
      {[378, 702].map((x) => <Ease key={x} x={x} y={930} on={prog(t, 31.2, 31.5)}><T s={60}>=</T></Ease>)}
    </svg>
  );
};

const Iris = () => {
  const t = useT();
  const open = prog(t, 13.1, 14.2);
  const close = prog(t, 32.2, 32.85);
  if (open <= 0 || close >= 1) return null;
  const r = close > 0 ? 40 + 2060 * Math.pow(1 - close, 2) : 40 + 2060 * open;
  const [cx, cy] = [boatX(t) + BUOY[0], BUOY[1] + Math.sin(t * 1.6) * 7];
  const o = close > 0 ? 1 - prog(t, 32.55, 32.85) : 1;
  return (
    <>
      <AbsoluteFill style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`, opacity: o}}><Study /></AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={YELLOW} strokeWidth={16} opacity={(open < 0.98 || close > 0.02 ? 1 : 0) * Math.min(1, r / 160) * o} />
      </svg>
    </>
  );
};

const CUES: Cue[] = [
  [2.3, 'coin', 0.18], // the medal
  [3.9, 'lever', 0.15], // you, cranking
  [7.76, 'chime', 0.18],
  [9.4, 'thud', 0.13], // unfair
  [11.3, 'coin', 0.12], [12.0, 'coin', 0.12],
  [13.1, 'whoosh', 0.4],
  [15.5, 'pop', 0.15],
  [21.6, 'pop', 0.15],
  [28.6, 'coin', 0.15],
  [30.3, 'tick', 0.15], // same work
  [32.2, 'whoosh', 0.4],
  [34.8, 'thud', 0.13], // can't see
  [37.4, 'ding', 0.15],
  [41.4, 'whoosh', 0.2], // shortcut
  [46.4, 'pop', 0.16], // expert
  [49.1, 'chime', 0.18],
  [52.1, 'pop', 0.16],
  [54.84, 'ding', 0.18],
  [58.1, 'whoosh', 0.25], // the hull opens
  [59.4, 'chime', 0.28],
];
const MUSIC: [number, number][] = [[0, 0], [1.5, 0.12], [61.4, 0.12], [62, 0.16], [64.6, 0.28], [65.3, 0.28], [66, 0]];

export const BoatReel = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: blend(MOODS, t)}}>
      <Audio src={staticFile(VOICE)} />
      <Sfx cues={CUES} gain={1.5} />
      <Music src="music/curious-ambience.mp3" keys={MUSIC} />
      <Blobs t={t} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * (t / P17_SECONDS)})`}}>
        <Stage />
        <Iris />
        <Captions />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

````

## `src/rosy.tsx`

````tsx
import type {ReactNode} from 'react';
import {BLUE, CORAL, CREAM, EndCard, Figure, GREEN, HEART, INK, Line, T, TEAL, YELLOW} from './kit';
import {Thumbnail} from './thumbnail';

// Office Psychology, Part 16: rosy retrospection (Mitchell, Thompson, Peterson & Cronk 1997).
export const VOICE = 'voice/ElevenLabs_2026-11-24T07_05_12_Henry - Deep, Professional, and Soothing_pvc_s50_sim75_v4.mp3';
export const P16_SECONDS = 67;

export const MOODS: [number, string][] = [
  [0, '#FFF0C7'], [4.4, '#E2E7FF'], [11.5, '#FFE0EB'], [16.5, '#F7F1E5'], [37.1, '#FFE0EB'], [45.3, '#EDE6FF'], [52.3, '#FDE4D6'], [56.7, '#D9F2EC'], [63.2, '#F4EFE7'],
];

export const TORSO = 1300;
export const FEET = TORSO + 146;
export const ME = 270;
export const GLOBE: [number, number] = [730, 1030];
export const R = 250;
export const ROSE = '#FF9DB5';

// The snow globe holding the old office. Origin = centre of the glass; children are clipped to it. rosy: 0..1.
export const Globe = ({rosy, snow, plaque, children}: {rosy: number; snow: number; plaque?: ReactNode; children?: ReactNode}) => (
  <g>
    <defs><clipPath id="p16-globe"><circle r={R} /></clipPath></defs>
    <path d="M -40 330 L 40 330 L 62 416 L -62 416 Z" fill="#8A5A34" />
    <path d="M -175 200 L 175 200 L 205 300 L -205 300 Z" fill="#A67C52" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-225} y={296} width={450} height={36} rx={14} fill="#8A5A34" stroke={INK} strokeWidth={6} />
    <circle r={R} fill="#DDEBF5" />
    <circle r={R} fill="#FFD9E2" opacity={rosy} />
    <g clipPath="url(#p16-globe)">
      <rect x={-R} y={130} width={2 * R} height={200} fill={INK} opacity={0.1} />
      {children}
      {Array.from({length: 22}, (_, i) => {
        const y = ((i * 71 + snow * (40 + (i % 5) * 14)) % 500) - 250;
        return <circle key={i} cx={((i * 137) % 480) - 240 + Math.sin(snow + i) * 12} cy={y} r={3 + (i % 3)} fill={i % 2 && rosy > 0.5 ? YELLOW : '#FFFFFF'} opacity={0.75} />;
      })}
    </g>
    <circle r={R} fill="none" stroke={INK} strokeWidth={7} />
    <path d="M -205 -70 A 215 215 0 0 1 -100 -190" fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.8} />
    <g transform="translate(0 250)">
      <rect x={-105} y={-28} width={210} height={56} rx={10} fill={YELLOW} stroke={INK} strokeWidth={4} />
      {plaque}
    </g>
  </g>
);

export const Glasses = ({on}: {on: number}) => (
  <g opacity={on} transform={`translate(0 ${-216 - 50 * (1 - on)})`}>
    {[-1, 1].map((s) => <circle key={s} cx={s * 24} r={21} fill={ROSE} fillOpacity={0.55} stroke={CORAL} strokeWidth={5} />)}
    <path d="M -4 -2 Q 0 -6 4 -2 M -45 -4 L -56 -8 M 45 -4 L 56 -8" stroke={CORAL} strokeWidth={5} fill="none" />
  </g>
);

export const Captions = () => (
  <>
    <Line y={290} size={66} weight={600} until={2.05} words={[["You", 0.00], ["couldn't", 0.20], ["wait", 0.62]]} />
    <Line y={388} size={66} weight={800} until={2.05} words={[["to", 1.02], ["leave", 1.22, {color: INK, block: YELLOW}], ["that", 1.42], ["job.", 1.62]]} />
    <Line y={290} size={66} weight={600} until={4.31} words={[["So", 2.20], ["why", 2.84], ["do", 3.38], ["you", 3.48]]} />
    <Line y={388} size={76} weight={800} until={4.31} words={[["miss", 3.58, {color: CREAM, block: CORAL}], ["it", 3.78], ["now?", 3.88]]} />
    <Line y={290} size={66} weight={600} until={6.67} words={[["The", 4.46], ["deadlines", 5.02]]} />
    <Line y={388} size={76} weight={800} until={6.67} words={[["were", 5.44], ["crazy.", 5.74, {color: CORAL}]]} />
    <Line y={290} size={66} weight={600} until={8.47} words={[["The", 6.82], ["manager", 7.10]]} />
    <Line y={388} size={76} weight={800} until={8.47} words={[["was", 7.48], ["difficult.", 7.76, {color: CORAL}]]} />
    <Line y={290} size={66} weight={600} until={11.31} words={[["You", 8.62], ["complained", 9.04]]} />
    <Line y={388} size={66} weight={800} until={11.31} words={[["every", 9.52, {color: INK, block: YELLOW}], ["single", 10.12], ["day.", 10.68]]} />
    <Line y={265} size={60} weight={600} until={16.47} words={[["And", 11.46], ["yet,", 11.90], ["you", 12.60], ["scroll", 13.10]]} />
    <Line y={353} size={58} weight={800} until={16.47} words={[["through", 13.42], ["old", 13.64], ["team", 13.90], ["photos", 14.16, {color: TEAL}]]} />
    <Line y={441} size={66} weight={800} until={16.47} words={[["and", 14.64], ["feel", 15.02], ["something.", 15.38, {color: CREAM, block: CORAL}]]} />
    <Line y={290} size={66} weight={600} until={19.67} words={[["Office", 16.62], ["Psychology", 17.18]]} />
    <Line y={420} size={140} weight={800} until={19.67} words={[["Part", 18.24, {color: CREAM, block: INK}], ["16", 18.62, {color: CREAM, block: INK}]]} />
    <Line y={265} size={58} weight={600} until={23.97} words={[["In", 19.82], ["1997,", 20.20, {color: CREAM, block: BLUE}], ["psychologists", 21.56]]} />
    <Line y={353} size={60} weight={800} until={23.97} words={[["Terence", 22.16, {color: BLUE}], ["Mitchell", 22.78, {color: BLUE}]]} />
    <Line y={441} size={66} weight={800} until={23.97} words={[["and", 23.14], ["Leigh", 23.46, {color: BLUE}], ["Thompson", 23.68, {color: BLUE}]]} />
    <Line y={265} size={60} weight={600} until={27.98} words={[["studied", 24.12], ["people", 24.88], ["on", 25.22]]} />
    <Line y={353} size={60} weight={800} until={27.98} words={[["a", 25.46], ["long", 25.60], ["bike", 25.92], ["trip", 26.20]]} />
    <Line y={441} size={66} weight={800} until={27.98} words={[["across", 26.48], ["California.", 26.84]]} />
    <Line y={265} size={58} weight={600} until={31.83} words={[["During", 28.13], ["the", 28.42], ["trip,", 28.58], ["many", 29.26], ["felt", 29.38]]} />
    <Line y={353} size={60} weight={800} until={31.83} words={[["tired,", 29.64, {color: BLUE}], ["wet,", 30.50, {color: BLUE}]]} />
    <Line y={441} size={66} weight={800} until={31.83} words={[["and", 30.92], ["disappointed.", 31.12, {color: CORAL}]]} />
    <Line y={265} size={60} weight={600} until={35.35} words={[["But", 31.98], ["weeks", 32.50], ["later,", 32.78]]} />
    <Line y={353} size={58} weight={800} until={35.35} words={[["they", 33.30], ["remembered", 33.78], ["it", 34.12], ["far", 34.30]]} />
    <Line y={441} size={76} weight={800} until={35.35} words={[["more", 34.68], ["fondly", 34.92, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={600} until={37.01} words={[["than", 35.50], ["they", 35.68], ["had", 35.84]]} />
    <Line y={388} size={76} weight={800} until={37.01} words={[["actually", 35.98], ["felt.", 36.42]]} />
    <Line y={290} size={66} weight={600} until={39.67} words={[["It's", 37.16], ["called", 37.64]]} />
    <Line y={388} size={66} weight={800} until={39.67} words={[["rosy", 37.94, {color: CREAM, block: CORAL}], ["retrospection.", 38.60, {color: CREAM, block: CORAL}]]} />
    <Line y={265} size={60} weight={600} until={43.35} words={[["Over", 39.82], ["time,", 40.28], ["our", 40.98], ["brain", 41.12]]} />
    <Line y={353} size={60} weight={800} until={43.35} words={[["quietly", 41.40], ["softens", 42.02, {color: INK, block: YELLOW}]]} />
    <Line y={441} size={76} weight={800} until={43.35} words={[["the", 42.66], ["bad", 42.82], ["parts", 43.06]]} />
    <Line y={290} size={66} weight={600} until={45.25} words={[["and", 43.50], ["keeps", 44.02]]} />
    <Line y={388} size={76} weight={800} until={45.25} words={[["the", 44.36], ["good", 44.54, {color: CREAM, block: TEAL}], ["ones.", 44.72]]} />
    <Line y={290} size={66} weight={600} until={47.29} words={[["So", 45.40], ["the", 45.88], ["late", 46.18]]} />
    <Line y={388} size={76} weight={800} until={47.29} words={[["nights", 46.44], ["fade,", 46.76, {color: BLUE}]]} />
    <Line y={290} size={66} weight={600} until={49.55} words={[["but", 47.44], ["the", 47.80], ["inside", 47.94]]} />
    <Line y={388} size={76} weight={800} until={49.55} words={[["jokes", 48.28], ["stay.", 48.78, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={800} until={50.63} words={[["The", 49.70], ["lunches,", 49.98]]} />
    <Line y={290} size={66} weight={600} until={52.27} words={[["the", 50.78], ["people", 50.98, {color: CREAM, block: TEAL}], ["who", 51.22]]} />
    <Line y={388} size={66} weight={800} until={52.27} words={[["got", 51.36], ["you", 51.54], ["through", 51.70], ["it.", 51.96]]} />
    <Line y={290} size={66} weight={600} until={53.85} words={[["You", 52.42], ["don't", 52.82], ["miss", 53.02, {color: CREAM, block: CORAL}]]} />
    <Line y={388} size={76} weight={800} until={53.85} words={[["the", 53.20], ["job.", 53.38]]} />
    <Line y={290} size={66} weight={800} until={54.91} words={[["You", 54.00], ["miss", 54.34, {color: CREAM, block: CORAL}], ["the", 54.52], ["people", 54.68, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={600} until={56.59} words={[["and", 55.06], ["who", 55.60], ["you", 55.78], ["were", 55.96]]} />
    <Line y={388} size={76} weight={800} until={56.59} words={[["with", 56.22], ["them.", 56.48]]} />
    <Line y={290} size={66} weight={800} until={58.05} words={[["And", 56.74], ["that's", 57.40], ["okay.", 57.60, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={600} until={61.53} words={[["Some", 58.20], ["places", 58.76], ["were", 59.08], ["hard", 59.32]]} />
    <Line y={388} size={66} weight={800} until={61.53} words={[["and", 59.78], ["still", 60.38], ["mattered.", 60.78, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={66} weight={800} until={63.23} words={[["This", 61.68], ["is", 62.30], ["a", 62.56], ["series.", 62.70, {color: CREAM, block: INK}]]} />
    <EndCard follow={63.53} tail={[["so", 64.44], ["you", 64.66], ["don't", 64.78], ["miss", 65.10], ["the", 65.30], ["next", 65.44], ["part.", 65.62, {color: CREAM, block: GREEN}]]} />
  </>
);

const ThumbArt = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform="translate(0 85)">
      <rect x={0} y={FEET - 2} width={1080} height={5} fill={INK} opacity={0.12} />
      <g transform={`translate(${ME} ${TORSO})`}><Figure look={1} brow={0.5} mood="happy" hands={[[-92, -24], [40, -96]]}><Glasses on={1} /></Figure></g>
      <g transform={`translate(${GLOBE[0]} 1055) scale(0.94)`}>
        <Globe rosy={1} snow={3} plaque={<T s={28}>old job</T>}>
          {[[-125, YELLOW], [0, TEAL], [125, CORAL]].map(([x, c], i) => <g key={i} transform={`translate(${x} 57) scale(0.5)`}><Figure who={i === 2 ? 'crush' : 'other'} shirt={c as string} hair={i ? '#16161D' : '#6B4A2E'} brow={0} /></g>)}
          <path d={HEART} fill={CORAL} transform="translate(0 -150) scale(1.4)" />
        </Globe>
      </g>
    </g>
  </svg>
);

export const P16Thumbnail = () => (
  <Thumbnail tag="OFFICE PSYCHOLOGY · PART 16" lines={[['Why you miss'], ['a job you'], ['hated', true]]} footer="You miss the people." bg="#FFE0EB" logo="icons/whyvine-logo.png" art={<ThumbArt />} />
);

````

## `src/rosy-reel.tsx`

````tsx
import {AbsoluteFill, Audio, interpolate, staticFile} from 'remotion';
import {acting, blend, Blobs, BLUE, Bubble, CORAL, CREAM, Cue, Desk, Ease, Figure, Hand, HEART, INK, Laptop, Music, prog, Sfx, span, SPARK, T, TEAL, Tiffin, useT, YELLOW} from './kit';
import {Captions, FEET, Glasses, Globe, GLOBE, ME, MOODS, P16_SECONDS, R, ROSE, TORSO, VOICE} from './rosy';

// Office Psychology Part 16: rosy retrospection.
// The world: you and a big snow globe that holds your old office. Storms of deadlines first; the brain wipes them away and
// the people stay. The 1997 bike trip opens through an iris out of the globe and closes back into it.

const lin = (t: number, a: number, b: number, x: number, y: number) => interpolate(t, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const mixH = (a: Hand, b: Hand, k: number): Hand => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const Drop = ({t, on}: {t: number; on: number}) => <path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform={`translate(72 ${-266 + 18 * ((t * 0.8) % 1)}) scale(1.4)`} opacity={on} />;
const Cloud = ({c = '#8B93AD'}: {c?: string}) => <path d="M -60 20 Q -90 20 -84 -8 Q -78 -30 -50 -26 Q -40 -62 0 -56 Q 34 -56 42 -28 Q 80 -32 82 0 Q 84 20 58 20 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
const Moon = () => <path d="M 12 -36 A 38 38 0 1 0 36 18 A 32 32 0 1 1 12 -36 Z" fill={YELLOW} stroke={INK} strokeWidth={4} />;
const Brain = () => (
  <g>
    <path d="M 0 -44 Q -24 -58 -42 -36 Q -68 -24 -56 4 Q -60 34 -30 38 Q -10 52 0 38 Q 10 52 30 38 Q 60 34 56 4 Q 68 -24 42 -36 Q 24 -58 0 -44 Z" fill={ROSE} stroke={INK} strokeWidth={5} />
    <path d="M 0 -42 L 0 36 M -40 -14 q 16 -8 22 8 M 40 -14 q -16 -8 -22 8" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    <circle cx={-18} cy={16} r={5} fill={INK} /><circle cx={18} cy={16} r={5} fill={INK} />
    <path d="M -9 24 Q 0 32 9 24" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);
const PhotoCard = ({t}: {t: number}) => (
  <g transform={`rotate(${Math.sin(t * 1.4) * 2 - 3})`}>
    <rect x={-120} y={-92} width={240} height={190} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
    <rect x={-106} y={-78} width={212} height={134} fill="#CFE8F5" />
    <g transform="translate(0 56)">
      {[[-62, YELLOW], [0, TEAL], [62, CORAL]].map(([x, c], i) => <g key={i} transform={`translate(${x} 0) scale(0.4)`}><Figure2 c={c as string} k={i} /></g>)}
    </g>
  </g>
);
// Bust only, for photos.
const Figure2 = ({c, k}: {c: string; k: number}) => (
  <g>
    <path d="M -78 0 L -78 -92 Q -78 -158 0 -158 Q 78 -158 78 -92 L 78 0 Z" fill={c} />
    <circle cy={-218} r={56} fill="#F2C29F" />
    <path d="M -58 -222 Q -60 -286 0 -286 Q 62 -286 58 -222 Q 30 -262 -58 -222 Z" fill={['#6B4A2E', '#16161D', '#3B2A20'][k]} />
    <circle cx={-20} cy={-216} r={6} fill={INK} /><circle cx={20} cy={-216} r={6} fill={INK} />
    <path d="M -18 -194 Q 0 -176 18 -194" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/* ---------- inside the globe: the old office ---------- */

const Inside = () => {
  const t = useT();
  const {pose, blinkOf, talking, nodding} = acting(t);
  const storm = span(t, 4.6, 43.4, 0.5);
  const late = span(t, 45.6, 47.2, 0.5);
  const team = prog(t, 47.6, 48.3);
  const lunch = span(t, 49.8, 52.2, 0.35);
  const laugh = span(t, 48.0, 49.6, 0.25);
  const job = 1 - prog(t, 53.0, 54.0); // the desk and laptop: gone on "the job"
  const deskOn = job * (1 - lunch);
  const boss = span(t, 6.9, 11.2, 0.3);
  const close = span(t, 51.0, 52.3, 0.3);
  const hearts = span(t, 54.4, 55.3, 0.3);
  const self = span(t, 55.6, 57.2, 0.3);
  const wave = span(t, 61.6, 63.2, 0.25);
  const sad = Math.max(span(t, 4.6, 41.5, 0.3), late);
  const w = Math.sin(t * 12) * 12;
  const mate = (x: number, k: number) => (
    <g opacity={team} transform={`translate(${x + (k ? -1 : 1) * 26 * close + (1 - team) * (k ? 120 : -120)} ${57 - Math.abs(Math.sin(t * 11)) * 5 * (team > 0.02 && team < 0.95 ? 1 : 0)}) scale(0.5)`}>
      <Figure who={k ? 'crush' : 'other'} shirt={k ? CORAL : YELLOW} hair={k ? '#3B2A20' : '#6B4A2E'} look={(k ? -0.8 : 0.8) * (1 - wave)} brow={0} blink={blinkOf(k + 0.8)} tilt={laugh * Math.sin(t * 9 + k) * 5} talk={Math.max(laugh * Math.abs(Math.sin(t * 11 + k)), talking([[50.0, 51.0, 0.6]]))} nod={nodding([[51.2, 52.2, 4], [57.0, 58.0, 4]])}
        hands={[mixH([-92, -24], k ? [-128, -110] : [-100, -190 + w], k ? close : wave), mixH([92, -24], k ? [100, -190 + w] : [128, -110], k ? wave : close)]} />
    </g>
  );
  return (
    <g>
      <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#4B5578" opacity={0.28 * Math.max(storm * (1 - prog(t, 41.4, 43.2)), late)} />
      {/* deadlines falling like snow */}
      {Array.from({length: 7}, (_, i) => {
        const y = ((t * 110 + i * 83) % 560) - 280;
        const gone = 1 - prog(t, 41.2 + i * 0.2, 41.7 + i * 0.2);
        return (
          <g key={i} transform={`translate(${-190 + i * 63} ${y}) rotate(${Math.sin(t * 2 + i) * 16})`} opacity={prog(t, 4.9 + i * 0.1, 5.3 + i * 0.1) * gone}>
            <rect x={-22} y={-24} width={44} height={48} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            <rect x={-22} y={-24} width={44} height={14} fill={CORAL} />
            <path d="M -9 -2 L 9 14 M 9 -2 L -9 14" stroke={CORAL} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      <g opacity={late} transform="translate(-120 -150)"><Moon /></g>
      {mate(-135, 0)}
      {mate(135, 1)}
      {/* who you were */}
      {self > 0.01 && <circle cy={-30} r={105 + 6 * Math.sin(t * 4)} fill={YELLOW} opacity={0.45 * self} />}
      <g transform="translate(0 57) scale(0.5)">
        <Figure shirt={TEAL} mood={sad > 0.4 ? 'unsure' : 'happy'} brow={0.9 * sad} blink={Math.max(blinkOf(0.4), 0.4 * late)} look={0.7 * boss + 0.4 * Math.sin(t * 1.1)} nod={6 * late} tilt={pose([[8.62, 11.2, -5], [48.0, 49.4, 5]])}
          talk={Math.max(talking([[8.8, 11.0, 0.8]]), laugh * Math.abs(Math.sin(t * 12)))}
          hands={[mixH([-92, -24], [-100, -190 - w], wave), mixH([92, -24], [100, -190 + w], wave)]}>
          <Drop t={t} on={span(t, 5.0, 8.5, 0.3)} />
        </Figure>
      </g>
      <g transform={`translate(0 ${70 - 60 * (1 - job)}) scale(0.62)`} opacity={deskOn}>
        <Laptop glow={sad > 0.4 ? '#FF9A90' : '#8FB2FF'} /><Desk w={280} />
      </g>
      <g opacity={lunch} transform="translate(0 78) scale(0.75)">
        <Desk w={420} c="#A67C52" /><g transform="translate(-110 0)"><Tiffin /></g><Tiffin /><g transform="translate(110 0)"><Tiffin /></g>
      </g>
      {/* the difficult manager */}
      <g opacity={boss} transform={`translate(${150 + 110 * (1 - boss)} 57) scale(0.5)`}>
        <Figure who="boss" look={-1} brow={-0.9} mood="flat" blink={blinkOf(2)} talk={talking([[7.0, 8.4, 0.9]])} tilt={-4 * boss} hands={[mixH([-92, -24], [-128, -140 + 10 * Math.sin(t * 10)], boss), [92, -24]]} />
      </g>
      <Ease x={120} y={-150} on={span(t, 7.4, 8.7, 0.25)}><Bubble w={130} h={64} tail={1}><path d="M -44 0 l 14 -14 l 14 26 l 14 -26 l 14 26 l 14 -26 l 14 16" fill="none" stroke={CORAL} strokeWidth={6} strokeLinejoin="round" /></Bubble></Ease>
      {[0, 1, 2].map((i) => <Ease key={i} x={-120 + i * 80} y={-120 - i * 38} on={span(t, 8.9 + i * 0.7, 11.2, 0.25)} s={0.75 + i * 0.1}><Bubble w={96} h={54} tail={i ? 0 : 1}><T s={28} c={CORAL}>ugh</T></Bubble></Ease>)}
      {/* inside joke */}
      <Ease x={0} y={-165} on={laugh}><g transform={`rotate(${Math.sin(t * 8) * 5})`}><T s={44} c={CORAL}>HAHA</T></g></Ease>
      {/* hearts over the people */}
      {[-135, 135].map((x, i) => <path key={x} d={HEART} fill={CORAL} transform={`translate(${x} ${-130 + Math.sin(t * 3 + i) * 7}) scale(${0.9 * hearts})`} />)}
    </g>
  );
};

/* ---------- the stage ---------- */

const Stage = () => {
  const t = useT();
  const {pose, blinkOf, talking, nodding, breathe} = acting(t);
  const on = 1 - prog(t, 63.0, 63.4);
  const youX = lin(t, 0.5, 2.1, 800, ME);
  const run = t > 0.5 && t < 2.1;
  const grow = prog(t, 2.6, 4.2);
  const box = span(t, -1, 2.7, 0.4);
  const phone = span(t, 12.4, 14.9, 0.35);
  const rosy = Math.max(prog(t, 37.9, 39.0), 0);
  const glass = span(t, 37.9, 52.2, 0.5);
  const wipe = span(t, 40.9, 45.2, 0.35);
  const heart = Math.max(span(t, 15.0, 19.6, 0.4), prog(t, 55.6, 56.2));
  const cheer = span(t, -1, 2.6, 0.25);
  const touch = Math.max(span(t, 2.7, 4.3, 0.4), span(t, 17.2, 19.6, 0.4), span(t, 37.2, 40.6, 0.5), span(t, 49.7, 54, 0.5));
  const wave = span(t, 61.6, 63.4, 0.25);
  const w = Math.sin(t * 12) * 12;
  let L: Hand = [-92, -24];
  let Rh: Hand = [92, -24];
  L = mixH(L, [-68, -50], cheer); Rh = mixH(Rh, [68, -50], cheer);
  Rh = mixH(Rh, [150, -130], touch);
  L = mixH(L, [-20, -92], phone); Rh = mixH(Rh, [46, -84], phone);
  Rh = mixH(Rh, [44, -190], span(t, 8.9, 11.2, 0.3)); // hand on cheek, remembering
  L = mixH(L, [-30, -104], Math.max(span(t, 15.2, 19.6, 0.3), span(t, 55.7, 60.9, 0.3)));
  Rh = mixH(Rh, [112, -230 + w], wave);
  Rh = mixH(Rh, [34, -164], span(t, 41.4, 43.8, 0.4)); // hand to chin, watching the brain
  L = mixH(L, [-34, -84], span(t, 44.0, 45.4, 0.3)); Rh = mixH(Rh, [34, -84 + 6 * Math.sin(t * 14)], span(t, 44.0, 45.4, 0.3)); // clap
  L = mixH(L, [-40, -40], span(t, 48.0, 49.5, 0.3)); // laughing along
  const shake = span(t, 4.6, 6.4, 0.2) * Math.sin(t * 22) * 3;
  const half = span(t, 58.6, 62.0, 0.4);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g opacity={on}>
        <rect x={-200} y={FEET - 2} width={1480} height={5} fill={INK} opacity={0.12} />
        {/* the old job's door */}
        <g opacity={1 - prog(t, 2.2, 2.8)}>
          <rect x={770} y={1050} width={190} height={FEET - 1050} rx={8} fill="#3B3550" />
          <rect x={770} y={1050} width={60} height={FEET - 1050} rx={8} fill="#8FA3C8" stroke={INK} strokeWidth={5} />
          <rect x={755} y={970} width={220} height={60} rx={12} fill={INK} />
          <g transform="translate(865 1000)"><T s={30} c={YELLOW}>OLD JOB</T></g>
        </g>

        {/* the globe: comes out of your box, then stands on its pedestal */}
        {grow > 0 && (
          <g transform={`translate(${ME + (GLOBE[0] - ME) * grow + shake} ${1240 + (GLOBE[1] - 1240) * grow - 120 * Math.sin(Math.PI * grow)}) scale(${0.14 + 0.86 * grow})`}>
            <ellipse cy={420} rx={120} ry={12} fill={INK} opacity={0.12} />
            {rosy > 0 && <circle r={R + 30 + 8 * Math.sin(t * 2)} fill={ROSE} opacity={0.22 * rosy} />}
            <Globe rosy={rosy} snow={t} plaque={<T s={28}>{t > 60.2 ? 'it mattered' : 'old job'}</T>}><Inside />
              {/* hard and still mattered: rain on one side, sun on the other */}
              <g opacity={half}>
                <g transform="translate(-110 -175) scale(0.8)"><Cloud /></g>
                {[0, 1, 2, 3].map((i) => <path key={i} d="M 0 0 L -5 18" stroke={BLUE} strokeWidth={5} strokeLinecap="round" transform={`translate(${-150 + i * 26} ${-145 + ((t * 70 + i * 17) % 45)})`} />)}
                <circle cx={100} cy={-175} r={36} fill={YELLOW} stroke={INK} strokeWidth={4} opacity={prog(t, 59.8, 60.3)} />
              </g>
            </Globe>
          </g>
        )}

        {/* the brain wipes the glass */}
        <Ease x={GLOBE[0] + Math.sin(t * 3.2) * 130} y={790 + Math.abs(Math.cos(t * 3.2)) * -30} on={wipe} s={0.95}>
          <Brain />
          <g transform={`translate(0 78) rotate(${Math.sin(t * 3.2) * 18})`}><rect x={-46} y={-20} width={92} height={40} rx={16} fill={CREAM} stroke={INK} strokeWidth={4} /></g>
        </Ease>
        {/* the good ones stay */}
        {[0, 1, 2].map((i) => <Ease key={i} x={GLOBE[0] - 120 + i * 120} y={895 + Math.sin(t * 2 + i) * 8} on={span(t, 44.0 + i * 0.2, 45.5, 0.25)}><circle r={40} fill={YELLOW} stroke={INK} strokeWidth={4} />{i === 0 ? <path d={HEART} fill={CORAL} transform="translate(0 6) scale(0.7)" /> : i === 1 ? <path d="M -16 -2 Q 0 20 16 -2 M -14 -14 l 0 4 M 14 -14 l 0 4" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /> : <g transform="translate(0 12) scale(0.65)"><Tiffin /></g>}</Ease>)}

        {/* who you were with them: a line from the globe to your heart */}
        <path d={`M ${GLOBE[0]} 922 Q 480 800 ${ME + 30} 1190`} fill="none" stroke={CORAL} strokeWidth={6} strokeDasharray="4 16" strokeDashoffset={t * -30} strokeLinecap="round" opacity={span(t, 55.6, 61.4, 0.4)} />

        {/* you */}
        <g transform={`translate(${youX} ${TORSO - (run ? Math.abs(Math.sin(t * 12)) * 16 : 0)}) scale(1 ${breathe(0)})`}>
          <ellipse cy={150} rx={80} ry={11} fill={INK} opacity={0.12} />
          <Figure
            swing={run ? Math.sin(t * 12) * 30 : 0}
            look={run ? -1 : phone > 0.5 ? 0.3 : pose([[2.2, 12.2, 0.9], [16.2, 62, 0.9]])}
            blink={Math.max(blinkOf(0), pose([[57.5, 58.2, 1]]))}
            brow={0.6 * pose([[3.0, 4.4, 1], [4.6, 12, 0.8], [15.2, 16.6, 0.8], [45.6, 47.2, 0.5], [52.4, 54, 0.5]])}
            raise={pose([[2.4, 3.6, 0.8], [13.9, 14.8, 0.8], [38, 39, 0.8], [48, 49, 0.6], [54.3, 55.2, 0.6]])}
            mood={t < 2.4 || phone > 0.5 || (t > 37.9 && t < 52.4) || t > 54.3 ? 'happy' : t < 12 ? 'unsure' : 'flat'}
            tilt={pose([[3.0, 4.4, 5], [8.9, 11.2, 5], [14.9, 19, -5], [41.4, 43.8, 5], [45.7, 47.3, -5], [47.8, 49.4, 5]])}
            nod={nodding([[57.4, 58.2, 5], [60.4, 61.2, 4], [44.1, 45.2, 4], [48.0, 49.4, 5]]) + 6 * pose([[45.7, 47.3, 1]]) + 5 * phone}
            talk={Math.max(talking([[48.0, 49.4, 0.8], [62.0, 62.6, 0.6]]), 0.7 * cheer)}
            hands={[L, Rh]}
          >
            <Glasses on={glass} />
            <path d={HEART} fill={CORAL} transform={`translate(-28 -92) scale(${heart * (0.9 + 0.1 * Math.sin(t * 5))})`} />
            <g opacity={phone}><rect x={-16} y={-142} width={46} height={72} rx={8} fill={INK} /></g>
          </Figure>
          <g opacity={box} transform="translate(0 -20)">
            <rect x={-62} y={-64} width={124} height={84} rx={8} fill="#C98A4B" stroke={INK} strokeWidth={4} />
            <path d="M -62 -64 L -84 -86 M 62 -64 L 84 -86" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
        {Array.from({length: 8}, (_, i) => { const s = span(t, 0.3 + i * 0.1, 2.0, 0.3); return <path key={i} d={SPARK} fill={[YELLOW, CORAL, TEAL][i % 3]} transform={`translate(${youX - 160 + i * 45} ${880 + ((i * 53) % 110) + t * 20}) scale(${s})`} />; })}
        <Ease x={ME + 140} y={920} on={span(t, 3.0, 4.35, 0.25)}><Bubble w={96} h={88} tail={-1}><T s={54} c={CORAL}>?</T></Bubble></Ease>
        {/* every single day */}
        {['M', 'T', 'W', 'T', 'F'].map((d, i) => <Ease key={i} x={ME - 136 + i * 68} y={910} on={span(t, 9.4 + i * 0.22, 11.3, 0.25)} s={0.9}><rect x={-30} y={-36} width={60} height={72} rx={10} fill={CREAM} stroke={INK} strokeWidth={4} /><g transform="translate(0 -12)"><T s={24}>{d}</T></g><path d="M -10 22 Q 0 10 10 22" fill="none" stroke={CORAL} strokeWidth={5} strokeLinecap="round" /></Ease>)}
        {/* old team photos */}
        <Ease x={ME} y={885} on={span(t, 13.5, 16.4, 0.35)}><PhotoCard t={t} /></Ease>
        {/* that's okay */}
        <Ease x={ME + 20} y={905} on={span(t, 57.4, 59.2, 0.3)}><circle r={48} fill={TEAL} stroke={INK} strokeWidth={5} /><path d="M -20 0 L -6 16 L 22 -16" fill="none" stroke={CREAM} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></Ease>
        {Array.from({length: 7}, (_, i) => { const a = Math.PI * (1 + i / 6); const s = Math.max(span(t, 38.6 + i * 0.1, 40.6, 0.3), span(t, 60.4 + i * 0.08, 62.6, 0.3)); return s > 0.01 ? <path key={i} d={SPARK} fill={YELLOW} stroke={INK} strokeWidth={1.5} transform={`translate(${GLOBE[0] + Math.cos(a) * 285} ${GLOBE[1] - 20 + Math.sin(a) * 265}) scale(${s})`} /> : null; })}
      </g>
    </svg>
  );
};

/* ---------- 1997: the bike trip ---------- */

const Rider = ({x, c, k, bad, t}: {x: number; c: string; k: number; bad: number; t: number}) => {
  const {blinkOf} = acting(t);
  const a = t * 5 + k;
  return (
    <g transform={`translate(${x} ${FEET - 4 - Math.abs(Math.sin(t * 4 + k)) * 5}) scale(0.8)`}>
      <ellipse cy={6} rx={150} ry={12} fill={INK} opacity={0.12} />
      {[-88, 88].map((wx) => (
        <g key={wx} transform={`translate(${wx} -62) rotate(${t * 200})`}>
          <circle r={58} fill="none" stroke={INK} strokeWidth={9} />
          {[0, 60, 120].map((r) => <path key={r} d="M -54 0 L 54 0" stroke={INK} strokeWidth={2} opacity={0.5} transform={`rotate(${r})`} />)}
        </g>
      ))}
      <path d="M -88 -62 L -30 -150 L 62 -150 L 0 -62 Z M -30 -150 L 0 -62 M 88 -62 L 56 -186 L 84 -192 M -30 -150 L -36 -172 M -54 -174 L -16 -174" fill="none" stroke={c} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      {[0, Math.PI].map((o) => { const fx = Math.cos(a + o) * 26; const fy = -62 + Math.sin(a + o) * 26; return <path key={o} d={`M -30 -184 Q ${50 + fx * 0.3} ${-150 + (fy + 62) * 0.6} ${fx} ${fy}`} fill="none" stroke="#2A2A36" strokeWidth={22} strokeLinecap="round" />; })}
      <g transform={`translate(-30 -180) rotate(${8 + 6 * bad})`}>
        <path d="M -56 0 L -56 -70 Q -56 -128 0 -128 Q 56 -128 56 -70 L 56 0 Z" fill={c} />
        <path d="M 30 -100 Q 70 -70 98 -22" fill="none" stroke={c} strokeWidth={26} strokeLinecap="round" /><circle cx={100} cy={-20} r={16} fill="#F2C29F" stroke={INK} strokeWidth={2} />
        <g transform={`translate(4 ${58 + 8 * bad})`}>
          <circle cy={-218} r={56} fill="#F2C29F" />
          <path d="M -62 -228 Q -60 -292 0 -292 Q 66 -292 62 -228 Z" fill={CREAM} stroke={INK} strokeWidth={4} />
          {[-14, 24].map((ex) => <ellipse key={ex} cx={ex + 4} cy={-208} rx={6} ry={6 * (1 - Math.max(blinkOf(k), 0.45 * bad))} fill={INK} />)}
          {[-14, 24].map((ex, i) => <path key={ex} d={`M ${ex - 6} -224 l 20 ${(i ? 1 : -1) * 8 * bad}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
          <path d={bad > 0.4 ? 'M -8 -182 Q 8 -194 26 -182' : 'M -10 -190 Q 8 -172 26 -190'} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

const Trip = () => {
  const t = useT();
  const back = prog(t, 33.2, 34.4);
  const bad = prog(t, 29.2, 29.8) * (1 - back);
  const wet = prog(t, 30.3, 30.7) * (1 - back);
  const bar = (at: number, v: number) => v * prog(t, at, at + 0.8);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect width={1080} height={1920} fill={blend([[0, '#DCEFE6'], [29.6, '#CFD6E2'], [33.6, '#FFE3E6']], t)} />
      <g opacity={1 - 0.5 * wet}><circle cx={540} cy={1045} r={74} fill={YELLOW} opacity={0.9} /></g>
      {[0, 1, 2, 3, 4, 5].map((i) => { const x = 1500 - ((t * 46 + i * 340) % 2040); return <path key={i} d={`M ${x - 320} ${FEET} Q ${x} ${1090 + (i % 3) * 50} ${x + 320} ${FEET} Z`} fill={TEAL} opacity={0.17} />; })}
      <rect y={FEET - 2} width={1080} height={5} fill={INK} opacity={0.2} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1150 - ((t * 230 + i * 210) % 1260)} y={FEET + 40} width={90} height={10} rx={5} fill={INK} opacity={0.18} />)}
      {[0, 1, 2, 3].map((i) => <g key={i} opacity={back} transform={`translate(${1150 - ((t * 190 + i * 320) % 1280)} ${FEET})`}><path d="M 0 0 L 0 -44" stroke={TEAL} strokeWidth={6} />{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={Math.cos((r * Math.PI) / 180) * 14} cy={-52 + Math.sin((r * Math.PI) / 180) * 14} r={10} fill={ROSE} />)}<circle cy={-52} r={9} fill={YELLOW} /></g>)}
      <Rider x={270} c={CORAL} k={1} bad={bad} t={t} />
      <Rider x={790} c={BLUE} k={2.4} bad={bad} t={t} />
      {/* rain */}
      {[[130, 860], [330, 885], [890, 870]].map(([x, y], i) => <g key={i} opacity={wet} transform={`translate(${x + Math.sin(t + i) * 12} ${y})`}><Cloud /></g>)}
      {Array.from({length: 26}, (_, i) => <path key={i} d="M 0 0 L -8 30" stroke={BLUE} strokeWidth={5} strokeLinecap="round" opacity={0.6 * wet} transform={`translate(${60 + ((i * 163) % 980)} ${915 + ((t * 420 + i * 97) % 500)})`} />)}
      {/* names */}
      <Ease x={540} y={835} on={span(t, 22.16, 24.6, 0.35)}>
        <rect x={-380} y={-66} width={760} height={132} rx={20} fill={CREAM} stroke={INK} strokeWidth={5} />
        <g transform="translate(0 -18)"><T s={38}>Terence Mitchell · Leigh Thompson</T></g>
        <g transform="translate(0 30)"><T s={26}>the “rosy view” studies · 1997</T></g>
      </Ease>
      <Ease x={540} y={860} on={span(t, 26.3, 28.0, 0.3)}><rect x={-150} y={-40} width={300} height={80} rx={12} fill="#2E9E5B" stroke={INK} strokeWidth={5} /><T s={38} c={CREAM}>CALIFORNIA</T></Ease>
      {/* weeks later */}
      <Ease x={540} y={860} on={span(t, 32.3, 34.1, 0.3)}>
        <rect x={-85} y={-80} width={170} height={160} rx={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
        <rect x={-85} y={-80} width={170} height={46} rx={16} fill={CORAL} />
        <T s={44} y={20}>{`wk ${Math.min(4, 1 + Math.floor(Math.max(0, t - 32.4) * 2.6))}`}</T>
      </Ease>
      {/* felt vs remembered */}
      <Ease x={540} y={850} on={prog(t, 34.3, 34.7)}>
        <rect x={-380} y={-95} width={760} height={190} rx={24} fill={CREAM} stroke={INK} strokeWidth={5} />
        {([['remembered', 34.7, 400, ROSE, -44], ['felt', 35.9, 190, '#9AA6BF', 44]] as const).map(([l, at, v, c, y]) => (
          <g key={l}><g transform={`translate(-235 ${y})`}><T s={34}>{l}</T></g><rect x={-85} y={y - 26} width={bar(at, v)} height={52} rx={14} fill={c} stroke={INK} strokeWidth={4} /></g>
        ))}
      </Ease>
    </svg>
  );
};

const Iris = () => {
  const t = useT();
  const open = prog(t, 19.82, 20.9);
  const close = prog(t, 36.6, 37.25);
  if (open <= 0 || close >= 1) return null;
  const r = close > 0 ? R + 1850 * Math.pow(1 - close, 2) : R + 1850 * open;
  const o = close > 0 ? 1 - prog(t, 36.95, 37.25) : prog(t, 19.82, 20.0);
  return (
    <>
      <AbsoluteFill style={{clipPath: `circle(${r}px at ${GLOBE[0]}px ${GLOBE[1]}px)`, opacity: o}}><Trip /></AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <circle cx={GLOBE[0]} cy={GLOBE[1]} r={r} fill="none" stroke={YELLOW} strokeWidth={16} opacity={open < 0.98 || close > 0.02 ? o : 0} />
      </svg>
    </>
  );
};

const CUES: Cue[] = [
  [0.5, 'whoosh', 0.25], // out of the door
  [2.7, 'chime', 0.18], // the globe
  [5.02, 'thud', 0.14], // deadlines
  [7.48, 'thud', 0.12], // the manager
  [13.6, 'pop', 0.16], // the photo
  [15.02, 'ding', 0.15],
  [18.62, 'chime', 0.18],
  [19.82, 'whoosh', 0.4],
  [22.16, 'pop', 0.15],
  [30.5, 'thud', 0.1], // rain
  [34.7, 'ding', 0.18], // remembered
  [36.6, 'whoosh', 0.4],
  [38.2, 'chime', 0.22], // rose-tinted
  [41.4, 'whoosh', 0.22], // wiping
  [44.1, 'coin', 0.18], // the good ones
  [48.3, 'pop', 0.15],
  [53.2, 'tick', 0.15], // the job goes
  [54.5, 'ding', 0.18], // the people
  [57.5, 'ding', 0.18],
  [60.4, 'chime', 0.28],
];
const MUSIC: [number, number][] = [[0, 0], [1.5, 0.12], [62.9, 0.12], [63.5, 0.16], [66.1, 0.28], [66.4, 0.28], [67, 0]];

export const RosyReel = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: blend(MOODS, t)}}>
      <Audio src={staticFile(VOICE)} />
      <Sfx cues={CUES} gain={1.5} />
      <Music src="music/curious-ambience.mp3" keys={MUSIC} />
      <Blobs t={t} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * (t / P16_SECONDS)})`}}>
        <Stage />
        <Iris />
        <Captions />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

````

## `src/spotlight.tsx`

````tsx
import {BLUE, CORAL, CREAM, EndCard, Figure, GREEN, INK, Line, TEAL, YELLOW} from './kit';
import {Thumbnail} from './thumbnail';

// Office Psychology, Part 15: the spotlight effect (Gilovich, Medvec & Savitsky 2000).
export const VOICE = 'voice/ElevenLabs_2026-11-24T06_45_30_Henry - Deep, Professional, and Soothing_pvc_s50_sim75_v4.mp3';
export const P15_SECONDS = 57;

// The study (18.6-31.7) and the night (41-46.7) are iris layers with their own colours.
export const MOODS: [number, string][] = [
  [0, '#FFE0EB'],
  [11.4, '#F7F1E5'],
  [14.5, '#D9F2EC'],
  [33.5, '#E2E7FF'],
  [46.6, '#FFF0C7'],
  [52.8, '#F4EFE7'],
];

/* ---------- the world: the water-cooler corner with a lamp on a ceiling rail ---------- */

export const TORSO = 1300;
export const FEET = TORSO + 146;
export const TOP = 750; // ceiling line; captions stay above it
export const ME = 360;
export const CRUSH = 720;
export const LAMP = 800;

export const beamPath = (x: number) => `M ${x - 34} ${LAMP + 14} L ${x + 34} ${LAMP + 14} L ${x + 125} ${FEET + 8} Q ${x} ${FEET + 44} ${x - 125} ${FEET + 8} Z`;

// Lamp on the rail plus its beam. on: 0..1.
// b: version B, no ceiling: the cord fades out upwards.
export const Lamp = ({x, on, b = false}: {x: number; on: number; b?: boolean}) => (
  <g>
    <defs>
      <linearGradient id="p15-cord" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK} stopOpacity={0} /><stop offset="1" stopColor={INK} /></linearGradient>
      <linearGradient id="p15-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3B8" /><stop offset="1" stopColor={YELLOW} stopOpacity={0.6} /></linearGradient>
    </defs>
    <path d={beamPath(x)} fill={b ? 'url(#p15-beam)' : YELLOW} opacity={(b ? 0.85 : 0.32) * on} />
    {b && <rect x={x - 3} y={TOP - 40} width={6} height={80} fill="url(#p15-cord)" />}
    {!b && <rect x={x - 6} y={TOP + 8} width={12} height={28} fill={INK} />}
    <path d={`M ${x - 24} ${TOP + 30} L ${x + 24} ${TOP + 30} L ${x + 40} ${LAMP + 14} L ${x - 40} ${LAMP + 14} Z`} fill={INK} />
    <ellipse cx={x} cy={LAMP + 14} rx={38} ry={9} fill="#FFF4C2" opacity={0.25 + 0.75 * on} />
  </g>
);

export const Cooler = ({bubble}: {bubble: number}) => (
  <g transform="translate(540 1446)">
    <ellipse cy={2} rx={70} ry={10} fill={INK} opacity={0.12} />
    <rect x={-46} y={-190} width={92} height={190} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    <rect x={-30} y={-158} width={60} height={46} rx={6} fill="#E2E7FF" />
    <rect x={-20} y={-158} width={10} height={16} fill={BLUE} />
    <rect x={10} y={-158} width={10} height={16} fill={CORAL} />
    <path d="M -38 -290 Q -38 -306 -22 -306 L 22 -306 Q 38 -306 38 -290 L 38 -206 L 22 -190 L -22 -190 L -38 -206 Z" fill="#BFE3F7" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => {
      const k = (bubble + i * 0.37) % 1;
      return <circle key={i} cx={-14 + i * 14} cy={-208 - 80 * k} r={4 + i} fill="#FFFFFF" opacity={0.9 * (1 - k)} />;
    })}
  </g>
);

export const Room = ({knob = 1, bubble = 0, b = false}: {knob?: number; bubble?: number; b?: boolean}) => (
  <g>
    {b ? (
      <rect x={-200} y={FEET - 2} width={1480} height={5} fill={INK} opacity={0.12} />
    ) : (
      <>
        <rect x={-200} y={TOP} width={1480} height={FEET - TOP} fill="#FFFDF8" />
        <rect x={-200} y={FEET} width={1480} height={700} fill="#E6D9CF" />
        <rect x={-200} y={FEET - 22} width={1480} height={22} fill="#D8C7BC" />
        <rect x={-200} y={TOP} width={1480} height={14} fill={INK} />
      </>
    )}
    {/* window and plant on the right, dimmer on the left */}
    <g opacity={0.9}>
      <rect x={830} y={1040} width={190} height={200} rx={10} fill="#CFE8F5" stroke={INK} strokeWidth={5} />
      <path d="M 925 1040 L 925 1240 M 830 1140 L 1020 1140" stroke={INK} strokeWidth={4} />
    </g>
    <g transform="translate(150 1180)">
      <rect x={-48} y={-58} width={96} height={116} rx={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}, (_, i) => {
        const a = ((-135 + i * 45) * Math.PI) / 180;
        return <circle key={i} cx={Math.sin(a) * 40} cy={-Math.cos(a) * 40} r={4} fill={i / 6 <= knob + 0.01 ? CORAL : '#D5D5DE'} />;
      })}
      <circle r={25} fill={YELLOW} stroke={INK} strokeWidth={5} />
      <path d="M 0 -4 L 0 -20" stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${-135 + 270 * knob})`} />
    </g>
    <Cooler bubble={bubble} />
  </g>
);

/* ---------- captions ---------- */

export const Captions = () => (
  <>
    <Line y={270} size={56} until={4.3} words={[['Ever', 0], ['forgot', 0.22], ['how', 0.62], ['to', 0.82]]} />
    <Line y={355} size={76} until={4.3} words={[['walk', 0.94], ['normally', 1.26, {color: CREAM, block: BLUE}]]} />
    <Line y={475} size={52} until={4.3} weight={600} words={[['the', 1.78], ['second', 2.5], ['your', 2.92], ['office', 3.16], ['crush', 3.48, {color: CORAL}], ['looked', 3.76], ['up?', 3.98]]} />
    <Line y={290} size={62} until={6.4} words={[['Suddenly', 4.56], ['your', 5.08]]} />
    <Line y={385} size={74} until={6.4} words={[['hands', 5.3, {color: INK, block: YELLOW}], ['feel', 5.72], ['weird.', 6.0]]} />
    <Line y={330} size={74} until={7.8} words={[['You', 6.56], ['laugh', 6.88], ['too', 7.2], ['loud.', 7.4, {color: CREAM, block: CORAL}]]} />
    <Line y={290} size={66} until={11.2} words={[['You', 8.0], ['say', 8.3], ['"you', 8.72, {color: CREAM, block: TEAL}], ['too"', 8.96, {color: CREAM, block: TEAL}]]} />
    <Line y={400} size={56} until={11.2} weight={600} words={[['when', 9.7 - 0.2], ['they', 9.7], ['said', 9.82]]} />
    <Line y={490} size={56} until={11.2} words={[['"enjoy', 10.38], ['your', 10.6], ['lunch."', 10.76, {color: CORAL}]]} />
    <Line y={330} size={60} weight={600} until={14.2} words={[['Office', 11.58], ['Psychology', 12.18]]} />
    <Line y={420} size={140} until={14.2} words={[['Part', 13.12, {color: CREAM, block: INK}], ['15', 13.66, {color: CREAM, block: INK}]]} />
    <Line y={290} size={60} until={18.25} weight={600} words={[["Here's", 14.56], ['the', 15.2], ['good', 15.3, {color: TEAL}], ['news.', 15.46, {color: TEAL}]]} />
    <Line y={385} size={64} until={18.25} words={[['They', 16.02], ['noticed', 16.38], ['way', 16.74, {color: CREAM, block: TEAL}], ['less', 17.24, {color: CREAM, block: TEAL}]]} />
    <Line y={485} size={58} until={18.25} words={[['than', 17.56], ["you'd", 17.72], ['think.', 18.0]]} />

    <Line y={280} size={56} until={21.55} words={[['In', 18.62], ['2000,', 19.04, {color: CREAM, block: BLUE}], ['psychologist', 20.0]]} />
    <Line y={380} size={64} until={21.55} words={[['Thomas', 20.54, {color: BLUE}], ['Gilovich', 20.94, {color: BLUE}]]} />
    <Line y={290} size={49} weight={600} until={25.75} words={[['asked', 21.94 - 0.2], ['students', 21.94], ['to', 22.32], ['walk', 22.54], ['into', 22.8], ['a', 23.0], ['room', 23.18]]} />
    <Line y={400} size={54} until={25.75} words={[['wearing', 23.44], ['a', 23.78], ['really', 24.0]]} />
    <Line y={490} size={62} until={25.75} words={[['embarrassing', 24.52, {color: CREAM, block: CORAL}], ['T-shirt.', 25.12]]} />
    <Line y={290} size={56} until={28.4} words={[['They', 25.98], ['guessed', 26.4], ['about', 26.68]]} />
    <Line y={380} size={78} until={28.4} words={[['half', 26.94, {color: INK, block: YELLOW}], ['the', 27.32], ['room', 27.5]]} />
    <Line y={495} size={56} until={28.4} words={[['would', 27.72], ['notice.', 27.88]]} />
    <Line y={300} size={56} weight={600} until={31.1} words={[['The', 28.6], ['real', 28.88], ['number?', 29.08]]} />
    <Line y={400} size={72} until={31.1} words={[['About', 30.08], ['one', 30.32, {color: CREAM, block: TEAL}], ['in', 30.62, {color: CREAM, block: TEAL}], ['four.', 30.74, {color: CREAM, block: TEAL}]]} />

    <Line y={300} size={56} weight={600} until={33.4} words={[["It's", 31.6], ['called', 31.96], ['the', 32.24]]} />
    <Line y={390} size={84} until={33.4} words={[['spotlight', 32.52, {color: INK, block: YELLOW}], ['effect.', 32.96]]} />
    <Line y={280} size={56} until={36.4} words={[['We', 33.62], ['feel', 34.08], ['like', 34.34], ['a', 34.5], ['spotlight', 34.62, {color: INK, block: YELLOW}]]} />
    <Line y={380} size={64} until={36.4} words={[['is', 35.06], ['on', 35.3], ['us', 35.48, {color: CORAL}]]} />
    <Line y={280} size={54} until={40.85} words={[['but', 36.4 + 0.3], ["everyone's", 36.74], ['busy', 37.3], ['worrying', 37.56]]} />
    <Line y={370} size={54} until={40.85} words={[['about', 37.86], ['their', 38.06], ['own', 38.26, {color: CREAM, block: CORAL}], ['spotlight,', 38.44]]} />
    <Line y={475} size={64} until={40.85} words={[['including', 39.18 + 0.3], ['your', 40.02], ['crush.', 40.38, {color: CREAM, block: CORAL}]]} />
    <Line y={280} size={56} until={43.45} words={[['So', 41.0], ['that', 41.48], ['awkward', 41.66, {color: CORAL}], ['moment', 42.08]]} />
    <Line y={370} size={60} until={43.45} words={[['you', 42.38], ['replayed', 42.56], ['all', 43.06], ['night?', 43.1]]} />
    <Line y={280} size={58} until={46.1} words={[['They', 43.85], ['probably', 44.22], ['forgot', 44.58], ['it', 44.92]]} />
    <Line y={375} size={74} until={46.1} words={[['in', 45.14], ['5', 45.3, {color: CREAM, block: TEAL}], ['minutes.', 45.7, {color: CREAM, block: TEAL}]]} />
    <Line y={340} size={96} until={48.25} words={[['Relax.', 46.64]]} />
    <Line y={470} size={96} until={48.25} words={[['Be', 47.64, {color: CREAM, block: TEAL}], ['you.', 47.92, {color: CREAM, block: TEAL}]]} />
    <Line y={290} size={62} until={51.1} words={[['The', 48.65], ['spotlight', 48.9, {color: INK, block: YELLOW}], ['is', 49.3]]} />
    <Line y={390} size={72} until={51.1} words={[['a', 49.58], ['lot', 49.72], ['dimmer', 50.04, {color: CREAM, block: INK}]]} />
    <Line y={500} size={58} until={51.1} words={[['than', 50.36], ['it', 50.5], ['feels.', 50.62]]} />
    <Line y={350} size={80} until={52.65} words={[['This', 51.5], ['is', 51.98], ['a', 52.2], ['series.', 52.32, {color: CREAM, block: INK}]]} />
    <EndCard follow={53.2} tail={[['so', 54.02], ['you', 54.26], ["don't", 54.38], ['miss', 54.66], ['the', 54.84], ['next', 54.98], ['part.', 55.14, {color: CREAM, block: GREEN}]]} />
  </>
);

const ThumbArt = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform="translate(0 140)">
      <Room />
      <rect x={0} y={TOP + 14} width={1080} height={1200} fill="#1F2250" opacity={0.6} />
      <path d={beamPath(ME)} fill="#FFF6D8" />
      <Lamp x={ME} on={1} />
      <g transform={`translate(${ME} ${TORSO})`}>
        <Figure look={1} mood="unsure" brow={1} raise={1} hands={[[-112, -150], [112, -160]]} big={1.3} />
        <path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform="translate(72 -262) scale(1.6)" />
      </g>
      <g transform={`translate(${CRUSH} ${TORSO})`}>
        <Figure who="crush" look={0.6} brow={0} hands={[[-92, -24], [40, -86]]} />
        <rect x={32} y={-128} width={34} height={56} rx={7} fill={INK} />
      </g>
    </g>
    <rect x={0} y={1545} width={1080} height={375} fill="#FFE0EB" />
  </svg>
);

export const P15Thumbnail = () => (
  <Thumbnail
    tag="OFFICE PSYCHOLOGY · PART 15"
    lines={[['Your crush'], ['noticed way'], ['less', true]]}
    footer="The spotlight is dimmer than it feels."
    bg="#FFE0EB"
    logo="icons/whyvine-logo.png"
    art={<ThumbArt />}
  />
);

````

## `src/spotlight-reel.tsx`

````tsx
import {AbsoluteFill, Audio, interpolate, staticFile} from 'remotion';
import {acting, blend, Blobs, BLUE, Bubble, Figure, T, CORAL, CREAM, Cue, Desk, Ease, INK, Music, Person, prog, Sfx, span, SPARK, stageCamera, TEAL, track, useT, YELLOW} from './kit';
import {beamPath, Captions, CRUSH, FEET, Lamp, LAMP, ME, MOODS, P15_SECONDS, Room, TOP, TORSO, VOICE} from './spotlight';

// Office Psychology Part 15: the spotlight effect.
// The world: the water-cooler corner with a lamp that follows you along a ceiling rail. The 2000 study and the sleepless
// night open through an iris out of that lamp. At the end you turn the dimmer down and walk off, normally, with your crush.

const lin = (t: number, a: number, b: number, x: number, y: number) => interpolate(t, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const Drop = ({on, t, x = 72}: {on: number; t: number; x?: number}) => (
  <path d="M 0 -14 Q 10 0 0 8 Q -10 0 0 -14 Z" fill="#8FC8FF" stroke={INK} strokeWidth={3} transform={`translate(${x} ${-266 + 18 * ((t * 0.8) % 1)}) scale(1.4)`} opacity={on} />
);
const Eye = ({s = 1}: {s?: number}) => (
  <g transform={`scale(${s})`}>
    <path d="M -46 0 Q 0 -48 46 0 Q 0 48 -46 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    <circle r={18} fill={BLUE} /><circle r={8} fill={INK} />
  </g>
);
const Bowl = () => (
  <g>
    <path d="M -20 -14 q 6 -10 0 -18 M 4 -14 q 6 -10 0 -18" fill="none" stroke={INK} strokeWidth={4} opacity={0.4} />
    <path d="M -38 -6 Q 0 -22 38 -6" fill="#F4D58A" stroke={INK} strokeWidth={4} />
    <path d="M -42 -6 L 42 -6 Q 36 30 0 30 Q -36 30 -42 -6 Z" fill={BLUE} stroke={INK} strokeWidth={4} />
    <path d="M 10 -10 L 44 -40 M 18 -8 L 52 -34" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);

const Stage = ({b}: {b: boolean}) => {
  const t = useT();
  const {pose, blinkOf, talking, nodding, breathe} = acting(t);
  const on = 1 - prog(t, 52.6, 53.1);

  // you: walk in, freeze under the crush's look, wobble
  const out = lin(t, 51.2, 53.2, 0, 620);
  const inX = t < 2.5 ? lin(t, 0, 2.5, 40, 280) : track(t, [[2.5, 280], [4.0, ME]]);
  const youX = inX + out;
  const strolling = t < 2.5 || t > 51.2;
  const stumble = span(t, 2.5, 3.9, 0.15);
  const swing = strolling ? Math.sin(t * 9) * 22 : stumble * (Math.sin(t * 17) * 12 + 16);
  const bob = strolling ? -Math.abs(Math.sin(t * 9)) * 9 : -stumble * Math.abs(Math.sin(t * 17)) * 14;
  const weird = Math.max(span(t, 4.7, 6.5, 0.3), 0.45 * span(t, 31.8, 33.8, 0.4));
  const laugh = span(t, 6.8, 7.85, 0.2);
  const hide = span(t, 11.0, 14.6, 0.35);
  const reach = span(t, 48.3, 50.9, 0.4);
  const wave = span(t, 47.5, 48.3, 0.25);
  const calm = prog(t, 46.64, 47.5);
  const worried = Math.max(0, 1 - calm) * Math.max(span(t, 2.5, 14.6, 0.3), span(t, 31, 46, 0.3));
  const armSwing = strolling ? Math.sin(t * 9) * 26 : 0;
  const mixH = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  let L: [number, number] = [-92 + armSwing, -24];
  let R: [number, number] = [92 + armSwing, -24];
  L = mixH(L, [-118 + Math.sin(t * 7) * 18, -110 + Math.cos(t * 6) * 46], weird);
  R = mixH(R, [118 + Math.cos(t * 6.4) * 18, -130 + Math.sin(t * 7.3) * 46], weird);
  L = mixH(L, [-26, -206], hide);
  R = mixH(R, [26, -206], hide);
  L = mixH(L, [-178, -118], reach);
  R = mixH(R, [112, -230 + Math.sin(t * 14) * 12], wave);
  R = mixH(R, [40, -100], span(t, 33.9, 36.4, 0.4));

  // the crush
  const crushX = CRUSH + out;
  const looks = pose([[2.5, 11.3, 1], [47.5, 51.2, 1]]);
  const onPhone = Math.max(1 - prog(t, 2.3, 2.7), span(t, 11.4, 18.8, 0.4), span(t, 30.8, 39.2, 0.3));
  const crushWave = span(t, 47.9, 49.0, 0.3);
  const ownWorry = span(t, 39.3, 41.4, 0.3);
  let cR: [number, number] = mixH([92 + armSwing * (t > 51 ? 1 : 0), -24], [44, -88], onPhone);
  cR = mixH(cR, [54, -282], ownWorry);
  let cL: [number, number] = mixH([-92 + armSwing * (t > 51 ? 1 : 0), -24], [-112, -230 + Math.sin(t * 14) * 12], crushWave);

  // light
  const dim = 1 - prog(t, 48.9, 50.5);
  const beam = Math.max(prog(t, 2.5, 2.9) * (1 - 0.65 * prog(t, 15.3, 17.9)), prog(t, 31, 31.6)) * (t > 31 ? 0.1 + 0.9 * dim : 1);
  const dark = 0.62 * Math.max(prog(t, 2.5, 2.9) * (1 - 0.75 * prog(t, 15.3, 17.9)), prog(t, 31, 31.6)) * dim;
  const flick = beam * (1 - 0.06 * Math.abs(Math.sin(t * 5)));
  const gone = 1 - prog(t, 42.5, 42.6);
  const othersOn = [span(t, 37.3, 41.8, 0.4), span(t, 37.9, 41.8, 0.4)].map((v) => v * gone);
  const crushBeam = span(t, 39.5, 42, 0.4) * gone;
  const beams: [number, number][] = [[youX, flick], [110, othersOn[0]], [970, othersOn[1]], [CRUSH, crushBeam]];
  const aX = lin(t, 36.3, 37.3, -160, 110);
  const bX = lin(t, 36.7, 37.8, 1240, 970);
  const walkA = t > 36.3 && t < 37.3;
  const walkB = t > 36.7 && t < 37.8;

  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <mask id="p15-dark" maskUnits="userSpaceOnUse" x={-300} y={TOP} width={1700} height={1400}>
          <rect x={-300} y={TOP} width={1700} height={1400} fill="#fff" />
          {beams.map(([x, b], i) => <path key={i} d={beamPath(x)} fill="#000" opacity={b} />)}
        </mask>
      </defs>
      <g opacity={on} transform={stageCamera(t, [[5.0, 7.9, 0.08, ME], [33.6, 36.2, 0.1, ME], [47.5, 48.4, 0.05, 540]], b ? TORSO - 218 : TOP)}>
        <Room knob={1 - 0.9 * prog(t, 48.9, 50.5)} bubble={t * 0.3} b={b} />
        {!b && <rect x={-300} y={TOP + 14} width={1700} height={1300} fill="#1F2250" opacity={dark} mask="url(#p15-dark)" />}
        {beams.map(([x, k], i) => (i === 0 || k > 0.01 ? <Lamp key={i} x={x} on={k} b={b} /> : null))}

        {/* the other two, each worrying about themselves */}
        {t > 36.2 && t < 42.5 && (
          <>
            <g transform={`translate(${aX} ${TORSO - (walkA ? Math.abs(Math.sin(t * 11)) * 10 : 0)})`}>
              <ellipse cy={150} rx={80} ry={11} fill={INK} opacity={0.12} />
              <Figure who="other" shirt={YELLOW} hair="#6B4A2E" swing={walkA ? Math.sin(t * 11) * 22 : 0} mood={othersOn[0] > 0.5 ? 'unsure' : 'flat'} brow={othersOn[0]} blink={blinkOf(1.2)} nod={5 * othersOn[0]} hands={[[-92, -24], mixH([92, -24], [40, -60], othersOn[0])]}>
                <path d="M -22 -96 q 10 -20 26 -8 q 22 2 12 22 q -4 22 -24 14 q -22 -4 -14 -28 Z" fill="#8A5A34" />
              </Figure>
            </g>
            <g transform={`translate(${bX} ${TORSO - (walkB ? Math.abs(Math.sin(t * 11)) * 10 : 0)})`}>
              <ellipse cy={150} rx={80} ry={11} fill={INK} opacity={0.12} />
              <Figure who="other" shirt="#B9A6F0" hair="#5A3A2A" swing={walkB ? Math.sin(t * 11) * 22 : 0} mood={othersOn[1] > 0.5 ? 'unsure' : 'flat'} brow={othersOn[1]} look={-0.3} blink={blinkOf(2.1)} tilt={4 * othersOn[1] * Math.sin(t * 2)} hands={[mixH([-92, -24], [-30, -70], 1), mixH([92, -24], [30, -70], 1)]}>
                <rect x={-34} y={-100} width={68} height={50} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
                <path d="M -20 -84 L 20 -84 M -20 -70 L 8 -70" stroke={INK} strokeWidth={4} />
              </Figure>
            </g>
            <Ease x={125} y={925} on={othersOn[0]}><Bubble w={178} h={78}><T s={25}>my shirt?!</T></Bubble></Ease>
            <Ease x={955} y={925} on={othersOn[1]}><Bubble w={178} h={78}><T s={25}>my slides?!</T></Bubble></Ease>
          </>
        )}

        {/* the crush */}
        <g transform={`translate(${crushX} ${TORSO - (t > 51.2 ? Math.abs(Math.sin(t * 9 + 1)) * 9 : 0)}) scale(1 ${breathe(1)})`}>
          <ellipse cy={150} rx={80} ry={11} fill={INK} opacity={0.12} />
          <Figure
            who="crush"
            swing={t > 51.2 ? Math.sin(t * 9 + 1) * 22 : 0}
            look={t > 51.3 ? -0.6 : -0.9 * looks + 0.4 * onPhone + 0.2 * Math.sin(t * 0.9)}
            nod={7 * onPhone + nodding([[16.4, 18.2, 3]])}
            blink={blinkOf(1.7)}
            brow={0.8 * ownWorry}
            raise={pose([[2.5, 3.6, 0.8], [7.0, 7.9, 1], [9.0, 9.6, 0.6]])}
            tilt={pose([[2.6, 4.2, -4], [8.9, 10.2, 4], [39.5, 41.5, -5]])}
            talk={talking([[10.38, 11.05, 0.9], [48.0, 48.4, 0.7]])}
            mood={ownWorry > 0.5 ? 'unsure' : 'happy'}
            hands={[cL, cR]}
          />
          <g opacity={onPhone}><rect x={34} y={-132} width={34} height={58} rx={7} fill={INK} /><circle cx={46} cy={-84} r={13} fill="#F2C29F" /></g>
        </g>

        {/* you */}
        <g transform={`translate(${youX} ${TORSO + bob}) scale(1 ${breathe(0)})`}>
          <ellipse cy={150 - bob} rx={80} ry={11} fill={INK} opacity={0.12} />
          <Figure
            swing={swing}
            look={t < 2.5 ? 0.8 : t > 51.2 ? 0.8 : pose([[2.5, 4.6, 1], [4.7, 5.5, -0.8], [5.5, 6.4, 0.8], [6.6, 11.0, 1], [14.6, 18.6, 0.7], [36.4, 37.5, -0.8], [37.5, 38.6, 0.8], [39.3, 41, 1], [47.2, 48.4, 1], [48.4, 50.8, -1], [50.8, 51.2, 0.8]])}
            blink={Math.max(blinkOf(0), pose([[46.7, 47.5, 1]]))}
            brow={0.9 * worried * (1 - pose([[36.6, 41, 0.8]]))}
            raise={pose([[2.5, 4.2, 1], [8.7, 9.5, 0.8], [37.5, 41, 0.9]])}
            tilt={stumble * Math.sin(t * 8) * 6 + pose([[6.8, 7.8, -6], [46.7, 47.5, -3]])}
            nod={pose([[46.7, 47.5, 6]])}
            mood={t < 2.5 || calm > 0.5 || (t > 15.4 && t < 18.8) ? 'happy' : 'unsure'}
            talk={Math.max(laugh * (0.6 + 0.4 * Math.abs(Math.sin(t * 16))), talking([[8.72, 9.24, 0.9], [47.9, 48.3, 0.8]]))}
            hands={[L, R]}
            big={1 + 0.6 * weird}
          />
          <Drop t={t} on={Math.max(span(t, 2.7, 4.5, 0.2), span(t, 9.0, 11.0, 0.3), span(t, 33.9, 36.4, 0.3)) } />
        </g>

        {/* hook props */}
        <Ease x={CRUSH} y={930} on={span(t, 2.5, 4.3, 0.2)} s={0.8}><Bubble w={84} h={84}><T s={56} c={CORAL}>!</T></Bubble></Ease>
        {[0, 1, 2].map((i) => (
          <Ease key={i} x={ME - 120 + i * 120} y={925 - i * 22} on={span(t, 6.88 + i * 0.2, 7.85, 0.2)} s={0.9 + i * 0.22}>
            <g transform={`rotate(${Math.sin(t * 12 + i) * 4})`}><T s={56} c={CORAL}>HA</T></g>
          </Ease>
        ))}
        <Ease x={ME - 20} y={945} on={span(t, 8.72, 11.2, 0.25)}><Bubble w={230} h={84} tail={1}><T s={36}>You too!</T></Bubble></Ease>
        <Ease x={CRUSH + 60} y={945} on={span(t, 10.38, 11.35, 0.25)}><Bubble w={370} h={84} tail={-1}><T s={32}>Enjoy your lunch!</T></Bubble></Ease>
        {/* good news: the eye you imagined shrinks; they were thinking about noodles */}
        <Ease x={CRUSH} y={915} on={span(t, 14.7, 17.1, 0.35)}><Eye s={1.7 - 1.35 * prog(t, 16.38, 17.0)} /></Ease>
        <Ease x={CRUSH} y={910} on={span(t, 17.24, 18.9, 0.3)}>
          <Bubble w={190} h={120}><Bowl /></Bubble>
          <circle cx={20} cy={78} r={9} fill={CREAM} stroke={INK} strokeWidth={3} />
        </Ease>
        <Ease x={CRUSH} y={925} on={span(t, 39.9, 41.8, 0.3) * gone}><Bubble w={178} h={78}><T s={25}>my hair?!</T></Bubble></Ease>
        {/* be you */}
        <Ease x={ME} y={945} on={span(t, 47.92, 49.0, 0.25)}><Bubble w={130} h={80} tail={1}><T s={36}>Hi!</T></Bubble></Ease>
        <Ease x={CRUSH} y={945} on={span(t, 48.2, 49.4, 0.25)}><Bubble w={130} h={80} tail={-1}><T s={36}>Hey!</T></Bubble></Ease>
        {[0, 1, 2, 3, 4].map((i) => {
          const s = span(t, 50.1 + i * 0.12, 51.8, 0.4);
          return s > 0.01 ? <path key={i} d={SPARK} fill={YELLOW} stroke={INK} strokeWidth={1.5} transform={`translate(${440 + i * 55} ${960 + Math.sin(i * 2 + t * 2) * 24}) scale(${s})`} /> : null;
        })}
      </g>
    </svg>
  );
};

/* ---------- 2000: the T-shirt study ---------- */

const ROW: [number, number][] = [[170, 1310], [415, 1310], [665, 1310], [910, 1310], [170, 1540], [415, 1540], [665, 1540], [910, 1540]];
const GUESS = [0, 2, 5, 7];
const REAL = [2, 5];
const Study = ({b}: {b: boolean}) => {
  const t = useT();
  const {blinkOf, pose} = acting(t);
  const x = lin(t, 22.4, 24.2, 150, 540);
  const walking = t > 22.4 && t < 24.2;
  const guess = span(t, 26.9, 28.5, 0.3);
  const relief = prog(t, 30.3, 30.8);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect width={1080} height={1920} fill="#EFE6D2" />
      {!b && <rect y={1240} width={1080} height={700} fill="#DCCDB2" />}
      <rect y={1238} width={1080} height={5} fill={INK} opacity={b ? 0.12 : 0.2} />
      <rect x={60} y={900} width={170} height={340} rx={6} fill="#A67C52" stroke={INK} strokeWidth={5} />
      <circle cx={208} cy={1075} r={8} fill={INK} />
      <Ease x={600} y={870} on={span(t, 20.54, 22.0, 0.35)}>
        <rect x={-320} y={-62} width={640} height={124} rx={20} fill={CREAM} stroke={INK} strokeWidth={5} />
        <rect x={-30} y={-76} width={60} height={26} rx={9} fill={INK} />
        <T s={40} y={-16}>Thomas Gilovich</T>
        <T s={25} y={28}>the T-shirt experiment · 2000</T>
      </Ease>
      {/* the student in the shirt */}
      <g opacity={prog(t, 22.3, 22.7)} transform={`translate(${x} ${1120 - (walking ? Math.abs(Math.sin(t * 10)) * 9 : 0)}) scale(0.85)`}>
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M 0 -105 L 0 -150" transform={`translate(0 -75) rotate(${-75 + i * 30})`} stroke={CORAL} strokeWidth={6} strokeLinecap="round" opacity={span(t, 24.5, 25.7, 0.25)} />)}
        <Figure who="other" shirt="#F78FB3" hair="#3B2A20" swing={walking ? Math.sin(t * 10) * 22 : 0} mood={relief > 0.5 ? 'happy' : 'unsure'} brow={1 - relief} raise={pose([[24.5, 25.6, 1], [29.6, 30.6, 1]])} look={0.9 * Math.sin(t * 1.7)} blink={blinkOf(0)} tilt={pose([[24.5, 26.4, -5]])} hands={[[-84, -24], [84, -24]]}>
          <circle cy={-74} r={40} fill={YELLOW} stroke={INK} strokeWidth={4} />
          <circle cx={-13} cy={-86} r={5} fill={INK} /><circle cx={13} cy={-86} r={5} fill={INK} />
          <ellipse cy={-64} rx={20} ry={10} fill="#FF8A3D" stroke={INK} strokeWidth={3} />
          <path d="M -8 -114 q -2 -18 8 -14 q 10 -4 8 14" fill={YELLOW} stroke={INK} strokeWidth={4} />
          <Drop t={t} on={span(t, 24.5, 28.6, 0.3)} />
        </Figure>
      </g>
      {/* the room: who notices */}
      {ROW.map(([rx, ry], i) => {
        const g = GUESS.includes(i) ? guess * prog(t, 26.94 + GUESS.indexOf(i) * 0.15, 27.2 + GUESS.indexOf(i) * 0.15) : 0;
        const r = REAL.includes(i) ? prog(t, 30.3 + REAL.indexOf(i) * 0.3, 30.6 + REAL.indexOf(i) * 0.3) : 0;
        const lit = Math.max(g, r);
        return (
          <g key={i} transform={`translate(${rx} ${ry}) scale(0.62)`}>
            <circle cy={-200} r={100} fill={g > r ? YELLOW : TEAL} opacity={0.4 * lit} />
            <Person gray={r < 0.4} shirt={TEAL} hair={i % 2 ? '#3B2A20' : '#16161D'} look={lit > 0.3 ? (540 - rx) / 400 : 0.5 * Math.sin(t * 0.8 + i * 2)} raise={lit} brow={0} blink={blinkOf(i * 0.7)} nod={lit > 0.3 ? -3 : 5 + 3 * Math.sin(t * 1.4 + i)} mood={r > 0.4 ? 'happy' : 'flat'} />
            <g opacity={1 - r}><path d="M -40 -30 L 40 -30 L 40 -74 L 0 -64 L -40 -74 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M 0 -64 L 0 -30" stroke={INK} strokeWidth={3} /></g>
            <g transform="translate(0 -312)" opacity={lit}><Eye s={0.8} /></g>
          </g>
        );
      })}
      <Ease x={280} y={835} on={span(t, 26.94, 31.9, 0.3)}>
        <Bubble w={340} h={84} fill={YELLOW}><T s={34}>Guess: ~ half</T></Bubble>
      </Ease>
      <Ease x={800} y={835} on={prog(t, 30.3, 30.7)}>
        <Bubble w={340} h={84} fill={TEAL}><T s={34} c={CREAM}>Real: ~ 1 in 4</T></Bubble>
      </Ease>
    </svg>
  );
};

/* ---------- the night you replayed it, and what they did ---------- */

const Night = () => {
  const t = useT();
  const {blinkOf, talking} = acting(t);
  const up = prog(t, 43.6, 44.3);
  const n = Math.min(47, 1 + Math.floor(Math.max(0, t - 41.6) * 18));
  const fade = prog(t, 44.9, 45.7);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect width={1080} height={1920} fill="#C9CDEB" />
      <rect y={TOP} width={1080} height={1200} fill="#2B3566" />
      {[[90, 800], [200, 880], [960, 830], [880, 960], [120, 1010], [1000, 1080]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#FFF4D6" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
      <g transform={`translate(0 ${-150 * up})`}>
        {/* bed */}
        <rect x={180} y={1040} width={28} height={330} rx={12} fill="#8A5A34" />
        <rect x={200} y={1240} width={690} height={90} rx={16} fill="#A67C52" />
        <rect x={215} y={1190} width={210} height={70} rx={30} fill="#FFFFFF" />
        <g transform="translate(470 1205) rotate(-90)">
          <Person shirt={TEAL} mood="unsure" brow={1} blink={blinkOf(0) * 0.6} look={0.7 + 0.3 * Math.sin(t * 2)} tilt={4 * Math.sin(t * 1.6)} />
        </g>
        <path d="M 405 1300 L 405 1170 Q 440 1120 560 1135 L 800 1140 Q 890 1150 890 1240 L 890 1300 Z" fill={BLUE} />
        <path d="M 405 1170 Q 440 1120 560 1135 L 560 1160 Q 450 1150 405 1200 Z" fill="#E2E7FF" />
      </g>
      <g opacity={1 - up}>
        {[0, 1, 2].map((i) => <circle key={i} cx={330 + i * 34} cy={1090 - i * 34} r={9 + i * 4} fill={CREAM} stroke={INK} strokeWidth={3} />)}
        <g transform={`translate(590 ${905 + Math.sin(t * 2) * 5})`}>
          <rect x={-270} y={-105} width={540} height={200} rx={70} fill={CREAM} stroke={INK} strokeWidth={5} />
          <g transform="translate(-150 78) scale(0.5)"><Person shirt={TEAL} mood="unsure" brow={1} look={1} talk={talking([[41.4, 43.6, 1]])} /></g>
          <g transform="translate(-10 -30)"><Bubble w={170} h={60} tail={-1} fill="#FFFFFF"><T s={26}>You too!</T></Bubble></g>
          <g transform="translate(150 -20)">
            <path d="M 34 -20 A 40 40 0 1 0 40 8" fill="none" stroke={CORAL} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-t * 160})`} />
            <T s={28} c={CORAL}>×{n}</T>
          </g>
        </g>
      </g>
      {/* them, five minutes later */}
      <g transform={`translate(0 ${(1 - up) * 800})`}>
        <rect y={1200} width={1080} height={760} fill="#FFF0C7" />
        <rect y={1200} width={1080} height={10} fill={INK} />
        <g transform="translate(540 1600)">
          <Figure who="crush" look={0.3 * Math.sin(t * 1.5)} brow={0} blink={blinkOf(1)} nod={4 * Math.abs(Math.sin(t * 5))} talk={0.5 * Math.abs(Math.sin(t * 6)) * prog(t, 45.2, 45.6)} hands={[[-70, -20], [60, -60 - 50 * Math.abs(Math.sin(t * 3))]]} />
        </g>
        <rect x={300} y={1568} width={480} height={30} rx={10} fill={INK} />
        <g transform="translate(540 1540)"><Bowl /></g>
        <g transform={`translate(250 ${1340 - 40 * fade})`} opacity={prog(t, 44.2, 44.5) * (1 - fade)}>
          <Bubble w={210} h={78} tail={1}><T s={30}>You too!</T></Bubble>
        </g>
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={180 + i * 36} cy={1320 - 60 * prog(t, 45.0, 46.1) + (i % 2) * 18} r={7 * (1 - prog(t, 45.2, 46.1))} fill={CORAL} opacity={fade} />)}
        <g transform="translate(840 1350)">
          <circle r={72} fill={CREAM} stroke={INK} strokeWidth={6} />
          <rect x={-10} y={-92} width={20} height={20} rx={4} fill={INK} />
          <path d={`M 0 0 L 0 -62 A 62 62 0 0 1 ${62 * Math.sin(Math.PI / 6 + 0.1)} ${-62 * Math.cos(Math.PI / 6 + 0.1)} Z`} fill={TEAL} opacity={0.7 * prog(t, 45.1, 45.5)} />
          <T s={32} y={30}>5 min</T>
        </g>
      </g>
    </svg>
  );
};

// Version B: one full-frame tint, no panels. The bed drifts out to the left as their lunch drifts in from the right.
const NightB = () => {
  const t = useT();
  const {blinkOf, talking} = acting(t);
  const go = prog(t, 43.3, 44.5);
  const n = Math.min(47, 1 + Math.floor(Math.max(0, t - 41.6) * 18));
  const fade = prog(t, 45.0, 45.8);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect width={1080} height={1920} fill={blend([[0, '#CDD3F2'], [43.6, '#FFF0C7']], t)} />
      <rect x={0} y={FEET - 2} width={1080} height={5} fill={INK} opacity={0.12} />
      <g transform={`translate(${-1150 * go} 0)`}>
        <g transform="translate(880 830)">
          <path d="M 14 -46 A 48 48 0 1 0 46 22 A 40 40 0 1 1 14 -46 Z" fill={YELLOW} stroke={INK} strokeWidth={5} />
          {[[-110, 70], [50, 120], [90, -50]].map(([x, y], i) => <path key={i} d={SPARK} fill="#FFFFFF" transform={`translate(${x} ${y}) scale(${0.8 + 0.3 * Math.sin(t * 2 + i * 2)})`} />)}
        </g>
        <g transform="translate(0 110)">
          <ellipse cx={545} cy={1338} rx={380} ry={12} fill={INK} opacity={0.1} />
          <rect x={180} y={1040} width={28} height={296} rx={12} fill="#8A5A34" />
          <rect x={862} y={1230} width={28} height={106} rx={12} fill="#8A5A34" />
          <rect x={200} y={1240} width={690} height={70} rx={16} fill="#A67C52" />
          <rect x={215} y={1190} width={210} height={70} rx={30} fill="#FFFFFF" />
          <g transform="translate(470 1205) rotate(-90)">
            <Person shirt={TEAL} mood="unsure" brow={1} blink={blinkOf(0) * 0.6} look={0.7 + 0.3 * Math.sin(t * 2)} tilt={4 * Math.sin(t * 1.6)} />
          </g>
          <path d="M 405 1300 L 405 1170 Q 440 1120 560 1135 L 800 1140 Q 890 1150 890 1240 L 890 1300 Z" fill={BLUE} />
          <path d="M 405 1170 Q 440 1120 560 1135 L 560 1160 Q 450 1150 405 1200 Z" fill="#E2E7FF" />
        </g>
        {[0, 1, 2].map((i) => <circle key={i} cx={310 + i * 34} cy={1200 - i * 40} r={9 + i * 4} fill={CREAM} stroke={INK} strokeWidth={3} />)}
        <g transform={`translate(500 ${985 + Math.sin(t * 2) * 5})`}>
          <rect x={-270} y={-105} width={540} height={200} rx={70} fill={CREAM} stroke={INK} strokeWidth={5} />
          <g transform="translate(-150 78) scale(0.5)"><Person shirt={TEAL} mood="unsure" brow={1} look={1} talk={talking([[41.4, 43.6, 1]])} /></g>
          <g transform="translate(-10 -30)"><Bubble w={170} h={60} tail={-1} fill="#FFFFFF"><T s={26}>You too!</T></Bubble></g>
          <g transform="translate(150 -10)">
            <path d="M 34 -20 A 40 40 0 1 0 40 8" fill="none" stroke={CORAL} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-t * 160})`} />
            <T s={28} c={CORAL}>×{n}</T>
          </g>
        </g>
      </g>
      <g transform={`translate(${1150 * (1 - go)} 0)`}>
        <ellipse cx={540} cy={FEET + 4} rx={260} ry={12} fill={INK} opacity={0.1} />
        <g transform={`translate(540 ${TORSO})`}>
          <Figure who="crush" look={0.3 * Math.sin(t * 1.5)} brow={0} blink={blinkOf(1)} nod={4 * Math.abs(Math.sin(t * 5))} talk={0.5 * Math.abs(Math.sin(t * 6)) * prog(t, 45.2, 45.6)} hands={[[-70, -20], [60, -60 - 50 * Math.abs(Math.sin(t * 3))]]} />
        </g>
        <g transform="translate(540 1272)"><Desk w={460} /><g transform="translate(0 -30)"><Bowl /></g></g>
        <g transform={`translate(250 ${960 - 40 * fade})`} opacity={1 - fade}>
          <Bubble w={210} h={78} tail={1}><T s={30}>You too!</T></Bubble>
        </g>
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={180 + i * 36} cy={930 - 70 * prog(t, 45.3, 46.1) + (i % 2) * 18} r={8 * (1 - prog(t, 45.4, 46.1))} fill={CORAL} opacity={prog(t, 45.5, 45.8)} />)}
        <g transform="translate(830 960)">
          <circle r={84} fill={CREAM} stroke={INK} strokeWidth={6} />
          <rect x={-10} y={-106} width={20} height={22} rx={4} fill={INK} />
          <path d={`M 0 0 L 0 -70 A 70 70 0 0 1 35 ${-70 * Math.cos(Math.PI / 6)} Z`} fill={TEAL} opacity={0.8 * prog(t, 45.1, 45.5)} />
          <T s={34} y={30}>5 min</T>
        </g>
      </g>
    </svg>
  );
};

const Iris = ({from, to, children}: {from: number; to: number; children: React.ReactNode}) => {
  const t = useT();
  const open = prog(t, from, from + 1.1);
  const close = prog(t, to, to + 0.65);
  if (open <= 0 || close >= 1) return null;
  const r = close > 0 ? 2100 * Math.pow(1 - close, 2) : 40 + 2060 * open;
  return (
    <>
      <AbsoluteFill style={{clipPath: `circle(${r}px at ${ME}px ${LAMP}px)`}}>{children}</AbsoluteFill>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <circle cx={ME} cy={LAMP} r={r} fill="none" stroke={YELLOW} strokeWidth={16} opacity={(open < 0.98 || close > 0.02 ? 1 : 0) * Math.min(1, r / 160)} />
      </svg>
    </>
  );
};

const CUES: Cue[] = [
  [2.5, 'lever', 0.25], // the spotlight snaps on
  [8.72, 'pop', 0.15], // You too!
  [11.0, 'thud', 0.14], // mortified
  [13.66, 'chime', 0.18], // Part 15
  [17.24, 'pop', 0.15], // noodles
  [18.62, 'whoosh', 0.4],
  [20.54, 'pop', 0.15], // Gilovich
  [24.52, 'thud', 0.12], // the shirt
  [26.94, 'tick', 0.15], // the guess
  [30.32, 'ding', 0.2], // the real number
  [31.1, 'whoosh', 0.4],
  [37.3, 'lever', 0.18], [37.9, 'lever', 0.18], [39.5, 'lever', 0.22], // their own spotlights
  [41.0, 'whoosh', 0.35],
  [45.3, 'ding', 0.18], // forgotten
  [46.1, 'whoosh', 0.35],
  [47.92, 'pop', 0.15], // Hi!
  [48.9, 'tick', 0.18], // the dimmer turns
  [50.2, 'chime', 0.25],
];
const MUSIC: [number, number][] = [[0, 0], [1.5, 0.12], [52.6, 0.12], [53.2, 0.18], [55.6, 0.28], [56.2, 0.28], [57, 0]];

export const SpotlightReel = ({b = false}: {b?: boolean}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: blend(MOODS, t)}}>
      <Audio src={staticFile(VOICE)} />
      <Sfx cues={CUES} gain={1.5} />
      <Music src="music/curious-ambience.mp3" keys={MUSIC} />
      <Blobs t={t} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * (t / P15_SECONDS)})`}}>
        <Stage b={b} />
        <Iris from={18.62} to={31.1}><Study b={b} /></Iris>
        <Iris from={41.0} to={46.1}>{b ? <NightB /> : <Night />}</Iris>
        <Captions />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

````
