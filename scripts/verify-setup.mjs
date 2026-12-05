// Proves this machine renders exactly like the laptop the references were made on.
//   node scripts/verify-setup.mjs          render frame 45 of each Check* composition and compare with setup/reference/
//   node scripts/verify-setup.mjs --write  (laptop only) refresh the references
// Pass: SSIM >= 0.995 for 2D, >= 0.92 for 3D (GPU here = 1.000; software WebGL (swangle) on a CPU-only VM measured 0.944 with no visible difference: grain and soft-shadow pixels differ).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const write = process.argv.includes('--write');
const gl = process.env.REMOTION_GL || 'angle-egl';
const ref = path.resolve('setup/reference');
const out = write ? ref : path.join(os.tmpdir(), 'setup-check');
mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('01_raw')});
let ok = true;
for (const [id, min] of [['CheckPsych', 0.995], ['CheckCase', 0.995], ['Check3D', 0.92]]) {
  const composition = await selectComposition({serveUrl, id, chromiumOptions: {gl}});
  const file = path.join(out, `${id}.png`);
  await renderStill({serveUrl, composition, frame: 45, output: file, chromiumOptions: {gl}});
  if (write) { console.log(`wrote ${file}`); continue; }
  const log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-i', path.join(ref, `${id}.png`), '-lavfi', 'ssim', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
  const m = /All:([\d.]+)/.exec(log) ?? [];
  const ssim = parseFloat(m[1] ?? '0');
  const pass = ssim >= min;
  ok &&= pass;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${id}: SSIM ${ssim.toFixed(4)} (need ${min})  ${file}`);
}
if (!write) { console.log(ok ? '\nThis machine renders like the reference.' : '\nMismatch: see setup/VM_SETUP.md "If the check fails".'); process.exit(ok ? 0 : 1); }
