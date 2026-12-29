// Merapikan segmen video panjang tulisan AI ke bentuk yang dikenal YoutubeCampuran.tsx.
// Dipakai saat storyboard dibuat (07-otomasi-cloud) dan sekali lagi sebelum render.

export const BENDA_SIMULASI = ['map-kurikulum', 'kartu-kilat', 'jam-kelas', 'buku-modul', 'kalender-jarak', 'tutup-botol'];
const HOST = ['netral', 'ide', 'bingung', 'gugup', 'senang'];
const MURID = ['dimas', 'nara', 'bima', 'sasa'];
export const POLA_KALI = /(\d+)\s*[x×*]\s*(\d+)/i;

const objek = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
const keTeks = (x) => {
  if (x === null || x === undefined || typeof x === 'boolean') return '';
  if (Array.isArray(x)) return x.map(keTeks).filter(Boolean).join(' · ');
  if (objek(x)) return Object.values(x).map(keTeks).filter(Boolean).join(' · ');
  return String(x).trim();
};
const keDaftar = (x) => (Array.isArray(x) ? x : x === null || x === undefined ? [] : [x]);
/** Isi kartu: daftar menjadi butir per baris. */
const keButir = (x) => (Array.isArray(x) && x.length > 1 ? x.map((b) => `• ${keTeks(b)}`).join('\n') : keTeks(x));

function rapikanBanding(b) {
  if (!objek(b)) return null;
  const sisi = (nama, lain, judulBawaan) => {
    const isi = b[`${nama}Isi`] ?? b[nama] ?? b[lain];
    const dalam = objek(isi) ? isi : {isi};
    return {judul: keTeks(b[`${nama}Judul`] ?? dalam.judul) || judulBawaan, isi: keTeks(dalam.isi ?? dalam.teks)};
  };
  const kiri = sisi('kiri', 'salah', 'Jangan');
  const kanan = sisi('kanan', 'benar', 'Lakukan');
  if (!kiri.isi || !kanan.isi) return null;
  return {...b, kiriJudul: kiri.judul, kiriIsi: kiri.isi, kananJudul: kanan.judul, kananIsi: kanan.isi};
}

function rapikanSimulasi(sim) {
  if (!objek(sim)) return null;
  const label = keDaftar(sim.label)
    .map((l) => (objek(l) ? Object.values(l).map(keTeks).filter(Boolean).join('|') : keTeks(l)))
    .filter(Boolean);
  const catatan = keTeks(sim.catatan);
  let benda = keTeks(sim.benda);
  const [, a = 0, b = 0] = label.join(' ').match(POLA_KALI) || [];
  const bisaKelompok = a >= 1 && a <= 5 && b >= 1 && b <= 10;
  if (!BENDA_SIMULASI.includes(benda) && /tutup|botol|kelereng|lidi|biji|sedotan|batu/i.test(benda)) benda = 'tutup-botol';
  if (!BENDA_SIMULASI.includes(benda) || (benda === 'tutup-botol' && !bisaKelompok)) benda = 'buku-modul';
  if (benda === 'buku-modul' && !label.length) return null;
  return {
    ...sim,
    benda,
    ...(sim.judul ? {judul: keTeks(sim.judul)} : {}),
    ...(label.length ? {label: benda === 'buku-modul' ? label.map((l) => l.replaceAll('|', ': ')) : label} : {}),
    ...(catatan ? {catatan} : {}),
  };
}

const rapikanDaftar = (x, maks, kunci, ubah = (o) => o) => {
  const hasil = keDaftar(x)
    .map((o) => ubah(objek(o) ? {...o, [kunci]: keTeks(o[kunci])} : {[kunci]: keTeks(o)}))
    .filter((o) => o[kunci])
    .slice(0, maks);
  return hasil.length ? hasil : null;
};
const teksBila = (o, ...nama) => {
  const h = {...o};
  for (const n of nama) if (n in h) h[n] = keTeks(h[n]);
  return h;
};

function rapikanSatu(asal) {
  const s = {...asal};
  const atur = (nama, nilai) => (nilai ? (s[nama] = nilai) : delete s[nama]);
  s.babak = keTeks(s.babak) || 'Meja Guru';
  if (s.jenis !== '3d' && s.jenis !== '2d') s.jenis = s.fokus ? '3d' : '2d';

  if (s.jenis === '3d') {
    const fokus = keDaftar(s.fokus)
      .map((f) => (objek(f) ? f : {jenis: keTeks(f)}))
      .filter((f) => ['arif', 'arifDekat', 'papan', 'kelas', 'belakang'].includes(f.jenis) || (f.jenis === 'murid' && MURID.includes(f.nama)));
    s.fokus = fokus.length ? fokus : [{jenis: 'arif'}];
    if (![...HOST, 'kaget'].includes(s.ekspresiArif)) s.ekspresiArif = 'netral';
    const papan = typeof s.papanTulis === 'string' ? s.papanTulis.split(' / ') : keDaftar(s.papanTulis);
    atur('papanTulis', papan.length ? papan.map(keTeks).filter(Boolean) : null);
    return s;
  }

  for (const n of ['judul', 'label']) atur(n, keTeks(s[n]));
  if (!HOST.includes(s.host)) delete s.host;
  if (s.posisiHost !== 'kiri' && s.posisiHost !== 'kanan') delete s.posisiHost;
  atur('alur', rapikanDaftar(s.alur, 4, 'judul', (o) => teksBila(o, 'nomor', 'sub')));
  atur('kolom', rapikanDaftar(s.kolom, 3, 'judul', (o) => ({...teksBila(o, 'sub'), ...('isi' in o ? {isi: keButir(o.isi)} : {})})));
  atur('baris', rapikanDaftar(s.baris, 5, 'teks'));
  atur('tangga', rapikanDaftar(s.tangga, 5, 'teks', (o) => teksBila(o, 'catatan')));
  atur('banding', rapikanBanding(s.banding));
  atur('simulasi', rapikanSimulasi(s.simulasi));
  if (s.ucapan) atur('ucapan', keTeks(s.ucapan.teks) && teksBila({siapa: '', ...s.ucapan}, 'siapa', 'teks'));

  // Satu visual besar per segmen supaya tidak bertumpuk
  const besar = ['simulasi', 'banding', 'alur', 'kolom', 'tangga'].filter((n) => s[n]);
  for (const n of besar.slice(1)) delete s[n];
  if (besar.length) delete s.baris;
  return s;
}

/** @returns {{segmen: object[], masalah: string[]}} masalah berisi hal yang tidak bisa dirapikan otomatis. */
export function rapikanSegmen(segmen) {
  const hasil = keDaftar(segmen).filter(objek).map(rapikanSatu);
  const masalah = [];
  hasil.forEach((s, i) => {
    if (typeof s.teks !== 'string' || !s.teks.trim()) masalah.push(`segmen ${i + 1} tanpa narasi`);
    if (s.jenis === '2d' && !['simulasi', 'banding', 'alur', 'kolom', 'tangga', 'baris', 'ucapan', 'label'].some((n) => s[n]))
      masalah.push(`segmen ${i + 1} tidak punya gambar yang bisa ditampilkan`);
  });
  if (!hasil.length) masalah.push('tidak ada segmen');
  return {segmen: hasil, masalah};
}
