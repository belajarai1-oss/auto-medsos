// Menyimpan hasil otomasi ke branch main, aman walau ada otomasi lain yang menyimpan bersamaan.
// Dipakai oleh semua workflow di .github/workflows.
//
// Pemakaian: node 07-otomasi-cloud/scripts/simpan-ke-repo.mjs "pesan commit" <file/folder> [...]
//
// Bila dua proses mengubah file yang sama:
//   .json  digabung per bagian (perubahan short dan panjang sama-sama dipakai)
//   .md    baris dari kedua proses disimpan
//   lain   proses berhenti dengan error, tidak menebak
// Gagal menyimpan = workflow merah + pesan Telegram, tidak lagi diam-diam dianggap sukses.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {kirimPesanTelegram, escHTML} from './lib/telegram.mjs';

const [pesan, ...daftarPath] = process.argv.slice(2);
const MAKS_COBA = 6;

function git(args, {boleh = [0]} = {}) {
  const r = spawnSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: {...process.env, GIT_EDITOR: 'true'},
  });
  if (!boleh.includes(r.status)) {
    throw new Error(`git ${args[0]} gagal: ${(r.stderr || r.stdout || '').trim().slice(-300)}`);
  }
  return r;
}

const sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const objek = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

// Penggabungan tiga arah: hanya bagian yang benar-benar diubah proses ini yang menimpa versi GitHub.
function gabung(dasar, github, milikku) {
  if (sama(milikku, dasar)) return github;
  if (sama(github, dasar) || sama(github, milikku)) return milikku;
  if (objek(github) && objek(milikku)) {
    const d = objek(dasar) ? dasar : {};
    const hasil = {};
    for (const k of new Set([...Object.keys(github), ...Object.keys(milikku)])) {
      const nilai = gabung(d[k], github[k], milikku[k]);
      if (nilai !== undefined) hasil[k] = nilai;
    }
    return hasil;
  }
  if (Array.isArray(github) && Array.isArray(milikku)) {
    const d = Array.isArray(dasar) ? dasar : [];
    const ada = (daftar, x) => daftar.some((y) => sama(x, y));
    const baru = milikku.filter((x) => !ada(d, x) && !ada(github, x));
    const tersisa = github.filter((x) => !ada(d, x) || ada(milikku, x));
    // riwayat & bank riset menaruh item terbaru di depan, antrean episode di belakang
    const diDepan = baru.length > 0 && sama(milikku[0], baru[0]);
    return diDepan ? [...baru, ...tersisa] : [...tersisa, ...baru];
  }
  return milikku;
}

function selesaikanBentrok() {
  const bentrok = git(['diff', '--name-only', '--diff-filter=U', '-z']).stdout.split('\0').filter(Boolean);
  if (!bentrok.length) throw new Error('rebase berhenti tanpa daftar file bentrok');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mejaguru-'));
  for (const file of bentrok) {
    // Saat rebase: tahap 1 = versi awal, 2 = versi GitHub, 3 = hasil proses ini
    const [dasar, github, milikku] = [1, 2, 3].map((n) => {
      const r = git(['show', `:${n}:${file}`], {boleh: [0, 128]});
      return r.status === 0 ? r.stdout : null;
    });
    if (github === null || milikku === null) throw new Error(`${file} dihapus oleh salah satu proses`);
    let hasil;
    if (file.endsWith('.json')) {
      const urai = (t) => (t === null ? undefined : JSON.parse(t));
      hasil = JSON.stringify(gabung(urai(dasar), urai(github), urai(milikku)), null, 2) + '\n';
    } else if (file.endsWith('.md')) {
      const [a, b, c] = [['github', github], ['dasar', dasar ?? ''], ['milikku', milikku]].map(([nama, isi]) => {
        const f = path.join(tmp, nama);
        fs.writeFileSync(f, isi);
        return f;
      });
      hasil = git(['merge-file', '-p', '--union', a, b, c]).stdout;
    } else {
      throw new Error(`${file} diubah dua proses sekaligus`);
    }
    fs.writeFileSync(file, hasil, 'utf8');
    git(['add', '--', file]);
    console.log(`🔀 ${file} digabung dengan versi GitHub.`);
  }
  fs.rmSync(tmp, {recursive: true, force: true});
}

async function simpan() {
  if (!pesan || !daftarPath.length) throw new Error('Tulis pesan commit dan minimal satu file/folder.');
  process.chdir(git(['rev-parse', '--show-toplevel']).stdout.trim());
  git(['config', 'user.name', 'Meja Guru Bot']);
  git(['config', 'user.email', 'bot@mejaguru.local']);
  git(['add', '--', ...daftarPath]);
  if (git(['diff', '--cached', '--quiet'], {boleh: [0, 1]}).status === 0) {
    console.log('ℹ️ Tidak ada perubahan untuk disimpan.');
    return;
  }
  git(['commit', '-q', '-m', pesan]);

  for (let coba = 1; coba <= MAKS_COBA; coba++) {
    git(['fetch', '-q', 'origin', 'main']);
    // --autostash: file hasil render yang tidak ikut disimpan tidak boleh menghalangi
    let r = git(['rebase', '--autostash', 'FETCH_HEAD'], {boleh: [0, 1]});
    for (let i = 0; r.status !== 0; i++) {
      if (i >= 5) throw new Error('bentrok tidak selesai setelah 5 langkah');
      selesaikanBentrok();
      r = git(['rebase', '--continue'], {boleh: [0, 1]});
    }
    const push = git(['push', '-q', 'origin', 'HEAD:main'], {boleh: [0, 1]});
    if (push.status === 0) {
      console.log('💾 Tersimpan di GitHub.');
      return;
    }
    console.warn(`⚠️ Percobaan ${coba} didahului proses lain, mengulang...`);
    await new Promise((ok) => setTimeout(ok, 1000 * coba + Math.random() * 2000));
  }
  throw new Error(`push ditolak ${MAKS_COBA} kali`);
}

try {
  await simpan();
} catch (err) {
  console.error('⛔ Gagal menyimpan ke GitHub:', err.message);
  process.exitCode = 1;
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    await kirimPesanTelegram(
      `❌ <b>Hasil otomasi gagal disimpan ke GitHub</b>\nJangan ketuk tombol di pesan sebelumnya, ulangi langkah terakhir.\nPenyebab: <code>${escHTML(err.message)}</code>`,
    ).catch(() => {});
  }
}
