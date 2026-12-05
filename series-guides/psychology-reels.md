# Whyvine office psychology reels: the complete guide

A voiceover explains one psychology effect from office life (with one real study). The video is a fully animated 9:16 reel: flat pastel characters act the story, captions appear word by word on the voice, and it ends on the Whyvine sign-off. This guide holds every rule and number needed to make one.

Current state: Parts 1–25 were made and are all deleted (2026-12-04); this guide is their spec. The next one is **Part 26**. Parts 1–22 were deleted; their ideas are listed under "Past worlds" so you never repeat them.

---

## 1. The house style in one paragraph

One continuous scene on a soft pastel background, no hard cuts. Flat cartoon office workers (round heads, dot eyes, rounded bodies, thin ink accents, no gradients) who keep acting all the time: they blink, look at whoever is talking, nod, type, and react. Captions in Sora 800 at the top, one sentence at a time, each word easing in on its spoken time with at most one or two key words on a rounded colour block. Gentle motion everywhere: ease-out, no bounce, no spin. A study opens as an "iris" out of a story object into its own little world, then closes back. The last ~4 s are the Whyvine end card: "Follow", the logo, "Notice the why."

The user's verdict history: the kinetic version was "too much movement", the calm version was "too dull", the balanced version was "great". Stay balanced.

---

## 2. Rules from the user (never break)

1. **Every reel is its own story with its own world.** Same house style, never the same staging. Pick cast, places, props, central object and camera from this script. Don't copy the previous part's setup (e.g. two people at two desks). If the story is about one person, centre one person.
2. **Best version first.** "Why do you always settle for the normal thing?" Do a second design pass on the main object, look at frames large, check densely (section 15) and fix everything before showing anything.
3. **Text stays calm, everything else acts.** No extra text animation beyond the word ease-in.
4. **Every character has a story purpose.** No extras. A side character carries a beat of the script and appears only for that beat.
5. **Event props appear only during their event,** then get cleared. Only story-earned props (a star sticker, a "dependable" tag) may stay.
6. **Framing:** one person → centred (x 540). Two → on the thirds (≈ x 360 / 720). When someone enters or leaves, pan the camera to reframe.
7. **No split backgrounds.** One continuous pastel frame; never a dark room block or separate text panel.
8. **No brand logos or real people's pictures.** Brand or celebrity names only as words, or leave them out.
9. **Keep gags tasteful.**
10. **Full auto.** When the user says "make it", run the whole pipeline end to end without asking questions.
11. **Sound in every video** (effects + music), and always tell the user the sounds were picked by title and ask them to listen.

---

## 3. Toolchain and project layout

- **Remotion 4** (React → video), TypeScript, `@remotion/google-fonts` (Sora).
- **faster-whisper** `large-v3-turbo` in `.venv` for word timestamps.
- **ffmpeg** for levelling, checks and contact sheets.

```
01_raw/            Remotion public dir (staticFile root)
  voice/partNN.mp3   the voiceover
  music/curious-ambience.mp3
  sfx/*.mp3          the shared effect pack
  icons/whyvine-logo.png   transparent logo
03_transcripts/    Whisper JSON
04_exports/        partNN-<topic>.mp4 + partNN-<topic>-thumbnail.png
src/kit.tsx        shared pieces (import, never copy)
src/thumbnail.tsx  cover template
src/<topic>-reel.tsx + src/<topic>-words.json   one video
src/Root.tsx       registers every Composition and Still
scripts/transcribe.py, scripts/stills.mjs
```

Composition: `width 1080, height 1920, fps 30, durationInFrames = SECONDS * 30`, where SECONDS = voice length + about 1 s (Part 25: 75 s).

---

## 4. Pipeline, step by step

1. **Voice in.** Put it in `01_raw/voice/partNN.mp3`. Back up the raw file, then level it:
   `ffmpeg -i raw.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -b:a 192k 01_raw/voice/partNN.mp3`
   (raw ElevenLabs files can be at −31 LUFS).
