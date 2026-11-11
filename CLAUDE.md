# Voice-driven motion graphics

Input is a voiceover. Output is a fully animated video made with Remotion.

- `01_raw/`: Remotion public dir. Voice in `voice/`; music, sfx, images, icons, lottie, fonts alongside. Load with `staticFile('voice/x.mp3')`.
- `02_reference/`: style references, never rendered.
- `03_transcripts/`: Whisper output.
- `04_exports/`: final renders.
- `src/`: Remotion code. Only one video lives here now:
  - `src/kit.tsx`: shared colours, timing helpers, captions (`Line`), `Ease`, `EndCard`, and characters (`Person`, `Desk`, `Laptop`)
  - `src/halo-reel.tsx`: the Halo Effect scene, camera, staging, and flashback (final "version C")
  - `src/halo.tsx`: its captions, video-specific parts, and thumbnail art
  - `src/thumbnail.tsx`: the thumbnail template
  - `src/Root.tsx`: registers the video and thumbnail

**Psychology videos (Whyvine channel):** follow `PSYCHOLOGY_VIDEO_STYLE.md` — house style, brand/logo, colours, motion values, thumbnail template, workflow and checklist.

**Motion rule: text stays calm, everything else acts.**
- **Text:** words ease in on their spoken time and fade out. No extra text animation; the user likes the text as it is.
- **Characters:** never stand still for long. In every beat each one is doing something:
  - eyes look at whoever is speaking or being talked about
  - blinks every ~3.6 s
  - hands type when idle
  - nods, head tilts, and an open talking mouth when speaking
  - walking entrances and exits with a step bob instead of fades
  - reactions to the story: sweat drop, slump, small lift, sparkles
- **How:** use `Person`'s acting props (`look`, `blink`, `tilt`, `nod`, `talk`) with the `pose()` / `talking()` / `nodding()` helpers. Copy the pattern from `Stage` in `src/halo-reel.tsx`.
- **Props:** halos, hearts, bubbles, and badges should drift, twinkle, or bob gently rather than sit frozen.
- **Keep it gentle:** head tilts within ±7°, nods within ~6 px, no bounce, no spin, no hard cuts. The user rejected a "too much movement" kinetic version and a "too dull" calm version (both deleted).
- **Staging (the user's chosen "version B"):**
  - a stage-only camera gently zooms toward whoever the line is about
  - visitors walk up to the desk of the person they're talking to
  - props build up over the video (star sticker, paperwork pile)
  - small jolts and glances
  - dashed lines and rays that connect ideas
  - soft background circles drifting
- **Version C additions (the final Halo video, `src/halo-reel.tsx`):**
  - flashbacks and studies open through an iris out of a story object (e.g. a halo) into their own layer, then close back into a matching object
  - a character lives inside the data and receives the effect
  - dashed lines show cause → effect
  - eyebrows on everyone (`brow`, `raise`)
  - soft shadows under everything
  - role props (clipboard, helmet)
  - the hero's reward mirrors the favourite's (same star, gold screen, halo)
  - Details: `PSYCHOLOGY_VIDEO_STYLE.md` → "Staging and variety" and "Version C additions".
- **Check:** when sampling frames, look for any character that hasn't changed pose for more than ~4 s.

Commands:
- Transcribe: `.venv/bin/python scripts/transcribe.py 01_raw/voice/<file>`
- Preview: `npm run studio`
- Render video: `npm run render` → `04_exports/halo-effect-office-psychology-part2.mp4`
- Render thumbnail: `npm run thumbnail` → `04_exports/halo-effect-thumbnail.png`
