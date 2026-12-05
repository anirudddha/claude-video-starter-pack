# Whyvine long-form psychology (YouTube 16:9): the complete guide

A 4–6 minute psychology video in several chapters, for the YouTube main feed. It uses the **same house style as the 9:16 Whyvine reels** (read `psychology-reels.md` for the colours, characters, acting, motion values, captions and sound). Only the layout, captions-generation and ending change. The first one, "The psychology of an office crush" (5 min, 4 parts), was made on 2026-11-17; its code and export are deleted, so this guide is the spec.

---

## 1. Format

- 1920×1080, 30 fps, duration = voice + ~1 s.
- Same tools: Remotion 4, `src/kit.tsx`, faster-whisper, ffmpeg.
- Files: `src/<topic>-long.tsx` + `src/<topic>-words.json`, voice `01_raw/voice/<name>.mp3`, export `04_exports/long01-<topic>.mp4` + thumbnail (number first).

## 2. Layout

- **Captions band at the top:** `Line` with `x={140} w={1640}`, y 110, size 64, one phrase at a time.
- **Stage below:** floor line `GY = 1010`; characters stand on it.
- **Framing:** one person centred at x 960; two on the thirds (x 640 / 1280); reframe with a slow `camX` pan when someone enters or leaves; backgrounds wide enough that a pan never shows an edge.
- One continuous pastel background (tints blended per chapter), never split panels.

## 3. Captions are generated

With 800+ words, hand-written `Line` cues aren't practical. A script turns the transcript into captions:
- split phrases at sentence ends and commas;
- never leave 1–3 words orphaned in a phrase (merge them into the neighbour);
- apply name fixes (Whisper wrote "Zions" for Zajonc, "Yvine" / "Why Vine" for Whyvine);
- a keyword → highlight map gives colour blocks (coral emotions, blue/teal concepts, yellow questions);
- the same timing rule as reels: fade 0.3 s before the next phrase's first word, keep the last word up ≥ 0.32 s, hold back the next words if the voice is too quick.
Check every name in the output.

## 4. Chapters

- Each "Part N" the voice announces gets a `ChapterCards` title card (Sora 800, number + title, eases in over the stage, gentle) and **its own world**: a different place, props and central object.
- Each chapter's study opens through an **iris** out of a story object into its own layer and closes back (see the reels guide, section 10).
- Keep the recurring cast (You teal, the crush coral with long brown hair, the boss blue with grey hair and an ink tie) and give each one a purpose in every chapter.

## 5. Sound

- Effects + music exactly as in the reels (pack in `01_raw/sfx/`, only where necessary, about 20–25 cues per 2 minutes).
- `Music` with `loop` because `music/curious-ambience.mp3` (125 s) is shorter than the video: about 0.12 under the voice, 0.3 where nobody speaks.

## 6. Ending

`EndScreen` instead of the 9:16 `EndCard`: brand cream `#F4EFE7`, the Whyvine logo large in the middle, "Notice the **why.**" with "why." on a brand-green `#214C3B` block, on the spoken words, held ~1 s after the voice.

## 7. Cover

1280×720 (or 1920×1080) still: pastel tint from the video, the cast acting the core idea on the right, a 2–3 line Sora 800 headline on the left with the keyword on a coral block, the logo small in a corner. Keep text large enough to read at phone size.

## 8. Render and checks

Same as the reels: render inside `systemd-run --user -p MemoryMax=5G -p MemorySwapMax=0`, `--concurrency=2`; contact sheet every 0.7 s, a frame after every caption change, `blackdetect`, `ebur128` about −16 LUFS, view the cover large, fix and re-check the final file.
