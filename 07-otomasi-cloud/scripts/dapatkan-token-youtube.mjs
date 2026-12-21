// Helper sekali jalan di laptop untuk mendapatkan YOUTUBE_REFRESH_TOKEN secara gratis.
// Cara pakai:
//   1. Isi YOUTUBE_CLIENT_ID dan YOUTUBE_CLIENT_SECRET di 07-otomasi-cloud/.env
//   2. Jalankan: node 07-otomasi-cloud/scripts/dapatkan-token-youtube.mjs
//   3. Buka tautan yang muncul di browser -> login akun Google YouTube Meja Guru -> klik Allow
//   4. Salin YOUTUBE_REFRESH_TOKEN yang muncul ke GitHub Secrets!
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const envPath = path.join(ROOT, '07-otomasi-cloud', '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
const CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const PORT = 53682;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('⛔ Isi dulu YOUTUBE_CLIENT_ID dan YOUTUBE_CLIENT_SECRET di 07-otomasi-cloud/.env');
  process.exit(1);
}

const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
authUrl.searchParams.set('client_id', CLIENT_ID);
authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
authUrl.searchParams.set('response_type', 'code');
authUrl.searchParams.set('scope', 'https://www.googleapis.com/auth/youtube.upload');
authUrl.searchParams.set('access_type', 'offline');
authUrl.searchParams.set('prompt', 'consent');

console.log('\n🔑 Buka tautan ini di browser untuk menyetujui akses upload YouTube:\n');
console.log(authUrl.toString());
console.log('\nMenunggu persetujuan di browser...');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end('Not Found');
    return;
  }
  const code = url.searchParams.get('code');
  if (!code) {
    res.writeHead(400).end('Kode OAuth tidak ditemukan.');
    return;
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      code,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }),
  });
  const data = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !data.refresh_token) {
    res.writeHead(500).end(`Gagal mendapatkan token: ${JSON.stringify(data)}`);
    console.error('⛔ Gagal:', data);
    server.close();
    return;
  }

  res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(
    '<h2>✅ Berhasil!</h2><p>YOUTUBE_REFRESH_TOKEN sudah tampil di terminal. Tab ini boleh ditutup.</p>',
  );
  console.log('\n✅ BERHASIL! Simpan nilai ini ke GitHub Secrets (nama: YOUTUBE_REFRESH_TOKEN):\n');
  console.log(data.refresh_token);
  console.log('');
  server.close();
});

server.listen(PORT);
