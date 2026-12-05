// Check stills with one bundle: node scripts/stills.mjs <Comp> <outdir> <sec> [sec...]  (0.4 scale, named by tenths of a second)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [comp, out, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('01_raw')});
const composition = await selectComposition({serveUrl, id: comp, chromiumOptions: {gl: 'angle-egl'}});
for (const s of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * 30));
  await renderStill({serveUrl, composition, frame, output: `${out}/${String(Math.round(parseFloat(s) * 10)).padStart(5, "0")}.png`, scale: 0.4, chromiumOptions: {gl: 'angle-egl'}});
  process.stdout.write(s + ' ');
}
