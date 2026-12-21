// Modul Pengumpul & Pengecek Riset Gratis (100% gratis, tanpa API key)
// Menggunakan 3 sumber Open Access resmi secara berurutan (fallback otomatis):
//   1. ERIC (U.S. Dept. of Education — khusus riset pendidikan & PDF gratis resmi)
//   2. Europe PMC Open Access (artikel peer-reviewed terbuka penuh)
//   3. OpenAlex Open Access (cadangan)
// Setiap tautan dicek langsung via HTTP agar benar-benar bisa dibuka gratis dari HP.
import fs from 'node:fs';
import path from 'node:path';

function susunAbstrakOpenAlex(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const kata = [];
  for (const [word, posisiList] of Object.entries(invertedIndex)) {
    if (!Array.isArray(posisiList)) continue;
    for (const pos of posisiList) kata[pos] = word;
  }
  return kata.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

function formatDaftarPenulis(daftar = []) {
  const belakang = daftar
    .filter(Boolean)
    .map((n) => {
      const s = String(n).trim();
      if (s.includes(',')) return s.split(',')[0].trim(); // format "Hopkins, Sarah"
      const bagian = s.split(/\s+/);
      return bagian[bagian.length - 1];
    })
    .filter(Boolean);
  if (belakang.length === 0) return 'Tim Peneliti';
  if (belakang.length === 1) return belakang[0];
  if (belakang.length === 2) return `${belakang[0]} & ${belakang[1]}`;
  return `${belakang[0]} dkk.`;
}

/**
 * Mengecek langsung via HTTP apakah tautan PDF/artikel benar-benar bisa dibuka gratis (bukan 404/403).
 */
export async function cekTautanGratis(url) {
  if (!url || !/^https?:\/\//i.test(url)) return {bisaDibuka: false, status: 0, urlAkhir: url};
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(7000),
      headers: {'User-Agent': 'Mozilla/5.0 (compatible; MejaGuruResearchBot/1.0)'},
    });
    if (res.ok) return {bisaDibuka: true, status: res.status, urlAkhir: res.url || url};
    if (res.status === 405 || res.status === 403) {
      const resGet = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(7000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MejaGuruResearchBot/1.0)',
          Range: 'bytes=0-1024',
        },
      });
      return {bisaDibuka: resGet.ok || resGet.status === 206, status: resGet.status, urlAkhir: resGet.url || url};
    }
    return {bisaDibuka: false, status: res.status, urlAkhir: url};
  } catch {
    return {bisaDibuka: false, status: 0, urlAkhir: url};
  }
}

// Sumber 1: ERIC Education Database (https://api.ies.ed.gov/eric/) — 100% gratis & khusus pendidikan!
async function cariDiERIC(kataKunci, jumlah) {
  const params = new URLSearchParams({
    search: `${kataKunci} elementary`,
    rows: '10',
    format: 'json',
  });
  const res = await fetch(`https://api.ies.ed.gov/eric/?${params}`, {signal: AbortSignal.timeout(10000)});
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  const docs = data?.response?.docs || [];
  const hasil = [];

  for (const d of docs) {
    if (hasil.length >= jumlah) break;
    if (!d.id || !d.title || !d.description) continue;

    // Prioritaskan PDF resmi gratis dari server ERIC (files.eric.ed.gov/fulltext/<ID>.pdf)
    const pdfUrl = `https://files.eric.ed.gov/fulltext/${d.id}.pdf`;
    const cekPdf = await cekTautanGratis(pdfUrl);
    if (!cekPdf.bisaDibuka) continue;

    hasil.push({
      sumber: 'ERIC',
      sitasi: `${formatDaftarPenulis(d.author)} (${d.publicationdateyear || '?'})`,
      judul: d.title.trim(),
      tahun: d.publicationdateyear || null,
      jurnal: d.source || (d.peerreviewed === 'T' ? 'ERIC Peer-Reviewed Journal' : 'ERIC Education Archive'),
      doi: '',
      urlGratis: pdfUrl,
      halamanRingkas: `https://eric.ed.gov/?id=${d.id}`,
      jenisTautan: 'PDF Gratis Resmi (ERIC) ✅',
      abstrak: String(d.description).replace(/\s+/g, ' ').trim().slice(0, 700),
      dicekPada: new Date().toISOString().slice(0, 10),
    });
  }
  return hasil;
}

