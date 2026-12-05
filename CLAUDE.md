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
    - acting helpers (`acting`, `track`, `hand`, `shadow`), `stageCamera`, `Blobs`, `STAR`, `SPARK`
    - the coworker `Them`, the manager `Boss`, props (`HEART`, `Legs`, `Phone`, `Mug`, `Dots`, `ClockFace`, `Chai`, `Tiffin`), sound (`Sfx`, `Music`)
  - **Parts 1–22, System design episodes 01–05, the long-form crush video and the Jallianwala doc: code, voices, transcripts and exports all deleted at the user's request (latest on 2026-12-01).** Design notes for every part stay in `PSYCHOLOGY_VIDEO_STYLE.md` (device sections and lessons log). Shared helpers they introduced live on in `src/kit.tsx` (`buildCaptions`, `tailAfter`, `Figure`, `Heart`, `MugHeld`, `PhoneHeld`, `Envelope`, `hand`, `shadow`). **Parts 23–25, System design 06–10 and celeb01 (MrBeast): code, words, voices, transcripts, photos and exports all deleted at the user's request on 2026-12-04;** their full spec lives in `series-guides/`. `src/Root.tsx` and the `package.json` scripts are empty again: add a new video's `Composition`, `Still` and `render:`/`thumbnail:` scripts. Caption CAPS must match the transcript after `norm` (curly quotes fine, but put strings with an apostrophe in double quotes). The next psychology video is Part 26.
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
- **Use the comic style for every System design video (the user's rule, 2026-11-28).** `setStyle('comic')`, `Finish` with bloom about 0.13 (higher blows out white surfaces), dark violet night, ink outlines, halftone, Bangers captions, speed lines on camera whips. Do not make toy or blueprint versions unless asked. Episode 03 has both looks only because it was made before this rule.
- **Look:** real 3D (`@remotion/three`) with toon shading and ink outlines, holograms, exploded teardowns, comic bursts and balloons, halftone, bloom. Dark violet night, cyan / pink / yellow. Each idea is a 3D machine; the camera whips from station to station.
- **Host:** our own brain in a jar (`Host` in `src/lab.tsx`), sarcastic, with a mug. The voice is Rick-like (the user supplies it); never draw Rick, Morty, portals or other show art.
- **Captions:** Bangers, one short chunk at a time, words pop on their spoken time (`chunks` + `Captions` from a words JSON).
- **Files:** kit `src/lab.tsx` (episodes 01–05 deleted, latest 2026-12-01; the stage props the later episodes share, `Stage`, `ServiceBox`, `Backdrop`, `Tag`, `Walker`, `House`, `text`, `sticker`, `INK`, `PI`, were moved into `src/lab.tsx` first). Comic setup that worked in 04–05 and carries on: a neon night city (`Backdrop`), one round neon `Stage` per step 60 units apart on x, host cameos in camera space 10 units ahead, a `STEP n/N` chip, bursts and balloons in HTML over the canvas. No brand logos or trade dress: brand names as words only. Render 3D with `--gl=angle-egl`. (Episodes 06–10 below were deleted on 2026-12-04; kept as design notes, the next is sd11.) Episode 06, how a movie starts instantly (2026-12-01, comic, 115 s): `src/stream-reel.tsx` + `src/stream-words.json`, voice `01_raw/voice/sd06.mp3`; the host on a sofa at 2 a.m. putting on a dino movie, a hologram globe (not from America) and the ISP building 3 km away, then one stage per step: encoder machine (reel in, 240p→4K frames, 50 dino versions), a film strip chopped into 4-second chunks, Open Connect globe with ISP servers and night preloading, play → control cloud on AWS (account/device/plan checks, nearest healthy servers list), adaptive pipe with a speed dial and the roommate's download (4K→720p instead of freezing), buffer conveyor with the T-Rex chunk already loaded, fast-start staircase, ending at 4 a.m. with "Are you still watching?". Our own cartoon dino (`Dino`); no Netflix or Jurassic Park logos or trade dress, names as words only. It imports `Stage`, `Backdrop` from `src/food-reel.tsx`. `npm run render:sd06` / `thumbnail:sd06`. Episode 07, where your money goes when you tap pay (2026-12-01, comic, 118 s): `src/pay-reel.tsx` + `src/pay-words.json` (Whisper dropped punctuation from 57–85 s, so the words file adds it back for caption chunking), voice `01_raw/voice/sd07.mp3`; the host at a baking counter at 2 a.m. searching "weed" → wheat flour (text only, no plant art), "$0 moved, only a promise" (IOU), then a courier robot (`Courier`) carries the request: gateway swaps the card for a token, the shop's bank (`Bank`, $-eyes), the card network switchboard, your bank's checks with a fraud detective and OTP, authorization hold (`Padlock`) and the approval code hopping back, capture at the store, clearing and settlement (millions of transfers → net totals, money arrives day +2), a unique-ID shield against double taps; ending: it really is wheat flour, baking anyway. Stripe, Adyen, Visa, MasterCard as words only. `npm run render:sd07` / `thumbnail:sd07`. Episode 08, how a giant shop survives millions of buy-now taps (2026-12-01, comic, 134 s): `src/shop-reel.tsx` + `src/shop-words.json` (punctuation restored 52–81 s, "dynamo db" merged, Whisper's "rights" → writes), voice `01_raw/voice/sd08.mp3`; the host's laptop charger dies at 2 a.m. (the voice's adult-search gag stays text-only: the search bar shows "butt p…", the ending's recommendation is a card under a CENSORED bar), a monolith shatters into tiny services that rejoin as a browser, then microservices (six boxes with teams and databases, RECS breaks, buying still works), search (index wall, cluster, ranking chips, a vault that remembers the first search FOREVER), edge + load balancer + auto scaling, the cart as a key-value locker wall that keeps accepting writes, inventory (two shoppers, last charger, one reservation wins), the message queue with workers at their own pace, staying correct (unique-ID retry bounce, a saga undoing the chain). No Amazon logo or trade dress. `Check`, `Cross`, `Phone` now live in `src/lab.tsx`. `npm run render:sd08` / `thumbnail:sd08`. Episode 09, how a video site serves a billion plays (2026-12-01, comic, 132 s): `src/tube-reel.tsx` + `src/tube-words.json` (Whisper's "Vitesse" → Vitess), voice `01_raw/voice/sd09.mp3`; the host in bed at 2 a.m. (the voice's "strange thing about the Johnsons" gag is shown only through a generic smiling-family thumbnail and the host's horror), uploads raining and a globe, then upload (creator, storage cloud, copies in 3 data centers, one catches fire), transcoding (machine field, 144p→4K frames, old phone / smart TV / laptop), metadata (cards into a DB that shards, Vitess), search (ranking chips, found in 9 ms, a gavel: JUDGED), the edge (ISP video cache, California crossed out), the long tail (a 12-views oddball travels from a regional cache, popular stuff piles near you), adaptive streaming (blurry, not buffering), views and recommendations (signals → pipeline → counter, up next, homepage); ending: autoplay "Family Game Night", phone thrown. No YouTube logo or trade dress (app called WATCH). `Rack`, `Db` now live in `src/lab.tsx`. `npm run render:sd09` / `thumbnail:sd09`. Episode 10, how booking a flight works (2026-12-01, comic, 134 s): `src/fly-reel.tsx` + `src/fly-words.json`, voice `01_raw/voice/sd10.mp3`; the host on a rooftop at 2 a.m. with a box of firecrackers (`Crackers`) for the homie in another city, a dusty 1960s mainframe still running, then search (travel site owns 0 flights → GDS hub wired to a ring of airline towers), the search problem (route map multiplying into direct/1-stop/2-stop paths, fare engine, snail vs rocket), caching (departures board, live check: $50 → $80, RUDE.), seat hold (cabin cutaway, 14A padlock + timer, two clicks, one wins), the PNR record X7K9QP read by every system, payment (e-ticket prints; if it fails the hold expires and 14A goes back on sale), overbooking (7 passengers, 6 seats, crystal ball, someone bumped), check-in and the gate: "Sorry, sir", overbooked, the bag with the firecrackers flies without you (`Plane`). Amadeus and Sabre as words only. `npm run render:sd10` / `thumbnail:sd10`. All voices so far are used. No KFC or Uber logos or trade dress: plain yellow buckets, brand names only as words. Never draw One Piece art (no straw hat or crew flag): a generic treasure chest only. Toy look uses fov 30: portrait is narrow, keep a station within ~0.15 × camera distance of the centre on each side, and keep subjects in the top 70% (captions sit at y 1380). Render 3D with `--gl=angle-egl` (plain `angle` fails here).
- **Blueprint look (version B, 2026-11-25):** same scenes with `bp` (`LikesReelB`, `npm run render:sd01b`, `thumbnail:sd01b`). `BlueprintFinish` draws edges and hatching on blue paper, red pencil for hearts; `Dim` lines, `FIG.` names, title block; each scene draws itself on. `setStyle` switches fonts. Painted panels live on layer 1. Colours are read by hue: pink becomes red pencil, everything else is white ink. The hand font is wide, so shrink painted text.
- **Toy world + blueprint (version C, 2026-11-25, the recommended look):** `LikesReelC`, `thumbnail:sd01c`. Bright moulded plastic, floating islands (`Island`, `House`, `Scenery`), soft shadows (`Sun`), tilt-shift (`ToyFinish`), long lens (`toyCam`), Fredoka caption stickers. A blueprint sheet (`SHEETS`, `Roll`) unrolls for teardowns; night for the bedroom, day for the machine world.
- **Render safely (a 5-tab render of version C ran the PC out of memory and killed the session):** use `--concurrency=1`, chunks of about 220 frames with `--muted`, inside `systemd-run --user -p MemoryMax=5G -p MemorySwapMax=0`, then concat and copy the audio from another version. Takes 3–30 minutes. Render the audio separately with `--codec=wav --concurrency=1 --gl=angle-egl` (without the `--gl` flag it falls back to software WebGL and takes 10+ minutes) (default concurrency ran out of the 5 GB cap) and mux it with the chunks. `systemd-run` sends the script's output to the journal, not your log. In the desk scene the camera is close: cameos at 10 units sit behind the set, so pull them nearer (a `near` scale).
- **Pitfalls:** a zero scale or a negative `pow` in a shader makes NaN, which bloom turns into a black frame (run `blackdetect`). Raw ElevenLabs voices can be at -31 LUFS: level to -15 first. Keep booms and glitches off spoken words (re-transcribe the final mix). Portrait is narrow: keep a station within ~7 units wide and 17-22 units away. Music `circuit-synthwave.mp3`.

