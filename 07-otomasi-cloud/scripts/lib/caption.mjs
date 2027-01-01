// Membaca caption YT / IG / TikTok / Facebook dari caption-dan-tagar.md
// atau membuat caption default untuk video panjang.
import fs from 'node:fs';
import path from 'node:path';

function potongRapi(teks, maks = 68) {
  const bersih = String(teks || '').replace(/\s+/g, ' ').trim();
  if (bersih.length <= maks) return bersih;
  const potong = bersih.slice(0, maks);
  const spasi = potong.lastIndexOf(' ');
  return (spasi > maks * 0.6 ? potong.slice(0, spasi) : potong).replace(/[,:;|\-–—]+$/, '').trim();
}

export function ambilCaptionShort(rootProyek, nomorVideo, judulFallback = '') {
  const fileCaption = path.join(rootProyek, '03-episode-dan-naskah', 'paket-bulan-1', 'caption-dan-tagar.md');
  const hasil = {
    ytJudul: potongRapi(judulFallback || `Cerita Kelas 3B #${nomorVideo}`, 62),
    ytDeskripsi: `${judulFallback}\n\n#Shorts #MejaGuru #GuruBaru`,
    ig: `${judulFallback}\n\n#mejaguru #gurusd #gurumi #gurubaru #kelas3`,
    fb: `${judulFallback}\n\n#mejaguru #gurusd #gurumi #gurubaru #kelas3`,
    tiktok: `${judulFallback} #mejaguru #gurusd #gurubaru`,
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
    if (mJudul) hasil.ytJudul = potongRapi(mJudul[1].trim(), 90);
    if (mDesk) hasil.ytDeskripsi = mDesk[1].trim();
  }
  return hasil;
}

export function buatCaptionPanjang(judul, catatan = '') {
  const bersihJudul =
    judul.trim().length <= 58 ? `${judul.trim()} | Meja Guru` : potongRapi(judul, 70);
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
