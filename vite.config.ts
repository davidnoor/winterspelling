import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function getCommitSha(): string {
  const vercelSha = process.env.VERCEL_GIT_COMMIT_SHA;
  if (vercelSha) return vercelSha.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

interface EditorWordEntry {
  word: string;
  sentence: string;
  hint: string;
  emoji: string;
}

const TARGET_FILES: Record<
  string,
  { file: string; exportName: string; kind: 'extra' | 'full' | 'fry' }
> = {
  'cozy-magic': { file: 'src/data/words/cozyMagic.ts', exportName: 'COZY_MAGIC_GRADES', kind: 'extra' },
  'nature-pals': { file: 'src/data/words/naturePals.ts', exportName: 'NATURE_PALS_GRADES', kind: 'extra' },
  'space-quest': { file: 'src/data/words/spaceQuest.ts', exportName: 'SPACE_QUEST_GRADES', kind: 'extra' },
  'craft-bakery': { file: 'src/data/words/craftBakery.ts', exportName: 'CRAFT_BAKERY_GRADES', kind: 'extra' },
  'mythical-skies': { file: 'src/data/words/mythicalSkies.ts', exportName: 'MYTHICAL_SKIES_GRADES', kind: 'full' },
  'coral-cove': { file: 'src/data/words/coralCove.ts', exportName: 'CORAL_COVE_GRADES', kind: 'full' },
  'dino-valley': { file: 'src/data/words/dinoValley.ts', exportName: 'DINO_VALLEY_GRADES', kind: 'full' },
  'fry-dolch': { file: 'src/data/words/fryDolch.ts', exportName: 'FRY_DOLCH_RAW', kind: 'fry' },
};

function escapeSingle(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function formatGradeMap(grades: Record<string, EditorWordEntry[]>): string {
  const keys = Object.keys(grades)
    .map(Number)
    .sort((a, b) => a - b);
  const blocks = keys.map((g) => {
    const rows = (grades[String(g)] ?? [])
      .map(
        (e) =>
          `    ['${escapeSingle(e.word)}', '${escapeSingle(e.sentence)}', '${escapeSingle(e.hint)}', '${escapeSingle(e.emoji)}'],`,
      )
      .join('\n');
    return `  ${g}: [\n${rows}\n  ],`;
  });
  return `{\n${blocks.join('\n')}\n}`;
}

function devLevelEditorPlugin(): Plugin {
  return {
    name: 'winters-spelling-dev-level-editor',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev-editor/save', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });
        req.on('end', () => {
          try {
            const payload = JSON.parse(raw) as {
              targetId: string;
              grades: Record<string, EditorWordEntry[]>;
            };
            const target = TARGET_FILES[payload.targetId];
            if (!target) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: 'Unknown targetId' }));
              return;
            }

            const absPath = path.resolve(process.cwd(), target.file);
            let source = '';

            if (target.kind === 'extra') {
              source = `import { ExtraGradeBanks } from './helpers';\n\nexport const ${target.exportName}: ExtraGradeBanks = ${formatGradeMap(payload.grades)};\n`;
            } else if (target.kind === 'full') {
              source = `import { GradeLevel } from '../../types/game';\nimport { RawWordTuple } from './helpers';\n\nexport const ${target.exportName}: Record<GradeLevel, RawWordTuple[]> = ${formatGradeMap(payload.grades)};\n`;
            } else {
              source = `import { GradeLevel, WordEntry } from '../../types/game';\nimport { RawWordTuple, toWordEntries } from './helpers';\n\nconst FRY_DOLCH_RAW: Record<GradeLevel, RawWordTuple[]> = ${formatGradeMap(payload.grades)};\n\nconst WORLD_SIGHT_OFFSETS: Record<string, number> = {\n  'cozy-magic': 0,\n  'nature-pals': 10,\n  'space-quest': 20,\n  'craft-bakery': 30,\n  'mythical-skies': 5,\n  'coral-cove': 15,\n  'dino-valley': 25,\n};\n\nfunction getWorldOffset(themeId: string): number {\n  if (themeId in WORLD_SIGHT_OFFSETS) return WORLD_SIGHT_OFFSETS[themeId];\n  let sum = 0;\n  for (let i = 0; i < themeId.length; i++) sum += themeId.charCodeAt(i);\n  return sum;\n}\n\nexport function getFryDolchGradeWords(gradeLevel: GradeLevel): WordEntry[] {\n  return toWordEntries(FRY_DOLCH_RAW[gradeLevel] ?? FRY_DOLCH_RAW[3]);\n}\n\nexport function getFryDolchWordForLesson(\n  themeId: string,\n  gradeLevel: GradeLevel,\n  lessonIndex: number,\n): WordEntry {\n  const entries = getFryDolchGradeWords(gradeLevel);\n  const idx = (getWorldOffset(themeId) + lessonIndex) % entries.length;\n  return entries[idx];\n}\n`;
            }

            fs.writeFileSync(absPath, source, 'utf8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, file: target.file }));
          } catch (err) {
            res.statusCode = 500;
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Failed to save file',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devLevelEditorPlugin()],
  define: {
    __APP_COMMIT__: JSON.stringify(getCommitSha()),
  },
});