**Celebrity psychology "case files" (9:16, Whyvine), started 2026-12-02.** Dark desk, manila subject file, cork evidence boards, numbered EXHIBIT sheets that slide across the desk; the flat Whyvine cast acts each effect inside the sheets; Courier Prime typewriter labels + Sora captions on a taped paper strip; red stamps and red string; Whyvine logo + "Notice the why." outro. Photos: only real CC BY / public-domain photos from Wikimedia Commons (check `LicenseShortName` via the API; skip CC BY-SA, skip photos showing other brands' logos), stored in `01_raw/celeb/<name>/`, credited in `SFX_CREDITS.md` and a `04_exports/celebNN-<name>-description-credits.txt` for the video description. Never diagnose the person; analyse public behaviour only. **Covers use the series' own case-file design, not the psychology `Thumbnail` template (the user's rule, 2026-12-04):** dark desk, open manila folder ("SUBJECT: NAME" tab), the subject's photo as a pinned print, a sticky note with the wrong motive struck out + a red WRONG stamp, red string, the headline on a taped paper strip (Sora 800, one red word, the name in a dark block, a Courier subline), "WHYVINE · CASE FILES" on top, the logo on a cream disc at the bottom (the deleted `BeastThumbnail`; spec in `series-guides/celebrity-case-files.md`). First one: MrBeast (celeb01, 58 s), deleted on 2026-12-04; its look lives on in `src/case-kit.tsx` (`Desk`, `Sheet`, `slide`, `Print`, `place`, `Stamp`, `Tag`, `Pin`, `typed`, `T`, `Bill`, `Brain`, `Gift`, colours, Courier `mono`). The next is celeb02. Exports `celebNN-<name>.mp4`.

**Two machines (2026-12-05): the laptop and an AWS VM render the same videos.** `setup/setup-vm.sh` sets up a fresh Ubuntu VM with pinned Node 24.18.0, `npm ci`, Python 3.14 + `requirements.lock.txt`, and the Whisper snapshot pinned in `scripts/transcribe.py`. It also links Claude's memory folder to `claude-memory/` in the repo (the laptop is linked too, so write memories there; they travel with git). Then it runs `npm run setup:check`, which compares the `Check*` compositions in `src/setup-check.tsx` with `setup/reference/*.png`. Keep those compositions registered in `Root.tsx`. Music, sfx, icons, voices, photos and transcripts are committed; only exports stay local. On the VM use `--gl=$REMOTION_GL` (from `.remotion-gl.env`: `angle-egl` with a GPU, `swangle` without) wherever this file says `--gl=angle-egl`. Never re-transcribe a voice that already has a committed words file. Full notes: `setup/VM_SETUP.md`.

**Series guides (2026-12-04):** `series-guides/` has one standalone guide per series (psychology reels, celebrity case files, System design, long-form, history) that someone else can follow to rebuild a video. Update the matching guide when a series rule changes.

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
- **How:** use `Person`'s acting props (`look`, `blink`, `tilt`, `nod`, `talk`) with the `pose()` / `talking()` / `nodding()` helpers from `acting(t)` in `src/kit.tsx`. (Part 14's `Stage`, the old example, is deleted.)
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
- Transcribe: `.venv/bin/python scripts/transcribe.py 01_raw/voice/<file>`. A copy of the script outside `scripts/` must keep `ROOT` pointing at the project, or it re-downloads the model and hangs. Its VAD can drop whole phrases (Part 18 lost "is filling in the blanks"): re-run without `vad_filter` around long pauses. ElevenLabs emotion tags (laughs, sighs) leave no words; find them as loud audio inside a transcript gap.
- Preview: `npm run studio`
- Check stills fast (one bundle, many frames): `node scripts/stills.mjs <Comp> <outdir> 12.5 30 ...`; run it inside the same `systemd-run ... MemoryMax=5G` wrapper.
- **Export names (the user's rule, 2026-12-01): number first, then the topic.** Psychology: `04_exports/part23-<topic>.mp4` + `part23-<topic>-thumbnail.png`; System design: `sd06-<topic>.mp4` + `sd06-<topic>-thumbnail.png` (extra versions add a suffix, e.g. `sd03-google-maps-comic.mp4`).
- Render a new video: add its `render:` / `thumbnail:` scripts to `package.json` (all old ones were removed with the videos)

## Sound effects

**Status: approved (2026-11-16).** The user said: "add sound to part 10 and every part later on". From Part 10 on, **every video gets sound effects plus background music.**
- Use the "few effects + music" style.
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
- Build the cue list from the same timing arrays the picture uses (lever pulls, reel landings, iris open and close), so sound and picture can't drift apart.
- Volumes: about 0.15–0.4 per cue; whooshes need more (about 0.4). The `gain` prop on `Sfx` scales everything at once (Part 6 B uses 1.5).
- What gets a sound: things appearing (pop), layers opening or closing (whoosh), good moments (ding, coin, chime), bad moments (thud), clicks and presses (lever, tick), phone messages (ping). Keep it sparse; the voice comes first.
- Give a version with effects its own composition (a prop such as `sfx`) and its own render script and file name.

**Background music:**
- One track so far: `01_raw/music/curious-ambience.mp3` (CC0, a steady ambient pad, 125 s). Source in `SFX_CREDITS.md`.
- Use `Music` from `src/kit.tsx` with volume points `[time, volume]`: fade in over 1.5 s, about 0.12 while the voice speaks, up to about 0.3 where nobody talks (the end card), fade out at the end.
- Choosing a new track without hearing it: search Openverse for CC0 music longer than the video, then check loudness range (`ebur128`, LRA under about 7) and look at a waveform picture (`showwavespic`). Pick a steady, continuous one; reject tracks with silences, drums or a loud section. Level it with `loudnorm=I=-18:TP=-2:LRA=7`.

**Checking:** Claude cannot hear audio.
- Compare the loudness of a cue moment against the version without effects (`ffmpeg -ss <t> -t 0.6 -i <file> -af volumedetect -vn -f null -`). A cue moment should be about 1–3 dB louder, a moment with no cue identical, and the peak below 0 dB.
- Always tell the user the sounds were chosen by title, not by ear, and ask them to listen.
