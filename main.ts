// SUNSPILL hand-in program — thread the storm gate, or ride the sun lane.
//
// The judge never sees this repository directly: it sees what lands in
// the output directory. So this program stages the playable game and
// the four screenshots side by side, then asks the vendored dossier
// builder to describe that exact staging. Nothing is generated here
// and nothing reaches the network — every byte shipped was authored
// in this repository beforehand, which keeps both grader runs equal.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Bounty caps, named once so a future edition edits a single place.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const TREES: readonly string[] = ['game', 'screenshots'];

function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return resolve(override && override.length > 0 ? override : '/output');
}

/** Mirror one tree in name order; refuse links so staging stays plain. */
function mirror(source: string, target: string): { files: number; bytes: number } {
  if (!existsSync(source) || !statSync(source).isDirectory()) {
    throw new Error(`SUNSPILL staging: missing directory ${source}`);
  }
  mkdirSync(target, { recursive: true });
  let files = 0;
  let bytes = 0;
  const walk = (from: string, to: string): void => {
    const entries = readdirSync(from, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const src = join(from, entry.name);
      const dst = join(to, entry.name);
      if (entry.isSymbolicLink()) throw new Error(`SUNSPILL staging: refusing link ${src}`);
      if (entry.isDirectory()) {
        mkdirSync(dst, { recursive: true });
        walk(src, dst);
      } else if (entry.isFile()) {
        copyFileSync(src, dst);
        files += 1;
        bytes += statSync(src).size;
      } else {
        throw new Error(`SUNSPILL staging: unsupported entry ${src}`);
      }
    }
  };
  walk(source, target);
  return { files, bytes };
}

function main(): void {
  const root = repoRoot();
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  for (const tree of TREES) {
    const report = mirror(join(root, tree), join(out, tree));
    console.log(`staged ${tree}/ (${report.files} files, ${report.bytes} bytes)`);
  }
  // Dossier from the staged copy, so it can never drift from the hand-in.
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`wrote dossier.json (${dossier.length} bytes)`);
}

main();
