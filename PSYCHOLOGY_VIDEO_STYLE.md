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

- **Reference for craft:** the code for Parts 1–22 is deleted (2026-12-01); the device sections and the lessons log below are the reference. Shared pieces live in `src/kit.tsx`.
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
| 14–17 | (code, voices and exports deleted 2026-11-28) | — | — |
| 18 | The lure of ambiguity (Norton, Frost & Ariely 2007) | code deleted | deleted |
| 20 | Can we talk? (de Berker et al., UCL 2016, uncertainty and stress) | code deleted | deleted |
| 19 | The chameleon effect (Chartrand & Bargh 1999) | code deleted | deleted |
| 21 | The last day (poignancy; Ersner-Hershfield, Mikels, Sullivan & Carstensen, Stanford 2008) | code deleted | deleted |
| 22 | Someone's watching (social facilitation; Zajonc, Heingartner & Herman 1969, cockroaches) | code deleted | deleted |
| 23 | Stay in the frame (cheerleader effect; Walker & Vul 2014) | code deleted | deleted |
| 24 | It burns (unfairness; Sanfey et al. 2003, ultimatum game) | code deleted | deleted |
| 25 | Be the one (humour; Bressler, Martin & Balshine 2006) | code deleted | deleted |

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

### Part 18 devices (The Lure of Ambiguity)
- **Its own world: one pantry.** You on the left with a black coffee; the crush far back at the coffee machine, drawn at 0.62 scale (less known = far away); a golden thought portrait joined to your head by thought dots.
- **The portrait** starts as a dashed silhouette with "?", fills in "perfect" (halo, heart eyes, rays, star, PERFECT plaque); stickers for kind / funny / smart / coffee; three chat bubbles for "three times"; a 100% MATCH stamp on the sarcastic "soulmates".
- **ElevenLabs tags acted:** a chuckle (giggle, closed eyes, hearts) and a sigh (puff cloud, slump), found as loud audio in transcript gaps.
- **Study layer:** a participant with profile cards (knew a little ♥♥♥♥♥ vs knew a lot ♥♥), a dating app, BEFORE/AFTER the first date bars; it closes on a "?" thought where the portrait sits.
- **The brain** pops out of your head and repaints each dashed blank on the spoken words. Reality repaints it too: crumbs for chewing, a RE: envelope for reply-all, the halo slips, PERFECT gets "-ish".
- **The real person:** coffee stain, a rain cloud, mismatched socks, then a wave and a heart to you while the portrait stays frozen grey; the portrait pops and you clink mugs.

### Part 19 devices (The Chameleon Effect)
- **Its own world: a lounge corner, seated.** Two armchairs in profile facing each other (`Chair`, `SeatLegs`, `Sitter`: lean back, cross legs, foot bounce), a plant between them with a chameleon on a branch that turns teal as the co-worker copies you and pink at "say hi".
- **Mirroring:** a dashed coral arrow from the one who acts to the one who copies (lean back, coffee sip, crossed legs, "No way!" / "No way!").
- **Study layer (1999):** a participant and a purple partner; face rub and foot shake copied, posture / gestures / "totally!"; the study's chameleon appears on a pedestal and turns from purple to yellow; MIRRORED vs NOT bars.
- **Three signs:** three dashed badges fill with icons (mirror, notebook, desk); the co-worker's memory bubble (last week's dog, "oat" coffee); they walk behind your chair with a new excuse each 0.9 s (quick Q? / stapler? / pen?, ×1-×3).
- **Ending:** connection rings vs a dashed "?" heart, a wedding-cake thought that pops on the voice's chuckle, then "Hi!" mirrored.
- **Tried and dropped:** tinting the co-worker's shirt from coral toward teal: RGB mixing makes it muddy brown.