2. **Transcribe:** `.venv/bin/python scripts/transcribe.py 01_raw/voice/partNN.mp3` → `03_transcripts/partNN.json`. The VAD can drop whole phrases; if a phrase is missing, re-run with `vad_filter=False`. ElevenLabs emotion tags (laughs, sighs) leave no words: find them as loud audio inside a transcript gap.
3. **Words file** `src/<topic>-words.json`: an array of `[word, start, end]`. Clean it: merge tokens that start with "-" or "," into the previous word; fix misheard names (Whisper wrote "Voll" for Vul, "Zionch" for Zajonc, "Yvine"/"Why Vine" for **Whyvine**).
4. **Split the script into 6–8 beats** and design the world (section 5). Write down, per beat: place, who acts, central prop, camera.
5. **Write the reel file** (section 12 skeleton): captions, scene, acting, iris, end card, sound, thumbnail.
6. **Register** a `Composition` and a thumbnail `Still` in `src/Root.tsx`; add `render:partNN` and `thumbnail:partNN` scripts to `package.json`.
7. **Check stills while building** (section 15), then **render** the full video and **check the final render densely**.
8. **Render the cover**, look at it full size.
9. **Update notes:** series table and lessons log in `PSYCHOLOGY_VIDEO_STYLE.md`.

---

## 5. Building the world (the creative part)

