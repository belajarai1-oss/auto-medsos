// Helper sekali jalan di laptop untuk mendapatkan token permanen Meta (Facebook Page + Instagram Reels).
// Menghasilkan sekaligus:
//   - META_PAGE_ACCESS_TOKEN  (Long-Lived Page Access Token -> TIDAK kedaluwarsa)
//   - FACEBOOK_PAGE_ID
//   - INSTAGRAM_ACCOUNT_ID    (otomatis terdeteksi jika akun IG Profesional sudah tertaut ke FB Page)
//
// Cara pakai:
//   node 07-otomasi-cloud/scripts/dapatkan-token-meta.mjs
//
// Opsi tambahan:
//   --with-business   Tambahkan izin business_management (jika FB Page berada di Meta Business Portfolio)
//   --localhost       Gunakan redirect http://localhost:53683/callback (jika daftar localhost di Meta Portal)
//   --explorer        Jalur cepat: tempel Short-Lived User Token dari Meta Graph API Explorer
//   --no-browser      Hanya cetak tautan OAuth tanpa membuka browser otomatis
import crypto from 'node:crypto';
import {
  WORKER_OAUTH_CALLBACK,
  bukaBrowser,
  cetakRingkasanSecrets,
  muatEnvLokal,
  pastikanKredensial,
  simpanKeEnvLokal,
  tanya,
  tungguCallbackOAuth,
} from './lib/oauth-helper.mjs';

const GRAPH_VER = 'v24.0';
const PORT = 53683;

muatEnvLokal();

const args = process.argv.slice(2);
const pakaiLocalhost = args.includes('--localhost');
const pakaiExplorer = args.includes('--explorer');
const pakaiBusiness = args.includes('--with-business');
const tanpaBrowser = args.includes('--no-browser');

const REDIRECT_URI = pakaiLocalhost
  ? `http://localhost:${PORT}/callback`
  : process.env.META_REDIRECT_URI || WORKER_OAUTH_CALLBACK;

async function fetchJson(url, opsi) {
  const res = await fetch(url, opsi);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const errMsg = data?.error?.message || data?.error_description || `HTTP ${res.status}`;
    const errCode = data?.error?.code ? ` (code ${data.error.code})` : '';
    throw new Error(`${errMsg}${errCode}`);
  }
  return data;
}

