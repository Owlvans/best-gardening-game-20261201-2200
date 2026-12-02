// Glowroot Garden — hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output folder
// and writes its dossier.json there with the vendored make.fun library,
// exactly as the kit requires. Locally, MAKEFUN_OUTPUT_DIR names the
// output folder:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  // Report the dossier size as well as its path: an over-cap dossier is the
  // one refusal a maker can spot from this line alone, before submitting.
  console.log('Glowroot Garden dossier written to', join(outputDir, 'dossier.json'), `(${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: dossier refused —', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