- Read the script and pick **one place per story** that the script implies (a December party, a 9:40 PM desk then a meeting room, a rainy Monday meeting…). Give it recognisable furniture: chairs with backrests, a table that hides the lower body, a screen, a glass wall with the city, mugs, notepads, a clock, a window with rain.
- Pick a **central object** that carries the idea (a halo, a flame in the chest, a group-chat photo, a joke bubble). The study opens out of it.
- **Cast** from the recurring set (section 7). Each one has a job in the script.
- **Camera:** a different move each time: stage zoom toward whoever the line is about, a pan through places (Part 24 panned from the night desk past a "NEXT DAY · 10 AM" wall into the meeting room), an iris into a study.
- **Past worlds (don't repeat):** two desks + boss (1–3), lonely full office (4), resigned friend (5), intermittent reinforcement (6), the bridge (unnumbered), cyberball lunch (8), one-word replies (9), the promotion bus (10), saying no (11), Sunday scaries (12), impostor (13), leaving on time (14), spotlight (15), rosy past (16), confidence (17), ambiguity (18), chameleon mirroring (19), "can we talk?" (20), last day (21), cockroach audience (22), December party photo / cheerleader effect (23), stolen credit in a meeting / ultimatum game (24), rainy Monday meeting humour (25).

---

## 6. Colours, type, layout

**Colours** (flat, no gradients on objects):

| Name | Hex | Use |
|---|---|---|
| Ink | `#1C1B26` | text, outlines, desks |
| Character ink | `#16161D` | hair, eyes, mouths |
| Skin | `#F2C29F` | faces and hands |
| Coral | `#FF5B4A` | emotional words, hearts, the crush's shirt |
| Blue | `#3B5BFF` | concept words, the boss's shirt |
| Teal | `#14B8A6` | second concept words, "you"'s shirt |
| Yellow | `#FFC83D` | spotlight, final question word, iris ring |
| Cream | `#FFFDF8` | text on colour blocks |
| Brand green | `#214C3B` | end card "why." only |
| Grey | `#9A9AA8` | strangers (`gray` prop) |

**Background tints**, one per beat, blended over ~1.2 s (from 0.3 s before to 0.9 s after a beat time): cream `#F7F1E5`, peach `#FDE4D6`, periwinkle `#E2E7FF`, mint `#D9F2EC`, butter `#FFF0C7`, pink `#FFE0EB`, lavender `#EDE6FF`; end card cream `#F4EFE7`. Use `blend(MOODS, t)`. Five soft white circles (opacity 0.32) drift behind everything (`Blobs`).

**Type:** Sora (Google font) weight 800 for captions, 600 for small lead-ins ("Follow"). Sentence case, letter-spacing −0.02em, line-height 1.12. Sizes: normal 56–80, punch line 90–120, lead-in 56–64.

**Layout bands (fixed since Part 25; nothing leaves its band):**

| Band | y range | What goes there |
|---|---|---|
| Captions | 246–520 | one sentence, max 2 lines |
| Pop-ups | 540–700 | tags, cards, speech bubbles, pills |
| Wall props | 720–900 | whiteboard, window, clock, screen |
| Reaction labels | ~950 | one short label per head ("HA HA") |
| Heads | ~1010+ | characters; seated people at SEAT_Y ≈ 1300 |
| Floor | ~1450 | thin floor line, shadows at FLOOR + 150 |

Reels safe area: everything important within y 250–1500 (apps cover the top and bottom).

---

## 7. Characters (all from `src/kit.tsx`)

**`Person`** (origin = bottom of the torso): torso path `M -78 0 L -78 -92 Q -78 -158 0 -158 Q 78 -158 78 -92 L 78 0 Z` in the shirt colour; head circle r 56 at y −218; hair cap; dot eyes (rx 6) at x ±20, y −216; mouth at y −190. Props:
- `mood`: `happy` (smile + coral blush circles at ±34), `flat`, `unsure`
- `look` −1..1 (eyes shift 8 px), `blink` 0..1, `tilt` degrees (head roll around y −165), `nod` px, `talk` 0..1 (open ellipse mouth)
- `brow` −1 angry .. 1 worried (only drawn if passed), `raise` 0..1 (surprise lift 9 px)
- `gray` makes a stranger, `helmet` colour for a soldier

**`Figure`**: Person + arms (28 px stroke in shirt colour, skin hand dots r 17) + optional `Legs` (146 px). `who`: `you` (teal), `crush` (coral, long brown hair via `Them`), `boss` (blue, grey hair, ink tie via `Boss`), `other`. `hands=[[x,y],[x,y]]` places hands (shoulders at ±64, −118). `legs={false}` for anyone seated behind a table.

**Recurring cast** (keep identical across parts):
- **You:** teal shirt, black hair.
- **The coworker / crush:** coral shirt, long brown hair (`Them`). In Part 24 a yellow-shirt version was Priya.
- **The boss:** blue shirt, grey hair, ink tie, often a clipboard.
- New named side characters (e.g. Alex who steals credit) get their own shirt colour and exist only for their beat.

**Acting** (`acting(t)` helpers):
- `pose([[from, to, value]])` eases a value in and out of time windows (0.3 s); `talking(windows)` = pose × |sin(13t)|; `nodding(windows)` = pose × max(0, sin(9t)); `blinkOf(offset)` blinks every 3.6 s; `breathe(k)` scaleY ±1.2 %.
- Every beat, every character does something: eyes on whoever speaks, blinks with different offsets, hands type when idle, nods, head tilts (±7° max), talking mouth on their lines, walking entrances with a step bob (`track()` routes), reactions (sweat drop, slump, small lift, sparkles, raised brows).
- Nobody stays in the same pose for more than 4 s.
- Blend poses with weights (`span()`), never switch them with a boolean (hands jumping looked broken in Part 22).
- `hand(t, base, moves)` eases a hand to targets; `shadow(x, y, rx)` puts a soft ink ellipse (opacity 0.1) under everything.

**Props in kit:** `Desk`, `Laptop`, `Phone`, `PhoneHeld`, `Mug`, `MugHeld` (with steam), `Chai`, `Tiffin`, `ClockFace`, `Dots`, `Envelope` ("RE:"), `HEART`/`Heart`, `STAR`, `SPARK`, `Bubble` (rounded speech bubble with tail), `Ease` (prop entrance: fade, rise 30 px, scale 0.85 → 1). Draw anything else in the same flat style with ink outlines 3–5 px.

---

## 8. Motion values

| Element | Animation |
|---|---|
| Word in | 0.5 s fade, rise 28 px, scale 0.94 → 1, on its spoken time |
| Colour block | wipes left → right from 0.1 to 0.55 s after the word |
| Sentence out | 0.35 s fade, drift up 24 px |
| Props in | fade, rise 30 px, scale 0.85 → 1 (`Ease`) |
| Floating props | ±8–10 px sine bob, gentle twinkle |
| Stage camera | zoom 6–16 % toward the subject, 0.6 s ease, then back to wide (`stageCamera`) |
| Character moves | 2–3 s smooth slides; walks with a step bob |
| Background | tint blend 0.3 s before → 0.9 s after a beat |
| Easing | `prog()` = bezier(0.16, 1, 0.3, 1) ease-out everywhere |

No bounce, no spin, no spring overshoot, no hard cuts.

---

## 9. Captions

Captions come from the words file with `buildCaptions(WORDS, CAPS, FOLLOW)`:

```ts
const CAPS: [string, number][] = [
  ["They're not the best looking, not the most senior,", 56],
  ['They make you laugh^c', 80],
  ...
];
const CAPTIONS = buildCaptions(WORDS, CAPS, FOLLOW_TIME);
{CAPTIONS.map((c, i) => <Line key={i} y={246} size={c.size} words={c.words} until={c.until} />)}
```

- CAPS must contain **every spoken word in order** up to "Follow". Each word is checked against the transcript after `norm` (lowercase, only a–z, 0–9 and apostrophes), so punctuation and curly quotes are free, but the words must match.
- `word^c` puts a colour block behind a word: `b` blue, `c` coral, `t` teal, `y` yellow, `k` ink. One or two per sentence.
- Strings containing an apostrophe go in double quotes in TypeScript.
- Timing is automatic: a caption fades 0.3 s before the next one's first word but keeps its last word up at least 0.32 s; if the voice is too quick, the next caption's words are held back.
- Max two lines. If a caption would wrap to a third line over a pop-up, shrink it (Part 25 used 56) or split it into two caption rows.

---

## 10. Studies: the iris

- The stage camera pushes in (+16 %) on the central story object.
- The object opens as a circle (clip-path iris, 16 px yellow ring on its edge) into a separate layer with its own look (e.g. lab white, vintage paper `#EFE6D2`).
- Inside, a character lives in the data and receives the effect (a soldier beside a halo chart; you in a ten-coin ultimatum game).
- Show cause → effect with dashed lines; keep chart labels ≥ 30 px from their bars; cite the study on screen ("Sanfey et al. · 2003").
- To return, the circle closes onto a matching object; the outer scene never stopped. Fade the ring out as it shrinks (opacity × r/160).
- Never cross-fade two cards in the same spot: end one before the next starts.

---

## 11. Sound

- **Music:** `music/curious-ambience.mp3` (CC0 ambient pad, 125 s) with `Music keys`: `[[0,0],[1.5,0.12],[FOLLOW-0.4,0.12],[FOLLOW+0.4,0.3],[END-0.8,0.3],[END-0.1,0]]`.
- **Effects:** `Sfx cues=[[time, name, volume]]` from the pack in `01_raw/sfx/`: `pop`, `whoosh`, `ding`, `coin`, `lever`, `ping`, `chime`, `thud`, `tick`, `stamp`, `beep`, `boom`, `glitch`, `honk`.
- Only where necessary: things appearing (pop), iris open/close (whoosh ~0.4), good moments (ding, coin, chime), bad moments (thud), clicks (tick, lever), phone messages (ping). About 20–25 cues per 2 minutes max; volumes 0.15–0.4. Build cue times from the same constants the picture uses.
- New sounds only from Openverse, **CC0 only**: `curl -A "whyvine-video-tool/1.0" "https://api.openverse.org/v1/audio/?q=<words>&license=cc0&page_size=20"`, then trim silence and set peak to −3 dB: `ffmpeg -i in.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.005,volume=<gain>dB" -ar 44100 -b:a 192k 01_raw/sfx/<name>.mp3`. Log it in `SFX_CREDITS.md`.

---

## 12. File skeleton

```tsx
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Blobs, EndCard, Figure, Line, Music, Sfx, acting, blend, buildCaptions, shadow, span, prog, useT, type Cue} from './kit';
import {Thumbnail} from './thumbnail';
import words from './topic-words.json';

export const P26_SECONDS = 75;
const WORDS = words as [string, number, number][];
const FOLLOW = 70.4;                                  // time of "Follow"
const CAPS: [string, number][] = [/* every sentence */];
const CAPTIONS = buildCaptions(WORDS, CAPS, FOLLOW);
const MOODS: [number, string][] = [[0, '#F7F1E5'], [12.3, '#E2E7FF'], /* ... */ [FOLLOW - 0.5, '#F4EFE7']];
const CUES: Cue[] = [/* [t, 'whoosh', 0.4] ... */];
const MUSIC: [number, number][] = [[0, 0], [1.5, 0.12], [FOLLOW - 0.4, 0.12], [FOLLOW + 0.4, 0.3], [P26_SECONDS - 0.8, 0.3], [P26_SECONDS - 0.1, 0]];

export const TopicReel = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: blend(MOODS, t)}}>
      <Audio src={staticFile('voice/part26.mp3')} />
      <Music src="music/curious-ambience.mp3" keys={MUSIC} />
      <Sfx cues={CUES} />
      <Blobs t={t} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{/* the world, the cast, the iris */}</svg>
      {CAPTIONS.map((c, i) => <Line key={i} y={246} size={c.size} words={c.words} until={c.until} />)}
      <EndCard follow={FOLLOW} notice={[/* times of "Notice", "the", "why" */]} />
    </AbsoluteFill>
  );
};
```

---

## 13. End card (last ~4 s)

1. Background blends to `#F4EFE7`; the cast fades out.
2. "Follow" (Sora 600, 64) at y 360 on its spoken word.
3. Logo `icons/whyvine-logo.png` 800×800 at (140, 420), fades in and scales 0.92 → 1, 0.14 s after "Follow".
4. "Notice the **why.**" at y 1110, size 70, "why." on a brand-green block with cream text.
5. Hold about 1 s after the voice ends.

---

## 14. Cover (thumbnail)

Template `Thumbnail` in `src/thumbnail.tsx`, a `Still` 1080×1920:
- `bg`: one pastel tint from the video.
- `logo`: `icons/whyvine-logo.png`, 300 px at the top (y 20).
- `tag`: the concept name in caps on an ink pill (Sora 600, 34, letter-spacing 0.12em) at y 310, e.g. "THE CHEERLEADER EFFECT".
- `lines`: 3 lines of Sora 800 from y 410 (112 px; the highlighted keyword 150 px on a coral block), e.g. "Why the funny / one is always / **the crush**".
- `art`: the same characters and props as the video; never on faces.
- `footer`: the hook question, Sora 600, 52, at y 1560.
- Keep key content inside y 285–1635 (profile grid crops to 4:5).

---

## 15. Render and check

Render inside a memory cap (the PC once ran out of memory):

```bash
timeout 1500 systemd-run --user --wait --quiet -p MemoryMax=5G -p MemorySwapMax=0 -E PATH=$PATH --working-directory=$PWD \
  npx remotion render TopicReel 04_exports/part26-<topic>.mp4 --concurrency=2 --log=error
npx remotion still TopicThumbnail 04_exports/part26-<topic>-thumbnail.png
```

Quick stills while building: `node scripts/stills.mjs TopicReel <outdir> 3.2 7.5 12 ...` (same wrapper).

**Checks before showing the user:**
1. Contact sheet, one frame every 0.7 s of the whole video:
   `ffmpeg -i out.mp4 -vf "fps=1/0.7,scale=270:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=red,tile=6x4" sheet%02d.png`
2. A frame ~0.02 s after every caption's next first word (no old caption under the new one).
3. Look for overlapping text, props on faces, things in the wrong band, floating parts, anyone still > 4 s.
4. `ffmpeg -i out.mp4 -vf blackdetect=d=0.05 -an -f null -` → no black frames.
5. `ffmpeg -i out.mp4 -af ebur128 -f null -` → about −16 to −17 LUFS integrated; duration correct; audio track present.
6. View the main object and the cover large.
7. Fix everything, re-render, re-check the final file. Report only what was checked.

---

## 16. Lessons log (mistakes already made)

| Part | Problem | Rule now |
|---|---|---|
| 4 | Copied Part 3's two desks | New world every time |
| 11 | Reported clean, a caption wrapped into a card | Check the end of every sentence |
| 14 | Known overlaps reported as fixed; cover never viewed | Fix all, view final and cover |
| 15 | Dark room block + split panels | One continuous pastel background |
| 16 | Captions faded too early; hero still 7 s | Fade from next word; action every 4 s |
| 17 | Old caption under new one; propeller off its shaft | 0.28 s gap; connect parts of the main object |
| 22 | Pole through a head, hands jumping, teleporting runner | Mount props on something real; blend poses; exit and re-enter |
| 24 | Seated people on bare boxes, not a meeting, pop-ups on the slide | Real chairs behind a table, recognisable room, a fixed pop-up band, split 3-line captions |
| 25 | HA labels doubled and touching walls, hearts over the wall, two cards cross-fading in one spot | Fixed layout bands, one label per head, end one card before the next, moving props above heads |
| all | Prop guessed onto a face; event prop parked all video | Place by coordinates; event props only during the event |

## 17. Export names

`04_exports/partNN-<topic>.mp4` and `04_exports/partNN-<topic>-thumbnail.png` (number first, then topic), e.g. `part25-laughing-together.mp4`.
