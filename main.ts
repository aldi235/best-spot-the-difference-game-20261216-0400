// Marmalade Harbor — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES modules,
// no build step, no network). This program copies game/ and screenshots/
// beside it into the output directory (/output in the grader, or
// MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with the vendored
// make.fun library, which is what the judge reads.
//
// Play it locally:  node serve.ts        then open http://localhost:8080
// Hand it in locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for a game dossier: dossier text, screenshot count/size,
// and the size of the game/ tree that shares /output with them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

/** One line per screenshot handed in, so a local run shows what the judge gets. */
function reportScreenshots(): void {
  const dir = join(here, 'screenshots');
  if (!existsSync(dir)) {
    console.error('main.ts: screenshots/ is missing — the dossier needs 3 or 4 images');
    process.exitCode = 1;
    return;
  }
  const shots = readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  for (const name of shots) {
    const bytes = statSync(join(dir, name)).size;
    const over = bytes > caps.screenshots.max_bytes ? '  OVER THE 256 KiB CAP' : '';
    console.log(`screenshot ${name}: ${bytes} bytes${over}`);
  }
  if (shots.length < 3 || shots.length > caps.screenshots.max) {
    console.error(`main.ts: expected 3 or 4 screenshots, found ${shots.length}`);
    process.exitCode = 1;
  }
}

copyEntry();
writeDossier();
if (process.exitCode !== 1) {
  reportScreenshots();
  console.log(`Marmalade Harbor handed in to ${out} (game/, screenshots/, dossier.json)`);
}
