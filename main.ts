// EDGEHOUSE — entry for make.fun's "Make the best curling game" bounty
// (best-curling-game-20261228-2125). The law: THE BUTTON SCORES NOTHING.
// Ring values invert curling (edge 3, 8ft 2, 4ft 1, button 0), so every
// shot aims at the rim and defence means hitting rival stones INTO the
// button. The game lives in game/ as static files a browser loads offline.
//
// This program hands the game in: it copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json through
// buildDossier from the vendored make.fun library (vendor/makefun-game.ts,
// the kit's copy, unchanged). Two runs write the same bytes.
// Outside the grader: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
