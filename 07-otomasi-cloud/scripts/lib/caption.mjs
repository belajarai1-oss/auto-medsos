// Membaca caption YT / IG / TikTok / Facebook dari caption-dan-tagar.md
// atau membuat caption default untuk video panjang.
import fs from 'node:fs';
import path from 'node:path';

export function ambilCaptionShort(rootProyek, nomorVideo, judulFallback = '') {
  const fileCaption = path.join(rootProyek, '03-episode-dan-naskah', 'paket-bulan-1', 'caption-dan-tagar.md');
  const hasil = {
    ytJudul: `${judulFallback || `Meja Guru #${nomorVideo}`} | Meja Guru #shorts`.slice(0, 100),
    ytDeskripsi: `${judulFallback}\n\n#mejaguru #gurusd #tipsmengajar #shorts`,
    ig: `${judulFallback}\n\n#mejaguru #gurusd #gurumi #tipsmengajar #gurubaru #kelas3`,
    fb: `${judulFallback}\n\n#mejaguru #gurusd #gurumi #tipsmengajar #gurubaru #kelas3`,
    tiktok: `${judulFallback} #mejaguru #gurusd #tipsmengajar #gurubaru`,
  };
  if (!fs.existsSync(fileCaption)) return hasil;

  const teks = fs.readFileSync(fileCaption, 'utf8').replace(/\r\n/g, '\n');
  const polaBagian = new RegExp(`## Video ${nomorVideo} ·[\\s\\S]*?(?=\\n---\\n|\\n## Video |$)`);
  const cocok = teks.match(polaBagian);
  if (!cocok) return hasil;

  const blok = cocok[0];
  const ambilKode = (label) => {
    const m = blok.match(new RegExp(`\\*\\*${label}\\*\\*\\s*\\n\`\`\`[^\\n]*\\n([\\s\\S]*?)\\n\`\`\``));
    return m ? m[1].trim() : null;
  };

  const ig = ambilKode('IG');
  const tiktok = ambilKode('TikTok');
  const yt = ambilKode('YT');

  if (ig) {
    hasil.ig = ig;
    hasil.fb = ig;
  }
  if (tiktok) hasil.tiktok = tiktok;
  if (yt) {
    const mJudul = yt.match(/^Judul:\s*(.+)$/m);
    const mDesk = yt.match(/^Deskripsi:\s*([\s\S]+)$/m);
    if (mJudul) hasil.ytJudul = mJudul[1].trim().slice(0, 100);
    if (mDesk) hasil.ytDeskripsi = mDesk[1].trim();
  }
  return hasil;
}

export function buatCaptionPanjang(judul, catatan = '') {
  const bersihJudul = `${judul} | Meja Guru`.slice(0, 100);
  const deskripsi = [
    judul,
    catatan ? `\n${catatan}` : '',
    '\nHalo teman semeja! Bareng guru baru di Meja Guru kita belajar pelan-pelan dari kebijakan sampai praktik nyata di Kelas 3B.',
    '\nKalau ada topik atau masalah kelas yang ingin dibahas, tulis di kolom komentar ya!',
    '\n#mejaguru #gurusd #gurumi #kurikulummerdeka #tipsmengajar #gurubaru',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    ytJudul: bersihJudul,
    ytDeskripsi: deskripsi,
    fb: deskripsi,
    ig: deskripsi,
    tiktok: `${judul} #mejaguru #gurusd #tipsmengajar`,
  };
}