### Part 20 devices (Can We Talk?)
- **Its own world: a lift in a cutaway shaft.** One person, centred; floor slabs and big floor numbers slide down while the indicator counts to 20 (the part number). The shaft is clipped below the caption band so its lines never cross text.
- **The message:** a BOSS notification card ("…" then "Can we talk?"), three crossed-out empty tags (context, time, a smiley), a gulp on the voice's breath; the card turns into a raining storm cloud with "?"; replayed emails stream down the shaft.
- **Study layer (2016):** rocks to flip, a snake, a shock zigzag, flags SURE vs ?, a stress gauge, then a balance where NOT KNOWING outweighs BAD NEWS; its "?" weight flies up and the iris closes on it.
- **Preparing for everything:** a helmet, an umbrella, a packed box and a résumé pile on; each mundane reason (slide deck, leave dates, opinion) makes one drop and the cloud shrink.
- **The fix:** a chat panel ("Sure! Anything I should prepare?" typed in, "Just the Q3 deck" + smiley); the cloud pops into a sun; at floor 20 the boss steps in and the message gains a context line; a heart for "thank you".
- **Cover:** a `clipPath` inside a transformed group uses that group's coordinates, not the screen's.

### Part 21 devices (The Last Day)
- **Its own world: your cleared desk at sunset, the whole stage drawn 15% larger** (`STAGE` transform around the floor line) so the props read on a phone. The sun sinks in the big window behind you for the whole video and the city lights come on.
- **Central object: an instant camera.** Each shutter (white flash) ejects a photo that flies up to a string over the stage and develops from grey to colour, which is "ordinary becomes precious". The string fills up over the video (chair, coffee machine, lunch table, the loud co-worker); on "precious" every photo glows gold.
- **The mixed heart (`MixHeart`):** half yellow (joy), half blue (sadness). Its halves arrive on "happy" and "sad" in the hook; it lives on your chest after the study.
- **Study layer (2008):** opens out of the chair photo onto a graduation (confetti, caps, two classmates who cheer on "graduate"); an hourglass runs out on "ending", HAPPY and SAD bars fill together, joy drops from a sun and rain from a cloud pour into the student's heart, labelled POIGNANCY; the iris closes on that heart, which sits exactly where yours is.
- **Cast with a beat each:** the boss walks in only to take your ID card; the co-worker shouts "GOOD MORNING!" (too loud), gets photographed, and comes back at the end to take your photo with the chair.
- **Other beats:** five farewell drafts on an email card; the worn chair (taped back, missing wheel on a book) squeaks; a brain bubble with a LAST TIME stamp; desk items go grey with an "ordinary" tag, then gold; a NEXT bubble that turns into a STAY / GO signpost with "wrong choice?" struck out; a wall clock that slows on "don't rush it"; hearts rising on "mattered".
- **Held props go below the mouth:** a camera at chest height (hands at y -110) so it never covers a face.

### Part 22 devices (Someone's Watching)
- **Its own world: a cubicle row, seated.** You at your desk between fabric partitions (`Partition`), drawn 20% larger around the floor line. The boss's head glides past above the back wall in the hook; later the boss walks by in front of it and reads over your shoulder. Two neighbours peek over the side walls whenever someone is watching: they are the office's "audience boxes", mirroring the study.
- **Central object: a PERFORMANCE dial (`Dial`)** on an arm from the monitor, with a WPM readout and yellow rays when watched. The needle jumps to 200 for the boss, wobbles in the red while you misspell your name, and settles at the end.
- **Story-built prop:** the spreadsheets opened in the hook fly into a red "12" badge on the monitor and stay there until the last line closes them one by one.
- **Study layer (1969):** opens out of the dial into a cockroach stadium (lamp over START, DARK BOX goal, glass runway, audience boxes above and below). A friendly cockroach (`Roach`) says hi, runs alone, slips into the dark box and back, runs watched (faster) while face-on fans (`Fan`) follow it with their eyes and cheer, then a HARD maze with dead-end arms (slower, sweating); EASY and HARD ALONE/WATCHED bars and a SOCIAL FACILITATION pill. A stopwatch sits where the dial is, so the iris closes back onto it.
- **Other beats:** "Noted." email with vigorous nodding, a relief puff, EASY/HARD cards with arrows, a FAKE? mask struck out, a brain toggle flipping to PERFORMANCE MODE, headphones and a ticked HARD card when nobody is watching.
- **Whisper wrote "Zionch"** for Zajonc.
- **`hand()` and `shadow()` now live in `src/kit.tsx`** (they had been copied into each reel).

