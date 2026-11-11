# Whyvine psychology video style

This is the house style for Whyvine psychology reels.

- **Best reference:** **Office Psychology Part 2, The Halo Effect**. Start every new video from this one.
  - Scene, camera, staging, and flashback: `src/halo-reel.tsx` (the final "version C")
  - Captions, shared parts, and thumbnail: `src/halo.tsx`
- **Shared building blocks:** `src/kit.tsx`, which holds colours, `prog`, `span`, `mix`, `blend`, `Line`, `Ease`, `EndCard`, `Person`, `Desk`, and `Laptop`. Import from it; never copy.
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

**Characters must act, not just sit.** The user flagged characters "there without any reason" in Part 2, so give every character something to do in every beat. `Person` has acting props: `look` (eyes −1..1), `blink`, `tilt` (head roll in degrees), `nod` (px), and `talk` (mouth 0..1). See `Stage` in `src/halo-reel.tsx` for the pattern:

- **Timing helpers:** a `pose([[from, to, value], …])` helper eases each value in and out. `talking()` and `nodding()` wrap it with a fast sine.
- **Blinks:** blink every ~3.6 s, with a different offset per character.
- **Eyes:** always look at whoever is speaking or being talked about.
- **Idle:** hands type on the laptop, as skin dots bobbing at y ≈ FLOOR − 44.
- **Entrances:** characters walk in from off-screen with a step bob, rather than fading in.
- **Reactions:** a sweat drop when stressed, a slump (nod down) when blamed, a small lift when something good happens, and sparkles around a new halo.
- **Keep it gentle:** head tilts within ±7°, nods within ~6 px, and never bounce or spin.

**Staging and variety.** The user compared two versions of Part 2 and chose the livelier one ("B"). These are now standard:

- **Story camera on the stage only:** zoom 6–16 % toward whoever the line is about, ease in and out over 0.6 s, then return to wide. The text layer sits outside the camera and never moves. Use the `SHOTS` list of `[from, to, zoom, focus x]` in `src/halo-reel.tsx`.
- **Characters go to each other:** a visitor (e.g. the boss) walks up beside the desk of whoever they're talking to, then crosses to the next person. Use the `BOSS_ROUTE` list of `[time, x]` keyframes with `track()`; a step bob plays automatically while moving. Stop just beside a desk, at x 470 or 610 with desks at 300 and 780, so they don't overlap the seated person.
- **Props that build up:** let the story leave marks that stay, e.g. a gold star sticker on the favourite's laptop, paperwork piling up on yours. Show change over time, not just a flash.
- **Small physical reactions:** a 16 px jolt on a surprise, a glance between co-workers during a title card, a smug head tilt.
- **Connect ideas visually:** a dashed line joining repeated badges ("a pattern"), slowly turning sun rays behind a character's good moment, a small star beside each data bar as it fills.
- **Living background:** 5 soft white circles (opacity ~0.32) drifting slowly behind everything, outside the camera (`Blobs`).

**Version C additions.** The user rated C "even better" than B and made it the final. Do all of these by default; the code is in `src/halo-reel.tsx`.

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
| 1 | Office Crush: mere exposure + proximity | code deleted | `office-crush-balanced-reel.mp4`, `office-crush-thumbnail.png` |
| 2 | The Halo Effect (final = version C) | `src/halo-reel.tsx` + `src/halo.tsx` | `halo-effect-office-psychology-part2.mp4`, `halo-effect-thumbnail.png` |
| 3 | Teased at the end of Part 2: "How to make the halo work in your favor" | — | — |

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
4. Make new files like `src/halo-reel.tsx` (scene, camera, staging, flashback) and `src/halo.tsx` (captions, video-specific parts, thumbnail), the best example. **Import** the shared pieces from `src/kit.tsx` instead of copying them. Then write only:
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