// Sumber 2: Europe PMC Open Access — 100% gratis, peer-reviewed, akses penuh
async function cariDiEuropePMC(kataKunci, jumlah) {
  const params = new URLSearchParams({
    query: `${kataKunci} elementary education AND OPEN_ACCESS:y`,
    format: 'json',
    pageSize: '8',
    resultType: 'core',
  });
  const res = await fetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?${params}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  const list = data?.resultList?.result || [];
  const hasil = [];

  for (const item of list) {
    if (hasil.length >= jumlah) break;
    if (!item.pmcid || !item.title || !item.abstractText) continue;
    const urlArtikel = `https://pmc.ncbi.nlm.nih.gov/articles/${item.pmcid}/`;
    const cek = await cekTautanGratis(urlArtikel);
    if (!cek.bisaDibuka) continue;

    const penulis = (item.authorList?.author || []).map((a) => a.lastName || a.fullName).filter(Boolean);
    hasil.push({
      sumber: 'EuropePMC',
      sitasi: `${formatDaftarPenulis(penulis)} (${item.pubYear || '?'})`,
      judul: item.title.replace(/<[^>]+>/g, '').trim(),
      tahun: Number(item.pubYear) || null,
      jurnal: item.journalInfo?.journal?.title || 'Jurnal Open Access PMC',
      doi: item.doi ? `https://doi.org/${item.doi}` : '',
      urlGratis: urlArtikel,
      jenisTautan: 'Artikel Gratis Penuh (PMC) ✅',
      abstrak: String(item.abstractText).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 700),
      dicekPada: new Date().toISOString().slice(0, 10),
    });
  }
  return hasil;
}

// Sumber 3: OpenAlex Open Access (cadangan)
async function cariDiOpenAlex(kataKunci, jumlah) {
  const params = new URLSearchParams({
    search: `${kataKunci} elementary education`,
    filter: 'is_oa:true,type:article,has_abstract:true',
    sort: 'cited_by_count:desc',
    'per-page': '6',
    mailto: 'mejaguru26@gmail.com',
  });
  const res = await fetch(`https://api.openalex.org/works?${params}`, {signal: AbortSignal.timeout(10000)});
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  const hasil = [];

  for (const w of data?.results || []) {
    if (hasil.length >= jumlah) break;
    const kandidatUrl = [w?.best_oa_location?.pdf_url, w?.open_access?.oa_url, w?.best_oa_location?.landing_page_url].filter(Boolean);
    let urlTerpilih = null;
    for (const u of [...new Set(kandidatUrl)]) {
      const cek = await cekTautanGratis(u);
      if (cek.bisaDibuka) {
        urlTerpilih = u;
        break;
      }
    }
    if (!urlTerpilih) continue;
    const penulis = (w.authorships || []).map((a) => a?.author?.display_name).filter(Boolean);
    hasil.push({
      sumber: 'OpenAlex',
      sitasi: `${formatDaftarPenulis(penulis)} (${w.publication_year || '?'})`,
      judul: w.title || 'Tanpa Judul',
      tahun: w.publication_year || null,
      jurnal: w?.primary_location?.source?.display_name || 'Jurnal Open Access',
      doi: w.doi || '',
      urlGratis: urlTerpilih,
      jenisTautan: /\.pdf($|\?)/i.test(urlTerpilih) ? 'PDF Gratis ✅' : 'Artikel Gratis ✅',
      abstrak: susunAbstrakOpenAlex(w.abstract_inverted_index).slice(0, 700),
      dicekPada: new Date().toISOString().slice(0, 10),
    });
  }
  return hasil;
}

/**
 * Mencari jurnal pendidikan/psikologi Open Access asli dan memverifikasi tautan gratisnya.
 */
export async function cariRisetGratis(kataKunci, {jumlah = 2} = {}) {
  const hasil = [];
  const sudahUrl = new Set();
  const tambah = (items) => {
    for (const it of items) {
      if (hasil.length >= jumlah) break;
      if (!sudahUrl.has(it.urlGratis)) {
        hasil.push(it);
        sudahUrl.add(it.urlGratis);
      }
    }
  };

  for (const pencari of [cariDiERIC, cariDiEuropePMC, cariDiOpenAlex]) {
    if (hasil.length >= jumlah) break;
    try {
      const ditemukan = await pencari(kataKunci, jumlah - hasil.length);
      tambah(ditemukan);
    } catch {
      // lanjut otomatis ke sumber gratis berikutnya
    }
  }
  return hasil;
}

/**
 * Mencocokkan rujukan yang sudah tersimpan di rujukan-riset.md berdasarkan naskah
 * (mis. untuk Video #1-#24 agar link PDF gratisnya langsung muncul di Telegram HP!).
 */
