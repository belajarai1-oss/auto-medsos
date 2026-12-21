// Menyamakan pegangan proyek untuk Claude Code dan Antigravity.
//   Sumber yang diedit:
//     CLAUDE.md                         -> aturan proyek
//     .agents/skills/                   -> skill (format Agent Skills)
//   Hasil salinan (jangan diedit langsung):
//     .agents/rules/pegangan-karakter.md  (aturan selalu aktif di Antigravity)
//     .claude/skills/                     (skill untuk Claude Code)
// Jalankan: npm run sinkron-agen
import {cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const akar = join(dirname(fileURLToPath(import.meta.url)), '..');

// 1. CLAUDE.md -> aturan Antigravity
const pegangan = readFileSync(join(akar, 'CLAUDE.md'), 'utf8');
const aturan = join(akar, '.agents', 'rules', 'pegangan-karakter.md');
mkdirSync(dirname(aturan), {recursive: true});
writeFileSync(
  aturan,
  '---\ntrigger: always_on\n---\n\n' +
    '<!-- SALINAN OTOMATIS dari CLAUDE.md. Jangan edit di sini: edit CLAUDE.md lalu jalankan npm run sinkron-agen -->\n\n' +
    pegangan,
);
console.log('aturan  :', '.agents/rules/pegangan-karakter.md');

// 2. .agents/skills -> .claude/skills (skill buatan proyek saja)
const sumberSkill = join(akar, '.agents', 'skills');
const tujuanSkill = join(akar, '.claude', 'skills');
if (existsSync(sumberSkill)) {
  for (const nama of ['video-mejaguru']) {
    const dari = join(sumberSkill, nama);
    const ke = join(tujuanSkill, nama);
    rmSync(ke, {recursive: true, force: true});
    cpSync(dari, ke, {recursive: true});
    console.log('skill   :', `.claude/skills/${nama}`);
  }
}