async function main() {
  console.log('\n╔══════════════════════════════════════════════════════════════════════╗');
  console.log('║   HELPER TOKEN META (FACEBOOK PAGE + INSTAGRAM REELS) — MEJA GURU   ║');
  console.log('╚══════════════════════════════════════════════════════════════════════╝');

  await pastikanKredensial([
    {
      env: 'META_APP_ID',
      petunjuk: 'Meta for Developers -> App Settings -> Basic -> App ID',
    },
    {
      env: 'META_APP_SECRET',
      petunjuk: 'Meta for Developers -> App Settings -> Basic -> App Secret (klik Show)',
    },
  ]);

  const APP_ID = process.env.META_APP_ID.trim();
  const APP_SECRET = process.env.META_APP_SECRET.trim();
  const CONFIG_ID = (process.env.META_CONFIG_ID || '').trim();

  let shortUserToken = (process.env.META_SHORT_USER_TOKEN || '').trim();

  if (pakaiExplorer) {
    console.log('\n⚡ Mode Graph API Explorer aktif.');
    console.log('   Buka: https://developers.facebook.com/tools/explorer/');
    console.log('   Pilih App kamu -> klik Generate Access Token dengan izin:');
    console.log('   pages_show_list, pages_read_engagement, pages_manage_posts, instagram_basic, instagram_content_publish');
    if (!shortUserToken) {
      shortUserToken = await tanya('\n   Tempel User Access Token dari Graph API Explorer: ');
    }
    if (!shortUserToken) {
      console.error('⛔ Token kosong.');
      process.exit(1);
    }
  } else {
    const state = `meta_${crypto.randomBytes(12).toString('hex')}`;
    const defaultScopes = [
      'pages_show_list',
      'pages_read_engagement',
      'pages_manage_posts',
      'instagram_basic',
      'instagram_content_publish',
    ];
    if (pakaiBusiness) defaultScopes.push('business_management');
    const scopes = (process.env.META_SCOPES || defaultScopes.join(',')).trim();

    const authUrl = new URL(`https://www.facebook.com/${GRAPH_VER}/dialog/oauth`);
    authUrl.searchParams.set('client_id', APP_ID);
    authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('auth_type', 'rerequest');
    if (CONFIG_ID) {
      authUrl.searchParams.set('config_id', CONFIG_ID);
      authUrl.searchParams.set('override_default_response_type', 'true');
    } else {
      authUrl.searchParams.set('scope', scopes);
    }

    console.log(`\n📌 Redirect URI yang dipakai:\n   ${REDIRECT_URI}`);
    console.log('   (Pastikan URL ini sudah masuk di "Valid OAuth Redirect URIs" pada Meta App kamu.)');
    console.log('\n🔑 Tautan Login Meta (Facebook Page + Instagram):\n');
    console.log(authUrl.toString());
    console.log('');

    if (!tanpaBrowser) {
      const dibuka = bukaBrowser(authUrl.toString());
      if (dibuka) {
        console.log('🌐 Membuka browser otomatis... Silakan klik Login -> pilih Page & IG Meja Guru -> klik Allow/Save.');
      }
    }

    const cb = await tungguCallbackOAuth({
      port: PORT,
      expectedState: state,
      namaPlatform: 'Meta (Facebook & Instagram)',
    });

    console.log(`\n🔄 Kode OAuth diterima (${cb.via}). Menukar menjadi User Access Token...`);
    const tokenUrl = new URL(`https://graph.facebook.com/${GRAPH_VER}/oauth/access_token`);
    tokenUrl.searchParams.set('client_id', APP_ID);
    tokenUrl.searchParams.set('client_secret', APP_SECRET);
    tokenUrl.searchParams.set('redirect_uri', REDIRECT_URI);
    tokenUrl.searchParams.set('code', cb.code);

    const shortData = await fetchJson(tokenUrl.toString());
    shortUserToken = shortData.access_token;
    if (!shortUserToken) throw new Error('Meta tidak mengembalikan access_token.');
  }

  // Langkah 2: Tukar ke Long-Lived User Token (~60 hari)
  console.log('🔄 Meningkatkan menjadi Long-Lived User Token (~60 hari)...');
  const exchangeUrl = new URL(`https://graph.facebook.com/${GRAPH_VER}/oauth/access_token`);
  exchangeUrl.searchParams.set('grant_type', 'fb_exchange_token');
  exchangeUrl.searchParams.set('client_id', APP_ID);
  exchangeUrl.searchParams.set('client_secret', APP_SECRET);
  exchangeUrl.searchParams.set('fb_exchange_token', shortUserToken);

  const longData = await fetchJson(exchangeUrl.toString());
  const longUserToken = longData.access_token;
  if (!longUserToken) throw new Error('Gagal mendapatkan Long-Lived User Token.');

  // Langkah 3: Ambil daftar Facebook Page (+ Never-Expiring Page Access Token) & IG Business Account
  console.log('🔎 Mengambil daftar Facebook Page & akun Instagram Profesional yang terhubung...');
  const pagesUrl = new URL(`https://graph.facebook.com/${GRAPH_VER}/me/accounts`);
  pagesUrl.searchParams.set(
    'fields',
    'id,name,access_token,tasks,instagram_business_account{id,username,name},connected_instagram_account{id,username,name}',
  );
  pagesUrl.searchParams.set('limit', '50');
  pagesUrl.searchParams.set('access_token', longUserToken);

  const pagesData = await fetchJson(pagesUrl.toString());
  const pages = Array.isArray(pagesData.data) ? pagesData.data : [];

  if (pages.length === 0) {
    console.error('\n⛔ Daftar Facebook Page kosong (data: []).');
    console.error('   Penyebab paling umum:');
    console.error('   1. Saat popup izin Facebook, Page Meja Guru belum dicentang (klik "Edit access" lalu centang Page-nya).');
    console.error('   2. Akun Facebook yang dipakai login bukan Admin/Full Control pada Page Meja Guru.');
    console.error('   3. Page berada di Meta Business Portfolio -> coba jalankan ulang dengan flag:');
    console.error('      node 07-otomasi-cloud/scripts/dapatkan-token-meta.mjs --with-business');
    process.exit(1);
  }

  let pageTerpilih = pages[0];
  if (pages.length > 1) {
    console.log('\n📄 Ditemukan lebih dari 1 Facebook Page:');
    pages.forEach((p, i) => {
      const ig = p.instagram_business_account || p.connected_instagram_account;
      const igInfo = ig ? `IG: @${ig.username || ig.id}` : 'IG belum tertaut';
      console.log(`   [${i + 1}] ${p.name} (ID: ${p.id}) — ${igInfo}`);
    });
    const pilihan = await tanya(`\nPilih nomor Page Meja Guru [1-${pages.length}] (default 1): `);
    const idx = Math.max(0, Math.min(pages.length - 1, (Number(pilihan) || 1) - 1));
    pageTerpilih = pages[idx];
  }

  const pageId = pageTerpilih.id;
  const pageToken = pageTerpilih.access_token;
  let igObj = pageTerpilih.instagram_business_account || pageTerpilih.connected_instagram_account || null;

  // Cek ulang langsung dari endpoint Page memakai Page Access Token (kadang baru muncul lewat Page Token)
  if (!igObj && pageToken) {
    try {
      const cekIgUrl = new URL(`https://graph.facebook.com/${GRAPH_VER}/${pageId}`);
      cekIgUrl.searchParams.set(
        'fields',
        'instagram_business_account{id,username,name},connected_instagram_account{id,username,name}',
      );
      cekIgUrl.searchParams.set('access_token', pageToken);
      const cekIg = await fetchJson(cekIgUrl.toString());
      igObj = cekIg.instagram_business_account || cekIg.connected_instagram_account || null;
    } catch {
      // Abaikan, tetap lanjutkan dengan data Page yang sudah berhasil
    }
  }

  // Langkah 4: Verifikasi token melalui /debug_token
  let infoMasaBerlaku = 'Tidak diketahui';
  let scopesAktif = [];
  try {
    const debugUrl = new URL(`https://graph.facebook.com/${GRAPH_VER}/debug_token`);
    debugUrl.searchParams.set('input_token', pageToken);
    debugUrl.searchParams.set('access_token', `${APP_ID}|${APP_SECRET}`);
    const dbg = await fetchJson(debugUrl.toString());
    const d = dbg.data || {};
    infoMasaBerlaku =
      d.expires_at === 0
        ? 'PERMANEN (never expires selama password & peran admin tidak berubah)'
        : new Date(d.expires_at * 1000).toISOString();
    scopesAktif = Array.isArray(d.scopes) ? d.scopes : [];
  } catch {
    // Tetap lanjut jika debug_token gagal
  }

  console.log('\n📋 Hasil Verifikasi Meta:');
  console.log(`   • Facebook Page  : ${pageTerpilih.name} (ID: ${pageId})`);
  console.log(
    `   • Instagram      : ${igObj ? `@${igObj.username || '-'} (ID: ${igObj.id})` : 'BELUM TERDETEKSI (cek tautan IG Profesional <-> FB Page)'}`,
  );
  console.log(`   • Masa Berlaku   : ${infoMasaBerlaku}`);
  if (scopesAktif.length > 0) {
    console.log(`   • Izin Aktif     : ${scopesAktif.join(', ')}`);
    const wajib = ['pages_manage_posts', 'pages_read_engagement', 'instagram_content_publish'];
    const kurang = wajib.filter((s) => !scopesAktif.includes(s));
    if (kurang.length > 0) {
      console.log(`   ⚠️ Izin belum aktif: ${kurang.join(', ')} (cek Use Cases / Permissions di Meta App Dashboard).`);
    }
  }

  if (!igObj) {
    console.log('\n⚠️  Catatan Instagram:');
    console.log('   Facebook Page sudah SIAP 100%, tapi akun Instagram belum terbaca pada Page ini.');
    console.log('   Pastikan di aplikasi Instagram HP: akun sudah diubah ke Akun Profesional (Creator/Business)');
    console.log('   dan ditautkan ke Facebook Page di atas (Meta Business Suite / Accounts Center), lalu jalankan skrip ini lagi.');
  }

  const simpan = await tanya('\n💾 Simpan hasil ini ke 07-otomasi-cloud/.env untuk tes lokal juga? (Y/n): ');
  if (!simpan || simpan.toLowerCase().startsWith('y')) {
    simpanKeEnvLokal({
      META_PAGE_ACCESS_TOKEN: pageToken,
      FACEBOOK_PAGE_ID: pageId,
      ...(igObj?.id ? {INSTAGRAM_ACCOUNT_ID: igObj.id} : {}),
    });
    console.log('✅ Tersimpan ke 07-otomasi-cloud/.env');
  }

  cetakRingkasanSecrets('TOKEN META (FACEBOOK PAGE + INSTAGRAM REELS) BERHASIL!', [
    {
      nama: 'META_PAGE_ACCESS_TOKEN',
      nilai: pageToken,
      catatan: infoMasaBerlaku,
    },
    {
      nama: 'FACEBOOK_PAGE_ID',
      nilai: pageId,
      catatan: `Page: ${pageTerpilih.name}`,
    },
    {
      nama: 'INSTAGRAM_ACCOUNT_ID',
      nilai: igObj?.id || '',
      catatan: igObj
        ? `Akun IG: @${igObj.username || igObj.id} (memakai META_PAGE_ACCESS_TOKEN yang sama)`
        : 'Tautkan dulu IG Profesional ke FB Page lalu jalankan ulang skrip ini',
    },
  ]);
}

main().catch((err) => {
  console.error(`\n⛔ Gagal mengambil token Meta: ${err.message}`);
  process.exit(1);
});