### Part 23 devices (Stay in the Frame)
December office party: string lights and bunting, a photo frame + flash around the team, the group-chat photo zooms into the coworker's face; the iris opens from the phone into the lab screen (alone → in a group, rating bars, cheerleader pill with pom-poms); back at the party your thought bubble blends four quirky faces into one average face; "edited" slider photo; you added to the group photo; a crop that tries to cut you out gets struck; you step into the final frame.

### Part 24 devices (It Burns)
Your desk at 9:40 PM (night window, lamp, laptop back) pans past a NEXT DAY wall into a meeting room (screen, glass wall with the city, three people seated in office chairs behind a table, Alex presenting by the glass, Priya clapping); the slide's byline reads PRESENTED BY ALEX; a flame grows in your chest (iris opens out of it) into the ultimatum game: ten coins, $8|$2, NO → both get $0, $9|$1 rejected, brain scan lighting DISGUST + PAIN; the fix: a recap email flies to the boss, a calm speech bubble, the flame cools into a warm glow and the byline flips to BY YOU.

### Part 25 devices (Be the One)
Rainy Monday meeting (agenda item 1/47, slow clock, zzz): the joker's printer joke makes the room laugh (HA HA above heads, hearts); iris from the joke bubble into the study (just being funny ✗ → laughing together waves, who-fell-for-whom hearts); back in the room a SIGNAL icon and two waves syncing into SAME WAVELENGTH, Monday card that learns to smile, NO COMEDIAN mic, a heart link, and you crack the next joke.

## Lessons log (read before every video; add to it after every piece of feedback)

| Part | What went wrong | What to do now |
|---|---|---|
| 11 | Reported clean, but a caption wrapped and a card and a tile overlapped the stack | Check the end of every sentence, not scattered frames |
| 14 | Known overlaps (tag on a face, bubble on a clock) were left in and reported as fixed; the final and the cover were never viewed | Fix everything seen; view the final render and the cover |
| 15 A | Dark room block under a ceiling line and split panels: "weird... the separation you made" | One continuous pastel background, thin floor line only |
| 16 | Captions faded too early in the draft; you stood still for 7 s | Time fades from the next word; give the hero an action every 4 s |
| 17 | Old captions still fading under the new ones; plain boat; propeller off its shaft; bubbles over faces in the draft | Leave a 0.28 s gap between captions; detail the main object and connect its parts; put overhead props above the heads |
| 22 | "Animation is breaking somewhere… meter stand not aligned… cockroach one too": the dial's pole ran into your head, hands jumped between keyboard and lap (boolean switch), hidden neighbours' hands stuck out past the walls, the runner teleported back to START, side-on audience bugs looked pinned, the desk was a plain block | Mount props on something real and clear of faces (dial on a monitor arm); blend poses with a weight (`lerp(rest, keys, span(...))`), never switch them with a boolean; don't draw hidden characters; make things exit and re-enter (into the dark box) instead of jumping; draw small creatures face-on with eyes that follow the action; give furniture detail (drawers, mug, pen cup, sticky notes) |
| 24 | "Animation is bad, text overlapping, someone is sitting looking bad, doesn't look like a meeting": seated people were figures on bare purple boxes, the presenter stood half-behind the slide, pop-ups sat on top of the slide and a 3-line caption ran into a card | Seat people in real chairs (backrest behind the shoulders) behind a table that hides the lower body; build a recognisable room (screen, glass wall, mugs, notepads); keep a fixed pop-up band between the caption and the set (y ≈ 500–680) and nothing else in it; split any caption that wraps to 3 lines over a pop-up |
| 25 | "Text overlapping with animation and vice versa, animations overlapping each other, spacing": HA labels doubled per head and touching neighbours and the whiteboard, hearts floating over the wall, pop-ups sitting on the wall or under 3-line captions, two study cards cross-fading in the same spot, a heart flying across a face | Lay the frame out in fixed bands and keep each thing in its band: captions (to ~520), pop-ups (540–700), wall props (720–900), laugh/reaction labels (~950), heads (~1010+). One short label per head. Never cross-fade two cards in one spot: end one before the next starts. Moving props travel above heads, never across faces. Shrink a caption that would wrap to a third line over a pop-up |