export function ambilRujukanTersimpan(rootProyek, teksNaskah = '') {
  const fileMd = path.join(rootProyek, '03-episode-dan-naskah', 'paket-bulan-1', 'rujukan-riset.md');
  if (!fs.existsSync(fileMd) || !teksNaskah) return [];

  const baris = fs.readFileSync(fileMd, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const teksLower = teksNaskah.toLowerCase();
  const cocok = [];

  for (const b of baris) {
    if (!b.startsWith('|') || b.startsWith('|---') || b.startsWith('| Seri') || b.startsWith('| Video')) continue;
    const kolom = b.split('|').map((s) => s.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
    if (kolom.length < 4) continue;
    const [seri, rujukan, statusPdf, tautan, catatan = ''] = kolom;

    const mPeneliti = rujukan.match(/^([A-Za-zÀ-ÿ'-]+)/);
    if (!mPeneliti) continue;
    const namaKunci = mPeneliti[1].toLowerCase();
    if (namaKunci.length >= 4 && teksLower.includes(namaKunci)) {
      const urls = [...tautan.matchAll(/https?:\/\/[^\s·)]+/g)].map((m) => m[0]);
      if (urls.length > 0) {
        cocok.push({
          seri,
          sitasi: rujukan.split('.')[0].trim(),
          urlGratis: urls[0],
          jenisTautan: statusPdf.includes('✅') ? 'PDF/Artikel Gratis ✅' : 'Tautan Sumber',
          catatan,
        });
      }
    }
  }
  return cocok;
}

/**
 * Menyimpan & mengumpulkan riset baru yang sudah terverifikasi ke:
 * 1) 03-episode-dan-naskah/paket-bulan-1/rujukan-riset.md (tabel Markdown rapi)
 * 2) 07-otomasi-cloud/bank-riset.json (arsip terstruktur untuk pencarian & riwayat)
 */
export function simpanRisetTerverifikasi(rootProyek, {labelVideo, daftarRiset = []}) {
  if (!daftarRiset.length) return;

  const fileJson = path.join(rootProyek, '07-otomasi-cloud', 'bank-riset.json');
  let bank = {diperbaruiPada: '', total: 0, item: []};
  if (fs.existsSync(fileJson)) {
    try {
      bank = JSON.parse(fs.readFileSync(fileJson, 'utf8'));
    } catch {
      bank = {diperbaruiPada: '', total: 0, item: []};
    }
  }

  const sudahAdaUrl = new Set((bank.item || []).map((x) => x.urlGratis));
  for (const r of daftarRiset) {
    if (!sudahAdaUrl.has(r.urlGratis)) {
      bank.item.unshift({video: labelVideo, ...r});
      sudahAdaUrl.add(r.urlGratis);
    }
  }
  bank.diperbaruiPada = new Date().toISOString();
  bank.total = bank.item.length;
  fs.writeFileSync(fileJson, JSON.stringify(bank, null, 2) + '\n', 'utf8');

  const fileMd = path.join(rootProyek, '03-episode-dan-naskah', 'paket-bulan-1', 'rujukan-riset.md');
  let isiMd = fs.existsSync(fileMd) ? fs.readFileSync(fileMd, 'utf8').replace(/\r\n/g, '\n') : '# Rujukan Riset Meja Guru\n';
  const headerBagian = '## Rujukan Otomatis (Terverifikasi Gratis · ERIC / PMC / OpenAlex)';
  if (!isiMd.includes(headerBagian)) {
    isiMd =
      isiMd.trimEnd() +
      `\n\n---\n\n${headerBagian}\n\n| Video | Rujukan | Status Gratis | Tautan Langsung | Catatan |\n|---|---|---|---|---|\n`;
  }

  const barisBaru = [];
  for (const r of daftarRiset) {
    if (isiMd.includes(r.urlGratis)) continue;
    const bersih = (s) => String(s || '').replace(/\|/g, '-').replace(/\n/g, ' ').trim();
    const rujukanTeks = `${bersih(r.sitasi)}. *${bersih(r.judul)}*. ${bersih(r.jurnal)}`;
    const cat = `Dicek otomatis ${r.dicekPada} (${r.sumber || 'Open Access'})`;
    barisBaru.push(`| ${bersih(labelVideo)} | ${rujukanTeks} | ${bersih(r.jenisTautan)} | ${r.urlGratis} | ${cat} |`);
  }

  if (barisBaru.length > 0) {
    isiMd = isiMd.trimEnd() + '\n' + barisBaru.join('\n') + '\n';
    fs.writeFileSync(fileMd, isiMd, 'utf8');
  }
}
