# History documentaries (16:9): the complete guide

A short, serious history documentary (about 60–90 s) in the **parallax-doc** style: one continuous 2.5D camera moving through layered archival photos and drawn layers, no hard cuts, worlds handing over behind objects passing the lens, calligraphic text typed on with the narration with exactly one glowing red word, and a desaturated film finish with grain, dust and scratches. **None of the Whyvine psychology rules apply** (no pastel, no Sora, no flat characters, no calm captions, no `EndCard`/`EndScreen`, no character-purpose or framing rules).

First one: "Jallianwala Bagh, 13 April 1919" (65.5 s); its code, photos, grain tiles and sounds are deleted, so this guide is the spec. The plugin skill `parallax-doc:parallax-doc` holds the full numbers in its `references/style.md`, `transitions.md` and `blocks.md`; load it when making one.

---

## 1. Format and files

- 1920×1080, 30 fps.
- Code `src/<topic>-doc.tsx`; pictures in `01_raw/history/<topic>/`; credits in `SFX_CREDITS.md`; export `04_exports/doc01-<topic>.mp4`.

## 2. Camera

- **One continuous camera, no hard cuts, no crossfades between worlds.**
- Camera keys `cam()` = `[t, [scale, cx, cy], ease]`, zoom interpolated on a log scale; sine in-out for moves, power2-in for dives.
- Always moving. Depth planes via `par(c, factor)`: motes, wall edges, rifles and smoke move at different speeds.

## 3. Hand-overs between scenes (4+ kinds a minute, never the same twice in a row)

- **Dive:** push in + blur; the next scene sharpens in.
- **Zoom-through:** into a pinned 16:9 print that *is* the next scene's first frame.
- **Paper:** held up to the camera, pushed to fill, or dropped away.
- **Object wipe:** a dark pillar passes; the new world is right of its centre line.
- **Seam pass:** a smoke column.
- **Cover pass:** troops or a wall rolling past the lens.

## 4. Text

- **Main lines:** Cormorant Upright 600, ivory with a soft glow, typed on the narrated words (`Typed`, 1.5–2 frames per letter). Exactly **one red word** per line (`|word|` markup → `#ff1f35` with bloom).
- **Labels** for places, names and dates: Inter 600 in spaced caps (`Label`, 3 frames per letter).
- Pin text in depth where it fits (on a map in perspective, between walls).
- A **glowing red line** once or twice a minute: a pen circle on a calendar, walls traced, an exit blocked, a clock arc.

## 5. Look (`Finish`)

Desaturate (0.74), contrast up, a cool soft-light tint, lifted blacks, a heavy vignette, **per-frame grain tiles**, a 6 px dot grid, dust specks, and a vertical scratch every 4.5 s.

## 6. Pictures

- **Real public-domain / CC0 archival photos** from Wikimedia Commons (check `LicenseShortName` via the API; avoid CC BY-SA), plus **layers drawn in Remotion**: calendar, site plan with crowd dots, rifles, smoke, pillars, dot fields.
- No AI images (no OpenRouter key is used here).
- Credit every photo in `SFX_CREDITS.md`.

## 7. Sound

- The narration over a generated **drone bed** (`music/drone-bed.mp3`), a quiet **film-projector hum**, wind on location scenes.
- Only a few effects: whoosh on hand-offs, a low `boom` on hard facts, a distant `gunshot-far` for gunfire. No cheerful music.
- These history sounds were deleted with the first doc: regenerate the drone bed and fetch CC0 projector/wind/boom/gunshot sounds again from Openverse (CC0 only).

## 8. Facts

Check every on-screen name, date and number against reliable sources. The voice is not edited. Whisper wrote "Rolod" for Rowlatt: fix names in the words file.

## 9. Render

Render with the per-frame grain, then re-encode, because Remotion's file is ~670 MB otherwise:
```bash
npx remotion render <Doc> /tmp/raw.mp4
ffmpeg -i /tmp/raw.mp4 -c:v libx264 -crf 21 -preset slow -c:a copy 04_exports/doc01-<topic>.mp4
```
Use the `systemd-run --user -p MemoryMax=5G -p MemorySwapMax=0` wrapper.

## 10. Checks

Contact sheet every 0.7 s; confirm there is no cut anywhere (every scene change is a hand-over), the red word appears once per line, text is readable over the grain, and there are no black frames (`blackdetect`); loudness about −16 LUFS.
