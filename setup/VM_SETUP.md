# Running this project on the AWS VM (same videos as the laptop)

Everything a video depends on is now in the repo or pinned, so a clone on the VM renders the same frames as the laptop. A built-in check proves it.

## What makes the two machines identical

| Piece | How it is kept the same |
|---|---|
| Code, kits, characters | in git: `src/kit.tsx` (psychology cast), `src/case-kit.tsx` (case files), `src/lab.tsx` (System design 3D), `src/thumbnail.tsx` |
| Rules and style | in git: `CLAUDE.md`, `PSYCHOLOGY_VIDEO_STYLE.md`, `series-guides/`, `SFX_CREDITS.md` |
| Claude's memory | in git: `claude-memory/`; `setup-vm.sh` links Claude Code's memory folder to it (the laptop is linked the same way), so both machines read and write the same memories |
| Music, sound effects, logo | in git: `01_raw/music`, `01_raw/sfx`, `01_raw/icons` |
| Voices, photos, transcripts | in git once you add them (`01_raw/voice`, `01_raw/celeb`, `03_transcripts`), so either machine can re-render any video |
| Caption timing | the words file `src/<topic>-words.json` is committed: once a voice is transcribed, both machines use the same timings |
| Node / npm | `.nvmrc` = 24.18.0, npm 11.16.0, `package-lock.json` installed with `npm ci` |
| Remotion + its Chrome | lockfile pins Remotion 4.0.541; `npx remotion browser ensure` fetches the matching headless Chrome |
| Fonts | Sora, Bangers, JetBrains Mono, Courier Prime, Fredoka come from `@remotion/google-fonts` (pinned by the lockfile); fallback glyphs (✓ → ★ ·) come from the same Noto / DejaVu font packages the laptop has |
| Whisper | Python 3.14.4, `requirements.lock.txt` (exact versions), model `large-v3-turbo` pinned to snapshot `0a363e91…` in `scripts/transcribe.py` |
| Exports | not in git (large). Copy finished videos with `scp` or S3 |

## 1. Create the VM

- **Ubuntu 24.04 LTS** (22.04 and 26.04 also work).
- **At least 16 GB RAM and 4 vCPUs.** Renders are capped at 5 GB, but Chrome and the bundler need extra. 40 GB+ disk (the Whisper model is 1.6 GB, node_modules about 1 GB).
- **CPU-only** (e.g. `c7i.2xlarge`, `m7i.2xlarge`) is fine for the 2D series (psychology, case files). It renders 3D (System design) with software WebGL: correct but slower.
- **GPU** (e.g. `g4dn.xlarge`, `g5.xlarge`, with the NVIDIA driver installed) renders System design much faster.
- Open SSH only (port 22).

## 2. Set up (one command)

```bash
git clone <your repo URL> video-editing
cd video-editing
bash setup/setup-vm.sh
```

The script installs:
- ffmpeg, the fonts and Chrome's libraries;
- Node 24.18.0 through nvm, then `npm ci`;
- Remotion's headless Chrome;
- Python 3.14 through uv, plus the exact Whisper packages;
- the pinned Whisper model;
- the Claude memory link and the two plugins (parallax-doc, ponytail);
- user services, so `systemd-run --user` works over SSH.

Then it runs the render check. It is safe to run again.

Install Claude Code first if you want the plugins installed in the same run: `npm install -g @anthropic-ai/claude-code`, then `claude` once to log in.

## 3. The render check

```bash
REMOTION_GL=$(. ./.remotion-gl.env; echo $REMOTION_GL) npm run setup:check
```

It renders three test frames and compares them with the laptop's frames in `setup/reference/`:

| Test frame | What it covers |
|---|---|
| `CheckPsych` | the psychology cast and captions |
| `CheckCase` | the case-file desk, sheet, tags and stamp |
| `Check3D` | the System design host, stage, city, comic finish and burst |

Expected output:
```
PASS CheckPsych: SSIM 1.0000
PASS CheckCase: SSIM 1.0000
PASS Check3D: SSIM 1.0000   (GPU)   or about 0.94 (CPU-only, software WebGL)
```
On a CPU-only machine the 3D frame looks the same, but grain and soft-shadow pixels differ slightly (measured on the laptop with software WebGL: 0.944, nothing visible). The pass mark is 0.92.

## 4. Rendering on the VM

The commands are the same as in the guides, plus the GL backend that `setup-vm.sh` chose (stored in `.remotion-gl.env`):

```bash
. ./.remotion-gl.env     # sets REMOTION_GL to angle-egl (GPU) or swangle (CPU)
timeout 3000 systemd-run --user --wait --quiet -p MemoryMax=5G -p MemorySwapMax=0 -E PATH=$PATH --working-directory=$PWD \
  npx remotion render <Comp> 04_exports/<name>.mp4 --gl=$REMOTION_GL --concurrency=2 --log=error
```

For the 2D series the `--gl` flag doesn't matter. Wherever a guide says `--gl=angle-egl`, use `--gl=$REMOTION_GL` on the VM.

## 5. Working on both machines

1. **Before starting:** `git pull`.
2. **Add a voice:** commit `01_raw/voice/<name>.mp3` (after levelling), the transcript JSON and `src/<topic>-words.json` together. Never re-transcribe a voice that already has a words file: the committed file *is* the timing.
3. **After a video:** commit the code, words, photos, `Root.tsx`, `package.json`, notes and `claude-memory/`; `git push`. Copy the mp4/png from `04_exports/` with `scp vm:video-editing/04_exports/<file> .` or `aws s3 cp`.
4. Don't run Claude on both machines at the same time on the same branch, or memories and notes will conflict.

## 6. Claude Code on the VM

- `CLAUDE.md` and `claude-memory/` give Claude the same rules and preferences (full auto, best first, unique worlds, comic only for System design…).
- For the "make it, no questions" flow, copy the laptop's permission mode into `.claude/settings.local.json` on the VM (it's not in git):
  ```json
  {"permissions": {"defaultMode": "bypassPermissions"}}
  ```
- Never put API keys (e.g. OpenRouter) in the repo. Set them as environment variables on the VM.

## 7. If the check fails

| Symptom | Fix |
|---|---|
| All three fail with SSIM 0 | ffmpeg missing or a reference PNG missing: `git lfs` isn't used, so run `git pull` and check `setup/reference/` |
| 2D frames fail (< 0.995), text looks different | fonts: re-run step 1 of the script, then `fc-cache -f`; check internet access to fonts.gstatic.com (Google fonts load at render time) |
| `Check3D` crashes or is black | GPU driver missing: use `REMOTION_GL=swangle`; on GPU machines install the NVIDIA driver and check `nvidia-smi` |
| `systemd-run` "Failed to connect to bus" | `sudo loginctl enable-linger $USER`, log out and back in |
| Chrome won't start (missing .so) | re-run step 1; `npx remotion browser ensure` |
| `uv venv --python 3.14.4` fails | the script falls back to the latest 3.14; that's fine because the package versions are still locked |

## 8. Refreshing the references (laptop only)

If the kits change on purpose (new look for the cast, new finish), refresh the reference frames on the laptop, commit them, then re-check on the VM:
```bash
npm run setup:reference && git add setup/reference && git commit -m "Refresh render references"
```
