// Alley Duel hand-in program (Node 22, standard library only).
// Copies the static game and its screenshots to the output directory and
// writes dossier.json with the kit's vendored buildDossier, so the judge
// sees the same table, hands, intent bubble and combo meter as the shots.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const repositoryRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outputDirectory, { recursive: true });
  cpSync(join(repositoryRoot, "game"), join(outputDirectory, "game"), { recursive: true });
  mkdirSync(join(outputDirectory, "screenshots"), { recursive: true });
  const screenshots = join(repositoryRoot, "screenshots");
  if (existsSync(screenshots)) {
    cpSync(screenshots, join(outputDirectory, "screenshots"), { recursive: true });
  }
}

function writeJudgeDossier(): void {
  const dossier = buildDossier(outputDirectory, dossierCaps);
  writeFileSync(join(outputDirectory, "dossier.json"), dossier);
}

copyEntryIntoOutput();
writeJudgeDossier();
console.log("Alley Duel: game, screenshots and dossier.json written to", outputDirectory);
