# Whyvine celebrity "case files": the complete guide

A short voiceover asks why people really love a famous person and answers with 3–5 real psychology effects. The video treats the celebrity as a **case file** on a detective's desk: a manila subject folder, real photos as pinned prints, numbered EXHIBIT sheets sliding across the desk, red stamps and red string. Inside each exhibit the flat Whyvine cast acts the effect. It ends on the Whyvine sign-off.

First episode: **celeb01, MrBeast** (58 s), made 2026-12-02 and deleted with its voice, photos and exports on 2026-12-04; this guide is the spec. Its reusable pieces live in **`src/case-kit.tsx`** (`Desk`, `Sheet`, `slide`, `place`, `Print`, `Stamp`, `Tag`, `Pin`, `typed`, `T`, `Bill`, `Brain`, `Gift`, `sparkles`, colours, Courier `mono`): import them instead of redrawing. Next: **celeb02**. Code samples below use celeb01's names.

---

## 1. Rules (never break)

1. **Never diagnose the person.** Analyse public behaviour and the audience's psychology only. No mental-health labels, no claims about private life.
2. **Photos: only real CC BY or public-domain photos from Wikimedia Commons.** Check `LicenseShortName` through the API. Skip CC BY-SA, skip anything NC/ND, skip photos where other brands' logos are visible. No AI images of the person.
3. **Credit every photo** in `SFX_CREDITS.md` and in `04_exports/celebNN-<name>-description-credits.txt` (to paste in the video description), and say "Photos: Wikimedia Commons, CC BY · credits in description" on the end screen.
4. **No brand logos or trade dress.** Brand names as words only.
5. **Keep gags tasteful.** Respectful about the person even when the answer is "it's not what you think".
6. **Best version first, dense checks, full auto** (same as the psychology series; section 11).
7. **Covers use this series' own case-file design**, never the psychology `Thumbnail` template (section 9).

---

## 2. Toolchain and layout

Remotion 4 + TypeScript, faster-whisper for timestamps, ffmpeg for levelling and checks. Fonts: **Courier Prime** 400/700 (`@remotion/google-fonts/CourierPrime`) for every typewritten label, **Sora** 800 for captions and headlines.

```
01_raw/voice/celebNN.mp3
01_raw/celeb/<name>/*.jpg          photos (1400 px wide downloads)
01_raw/music/curious-ambience.mp3, 01_raw/sfx/*.mp3, 01_raw/icons/whyvine-logo.png
src/<name>-reel.tsx + src/<name>-words.json
src/kit.tsx                        Figure, acting, Line, buildCaptions, shadow, Sfx, Music...
04_exports/celebNN-<name>.mp4, -thumbnail.png, -description-credits.txt
```

Composition: 1080×1920, 30 fps, duration = voice + ~3.5 s for the sign-off (celeb01: voice ends 54.4 s, video 58 s).

---

## 3. Pipeline

