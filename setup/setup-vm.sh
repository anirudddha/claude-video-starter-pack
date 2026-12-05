#!/usr/bin/env bash
# One-command setup for a fresh Ubuntu VM (AWS EC2, 22.04 / 24.04 / 26.04), so it renders exactly like the laptop.
#   git clone <repo> video-editing && cd video-editing && bash setup/setup-vm.sh
# Safe to re-run. Every version here is pinned to what the laptop uses.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$(pwd)
NODE_VERSION=$(cat .nvmrc)          # 24.18.0
PY_VERSION=3.14.4                    # laptop's Python

step() { printf '\n\033[1;32m== %s\033[0m\n' "$*"; }

step "1/8 System packages (ffmpeg, git, fonts, Chrome libraries)"
sudo apt-get update -y
sudo apt-get install -y curl git ffmpeg ca-certificates build-essential fontconfig \
  fonts-noto-core fonts-noto-mono fonts-noto-color-emoji fonts-noto-cjk fonts-dejavu-core fonts-dejavu-extra fonts-dejavu-mono \
  fonts-liberation fonts-freefont-ttf fonts-urw-base35 fonts-lato fonts-ubuntu \
  libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libxrandr2 libxkbcommon0 libxfixes3 libxcomposite1 libxdamage1 \
  libpango-1.0-0 libcairo2 libcups2 libdrm2 libegl1 libgl1 libgles2 mesa-utils
sudo apt-get install -y libasound2t64 2>/dev/null || sudo apt-get install -y libasound2
sudo fc-cache -f >/dev/null

step "2/8 Node $NODE_VERSION (nvm)"
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] || curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# shellcheck disable=SC1091
. "$NVM_DIR/nvm.sh"
nvm install "$NODE_VERSION" && nvm alias default "$NODE_VERSION" && nvm use "$NODE_VERSION"
npm install -g npm@11.16.0

step "3/8 Node packages, exact lockfile versions"
npm ci

step "4/8 Remotion's pinned headless Chrome"
npx remotion browser ensure

step "5/8 Python $PY_VERSION + exact Whisper packages (uv)"
command -v uv >/dev/null || curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
[ -x .venv/bin/python ] || uv venv --python "$PY_VERSION" .venv || uv venv --python 3.14 .venv
uv pip install --python .venv/bin/python -r requirements.lock.txt

step "6/8 Whisper model large-v3-turbo at the pinned snapshot (~1.6 GB)"
.venv/bin/python - <<'PY'
import importlib.util, pathlib
spec = importlib.util.spec_from_file_location("t", "scripts/transcribe.py"); t = importlib.util.module_from_spec(spec); spec.loader.exec_module(t)
from faster_whisper import WhisperModel
WhisperModel(t.MODEL, device="cpu", compute_type="int8", download_root=str(t.ROOT / ".models"), revision=t.REVISION)
print("model ready:", t.MODEL, t.REVISION)
PY

step "7/8 Claude Code: shared memory, plugins, memory-capped renders"
MEM="$HOME/.claude/projects/$(printf '%s' "$ROOT" | sed 's#[^A-Za-z0-9]#-#g')/memory"
mkdir -p "$(dirname "$MEM")"
if [ -d "$MEM" ] && [ ! -L "$MEM" ]; then mv "$MEM" "$MEM.bak.$(date +%s)"; fi
ln -sfn "$ROOT/claude-memory" "$MEM"     # memory lives in the repo, so laptop and VM share it through git
echo "memory -> $MEM"
if command -v claude >/dev/null; then
  claude plugin marketplace add sanskarprajapati/parallax-doc || true
  claude plugin install parallax-doc@parallax-doc || true
  claude plugin marketplace add DietrichGebert/ponytail || true
  claude plugin install ponytail@ponytail || true
else
  echo "Claude Code not installed yet: npm install -g @anthropic-ai/claude-code, then re-run this script for the plugins."
fi
sudo loginctl enable-linger "$USER" || true   # lets `systemd-run --user` work over SSH

step "8/8 Render check against the laptop's reference frames"
if [ -e /dev/dri/renderD128 ] || command -v nvidia-smi >/dev/null; then GL=angle-egl; else GL=swangle; fi
echo "GL backend: $GL  (use --gl=$GL in render commands on this machine)"
echo "export REMOTION_GL=$GL" > .remotion-gl.env
REMOTION_GL=$GL node scripts/verify-setup.mjs