1. **Voice:** back up, then `ffmpeg -i raw.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -b:a 192k 01_raw/voice/celebNN.mp3`.
2. **Transcribe:** `.venv/bin/python scripts/transcribe.py 01_raw/voice/celebNN.mp3`; build `src/<name>-words.json` as `[word, start, end]`, merge "-"/"," tokens, fix names (Whisper's "Mr. Beast" etc. must match your caption text after normalising).
3. **Find photos** (section 4).
4. **Plan the scene windows:** one window per idea in the script. celeb01:

| Scene | Seconds | What |
|---|---|---|
| File | 0–3.3 | Subject folder: typed name, "MOTIVE? MONEY", bills, red **WRONG** stamp, bills fall |
| A | 3.3–8.3 | EXHIBIT A, Dunn, Aknin & Norton 2008: on yourself vs on others, happiness bars |
| B | 8.3–15.4 | EXHIBIT B, elevation (Haidt): watching kindness on a screen, warm chest glow, "↑ BE BETTER" |
| Board | 15.4–20.6 | Cork board: "SELLS: GREED" struck → "SELLS: GENEROSITY", 2019 photo |
| C | 20.6–30.55 | EXHIBIT C, novelty: brain reward glow, $1 vs $1,000,000 hotel, the click |
| D | 30.55–38.4 | EXHIBIT D, parasocial bond (Horton & Wohl 1956): talks to the camera, "ONE-SIDED" |
| E | 38.4–46.65 | EXHIBIT E, the underdog: tiny audiences chart 2012 → 2017 (labelled "not to scale") |
| Verdict | 46.65–52.45 | Cork board: "MOTIVE: MONEY" struck, 4 pinned tags + red string, **NOT THE MONEY** stamp |
| Next | 52.45–54.4 | Folder "CASE FILE 02 · SUBJECT: ?" + "COMMENT A NAME" |
| End | 54.4–58 | Cream sign-off |

5. Write the reel file, register `Composition` + `Still` in `src/Root.tsx`, add `render:celebNN` / `thumbnail:celebNN` scripts.
6. Render, check densely, render the cover, write the credits file.

---

## 4. Getting photos (Wikimedia Commons API)

Search files:
```
curl -A "video-tool/1.0" "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=<name>&gsrlimit=40&prop=imageinfo&iiprop=url|extmetadata|size&iiextmetadatafilter=LicenseShortName|Artist&iiurlwidth=1400"
```
- Keep only `LicenseShortName` = `CC BY 2.0/3.0/4.0`, `Public domain`, `CC0`.
- Download the `thumburl` (1400 px) into `01_raw/celeb/<name>/<what>-<year>.jpg`.
- Record file, author (strip HTML from `Artist`), licence and the Commons page URL.
- Pick 4–6: one clean recent portrait (the "subject"), an early one (for an underdog/past beat), one at work (camera, stage), one for the verdict.

celeb01 photos:

| File | Author | Licence |
|---|---|---|
| subject-2026.jpg | Tyren Redd | CC BY 4.0 |
| camera-2021.jpg | Fidias | CC BY 3.0 |
| early-2018.jpg | Leon Lush | CC BY 3.0 |
| hoodie-2019.jpg | Leon Lush | CC BY 3.0 |
| portrait-2023.jpg | Steven Khan | CC BY 4.0 |

---

## 5. The look

**Colours**

| Name | Hex | Use |
|---|---|---|
| Desk | `#1D2033` | background, with wood-grain curves `#262A40` |
| Manila | `#E2C48A` | folders (edge `#8A6A3A`, tab text `#5A4320`) |
| Paper | `#FBF7EE` | sheets, prints, caption strip (ruled lines `#E6DFCF`) |
| Red | `#C8322B` | stamps, string, EXHIBIT labels, pins |
| Cork | `#B98A5C` | evidence boards (frame `#6B4A2A`, specks `#8E6640`) |
| Grey text | `#6E6A80` | citations, small notes |
| Ink | `#1C1B26` | text and outlines |
| Psychology palette | teal `#14B8A6`, blue `#3B5BFF`, coral `#FF5B4A`, yellow `#FFC83D` | the cast and tags |

**The desk (`Desk`):** solid desk colour; 22 wavy grain lines; a warm lamp glow (radial `#FFE9B8` at 0.16 opacity, r 900, centre 540/1150); 18 slow dust motes; a vignette (black 0 → 0.55 from 55 % radius).

**Pieces:**
- **`Sheet`**: paper 900×980 centred at (540, 1210), radius 8, dark drop shadow (offset 16/22, 0.35); ruled lines every 44 px; top-left label in red Courier 34 ("EXHIBIT A"), top-right citation grey 22 ("Dunn, Aknin & Norton · 2008"), an ink rule under them. The cast acts inside it at 0.62 scale with `shadow()` under each.
- **`slide(t, [a, b])`**: every sheet slides in from the right (1100 px, rotated 7°) over 0.5 s and out to the left at the end. Smoothstep easing. One whoosh on each change.
- **`Print`** (HTML, so Remotion waits for the image): a white polaroid (14 px border, 58 px caption strip in Courier 22 caps, e.g. "SUBJECT · 2026"), photo `object-fit: cover` with `saturate(0.8) contrast(1.06) sepia(0.1)`, shadow `0 20px 44px rgba(0,0,0,.5)`, optional grey paper clip, slow 2–5 % zoom while on screen. Positioned on a moving sheet with `place()` so it rotates and slides with the sheet.
- **`Stamp`**: red double-border rectangle with Courier 52 text, slams in over 0.16 s from 1.5× scale, opacity 0.9, rotated −6..−14°. Use for WRONG, NOT THE MONEY.
- **`Tag`**: a paper or coloured label (64 px tall) with shadow, Courier 30, slight rotation; slides up 30 px while fading in.
- **`Pin`** red ball r 13 with highlight; **red string** paths always `fill="none"` (a missing fill drew a black wedge in celeb01).
- **`typed(text, t, t0, cps)`**: typewriter reveal for folder fields.
- Small props: `Bill` (green banknote with $), `Brain` (pink with a glowing reward centre), `Gift`, sparkles.

**Layers (top to bottom):** desk → SVG sheets → HTML photos → SVG stamps over photos → caption strip → captions → sign-off.

---

## 6. Captions

- A taped paper strip: div at left 50, top 210, 980×300, paper colour, rotated −0.6°, shadow, two translucent tape pieces (`rgba(255,240,190,.75)`, 130×40) on top corners.
- Above it in Courier 26, letter-spacing 0.18em, `#C9CCE0`: "WHYVINE · CASE FILE 01 · MRBEAST".
- Captions are the psychology `Line` component (Sora 800, words ease in on their spoken time) at y 246, from `buildCaptions(WORDS, CAPS, voiceEnd)`. CAPS holds every spoken word in order; `^y ^c ^t ^b ^k` adds a colour block; sizes 56–96 (a one-word punch like "Wrong.^c" at 96). Strings with an apostrophe in double quotes.

---

## 7. Sign-off (last ~3.6 s)

Everything fades into cream `#F4EFE7`: Whyvine logo 800×800 at (140, 460) scaling 0.92 → 1; "Notice the **why.**" at y 1170, size 70, "why." on a brand-green `#214C3B` block; at the bottom (120 px up) Courier 22 grey "Photos: Wikimedia Commons, CC BY · credits in description".

The "next case" teaser comes right before it: a folder "CASE FILE 02", "SUBJECT: ?", a huge pale "?" and "COMMENT A NAME".

---

## 8. Sound

- Music `music/curious-ambience.mp3`, keys `[[0,0],[1.5,0.12],[END-0.4,0.12],[END+0.4,0.3],[VIDEO-0.8,0.3],[VIDEO-0.1,0]]`.
- Effects (celeb01 has 22): `whoosh` 0.3 on every sheet change, `stamp` 0.32–0.4 on each stamp, `coin` on money, `chime` on warm/insight moments, `thud` on a strike-through, `ding` on a verdict tag, `tick` on the click, `chime` on the sign-off.
- Tell the user the sounds were chosen by title and ask them to listen.

---

## 9. Cover (case-file design, not the psychology template)

1080×1920 `Still` (celeb01's deleted `BeastThumbnail` followed this exactly):
- The `Desk` background.
- "WHYVINE · CASE FILES" Courier 30 bold, letter-spacing 0.22em, `#C9CCE0`, centred at y 230.
- An open manila folder centred at (540, 1000), rotated −1.5°, 940×1240, tab "SUBJECT: <NAME>"; paper inside with ruled lines and "STATUS: OPEN" in red at the top right.
- The subject's photo as a big `Print` (500×540) at (380, 790), rotated −4°, caption "EXHIBIT A · THE SUBJECT", with a red pin on its top-right corner.
- A yellow sticky note (`#FFE58A`, 300×260) at (810, 720) rotated 6°: "MOTIVE:", a small icon of the wrong motive, the wrong answer ("MONEY?") struck through in red; red string from the photo's pin to the note's pin.
- A red **WRONG** stamp at (800, 935), rotated −14°, scale 1.15.
- The headline on a taped paper strip (960×360 at y 1200, rotated −1°): line 1 Sora 800, 96 px, with one red word ("Why we **really**"); line 2 108 px, the name on a dark ink block with paper text ("watch MrBeast"); a Courier 34 grey subline ("(It's not the money.)").
- The Whyvine logo on a 180 px cream disc at the bottom (y 1660); the green logo is invisible on the dark desk without it.
- Keep pins and labels off the face and clear of the paper clip.

---

## 10. Credits file

`04_exports/celebNN-<name>-description-credits.txt`, pasted into the video description. celeb01's file:

```
Photo credits (Wikimedia Commons, resized, colour-graded and framed):
- "MrBeast in 2026" by Tyren Redd, CC BY 4.0 — https://commons.wikimedia.org/wiki/File:MrBeast_in_2026_(3x4_cropped).png
- ... one line per photo: "<Commons title>" by <Author>, <Licence> — <file page URL>
Licences: https://creativecommons.org/licenses/by/3.0/ and https://creativecommons.org/licenses/by/4.0/
Studies mentioned: Dunn, Aknin & Norton (2008); Haidt on elevation; Horton & Wohl (1956), parasocial interaction.
This video is commentary; it is not affiliated with or endorsed by MrBeast.
```

---

## 11. Render and check

```bash
timeout 1500 systemd-run --user --wait --quiet -p MemoryMax=5G -p MemorySwapMax=0 -E PATH=$PATH --working-directory=$PWD \
  npx remotion render BeastReel 04_exports/celeb01-mrbeast.mp4 --concurrency=2 --log=error
npx remotion still BeastThumbnail 04_exports/celeb01-mrbeast-thumbnail.png
```

Checks: a frame every 0.7 s (contact sheet with `fps=1/0.7,scale=270:-1,drawtext=...,tile=6x4`), a frame just after every caption change, `blackdetect` (0 black frames), `ebur128` (about −17 LUFS, peak under −1 dB), duration, the cover viewed full size. Look especially at labels near photos, string paths, stamps over faces, and sheets that are half on screen during a slide. Fix, re-render, re-check the final file.

Mistakes already made: a string path without `fill="none"` drew a black wedge; an "IT HIT" label sat on the crowd (moved the crowd up and shortened the spike); a pin landed on the subject's forehead on the cover; the "CASE FILE 01" label hid under the photo's clip.

## 12. Export names

`04_exports/celebNN-<name>.mp4`, `celebNN-<name>-thumbnail.png`, `celebNN-<name>-description-credits.txt`.
