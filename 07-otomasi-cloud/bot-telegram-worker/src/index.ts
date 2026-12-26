// Cloudflare Worker (100% Gratis, Online 24/7 walaupun laptop mati)
// Jembatan persetujuan dari Telegram HP -> GitHub Actions Meja Guru.

export interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
  TELEGRAM_WEBHOOK_SECRET?: string;
  GITHUB_TOKEN: string;
  GITHUB_REPO: string; // format: "username/nama-repo"
  GITHUB_BRANCH?: string; // default: "main"
}

interface TelegramUpdate {
  message?: {
    chat: {id: number};
    text?: string;
  };
  callback_query?: {
    id: string;
    data?: string;
    message?: {
      chat: {id: number};
      message_id: number;
    };
  };
}

async function panggilTelegram(token: string, method: string, body: Record<string, unknown>) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  return res.json().catch(() => ({}));
}

async function picuWorkflowGitHub(
  env: Env,
  workflowFile: string,
  inputs: Record<string, string>,
): Promise<{ok: boolean; pesan: string}> {
  const ref = env.GITHUB_BRANCH || 'main';
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/${workflowFile}/dispatches`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'MejaGuru-Bot-Worker/1.0',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ref, inputs}),
  });
  if (res.status === 204 || res.ok) {
    return {ok: true, pesan: 'Workflow dipicu di GitHub Actions.'};
  }
  const err = await res.text().catch(() => '');
  return {ok: false, pesan: `GitHub API error (${res.status}): ${err.slice(0, 200)}`};
}

async function ambilStatusAntrean(env: Env): Promise<string> {
  const ref = env.GITHUB_BRANCH || 'main';
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/contents/07-otomasi-cloud/antrean-jadwal.json?ref=${encodeURIComponent(ref)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github.raw+json',
      'User-Agent': 'MejaGuru-Bot-Worker/1.0',
    },
  });
  if (!res.ok) return `⚠️ Tidak bisa membaca status antrean (${res.status}).`;
  const data = (await res.json()) as {
    jamTayangWIB?: string;
    jadwal?: {
      short?: {nomorBerikutnya?: number; hari?: string[]};
      panjang?: {hari?: string[]; antreanEpisode?: string[]; episodeBerikutnyaIndex?: number};
    };
    pekerjaanAktif?: {
      short?: {target?: string; judul?: string; status?: string; jadwalLabel?: string} | null;
      panjang?: {target?: string; judul?: string; status?: string; jadwalLabel?: string} | null;
    };
  };

  const s = data.pekerjaanAktif?.short;
  const p = data.pekerjaanAktif?.panjang;
  return [
    `📊 <b>STATUS OTOMASI MEJA GURU</b>`,
    `🕔 Jam tayang: <b>${data.jamTayangWIB || '17:00'} WIB</b>`,
    `📱 Short berikutnya: Video #${data.jadwal?.short?.nomorBerikutnya ?? '-'} (setiap hari)`,
    `📺 Panjang berikutnya: ${(data.jadwal?.panjang?.antreanEpisode || [])[data.jadwal?.panjang?.episodeBerikutnyaIndex || 0] || 'Generate AI baru'} (${(data.jadwal?.panjang?.hari || []).join(', ')})`,
    '',
    `<b>Sedang diproses:</b>`,
    `• Short: ${s ? `#${s.target} — ${s.status} (${s.jadwalLabel || '-'})` : 'Tidak ada'}`,
    `• Panjang: ${p ? `${p.target} — ${p.status} (${p.jadwalLabel || '-'})` : 'Tidak ada'}`,
  ].join('\n');
}

const MENU_UTAMA = [
  [
    {text: '🎬 Buat Storyboard Short', callback_data: 'baru:short:auto'},
    {text: '📺 Buat Video Panjang', callback_data: 'baru:panjang:auto'},
  ],
  [{text: '📊 Cek Status Antrean', callback_data: 'status:all:now'}],
];

function escHtml(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function halamanInfoLegal(judul: string, isiHtml: string): Response {
  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(judul)} — Meja Guru</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #1f2937; }
    h1 { color: #111827; margin-bottom: 8px; }
    .meta { color: #6b7280; font-size: 14px; margin-bottom: 24px; }
  </style>
</head>
<body>
  <h1>${escHtml(judul)}</h1>
  <div class="meta">Aplikasi Otomasi Publikasi Konten Internal · Meja Guru</div>
  ${isiHtml}
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {'Content-Type': 'text/html; charset=utf-8'},
  });
}

function tanganiOAuthCallback(url: URL): Response {
  const code = url.searchParams.get('code') || '';
  const state = url.searchParams.get('state') || '';
  const error = url.searchParams.get('error') || '';
  const errorDesc = url.searchParams.get('error_description') || url.searchParams.get('error_reason') || '';

  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
  };

  if (!code && !error) {
    return new Response(
      `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>OAuth Callback — Meja Guru</title></head><body style="font-family:system-ui,sans-serif;max-width:600px;margin:48px auto;padding:0 20px"><h2>Meja Guru OAuth Callback</h2><p>Endpoint callback HTTPS aktif dan siap digunakan oleh skrip token lokal Meta &amp; TikTok.</p></body></html>`,
      {status: 200, headers},
    );
  }

  let portLokal: number | null = null;
  let namaPlatform = 'Platform';
  if (state.startsWith('meta_')) {
    portLokal = 53683;
    namaPlatform = 'Meta (Facebook Page & Instagram Reels)';
  } else if (state.startsWith('tiktok_')) {
    portLokal = 53684;
    namaPlatform = 'TikTok';
  }

  const localUrl = portLokal ? `http://localhost:${portLokal}/callback?${url.searchParams.toString()}` : '';
  const fullCallbackUrl = url.toString();
  const safeLocalJson = JSON.stringify(localUrl).replace(/</g, '\\u003c');

  if (error) {
    const htmlError = `<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OAuth Dibatalkan — Meja Guru</title></head>
<body style="font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 20px;line-height:1.6;color:#1f2937">
  <h2>❌ Persetujuan ${escHtml(namaPlatform)} Gagal / Dibatalkan</h2>
  <p><b>Error:</b> <code>${escHtml(error)}</code></p>
  ${errorDesc ? `<p><b>Detail:</b> ${escHtml(errorDesc)}</p>` : ''}
  <p>Silakan kembali ke terminal di laptop dan ulangi skripnya.</p>
</body>
</html>`;
    return new Response(htmlError, {status: 200, headers});
  }

  const htmlOk = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Izin OAuth Diterima — Meja Guru</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 680px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #1f2937; }
    .card { border: 1px solid #d1d5db; border-radius: 12px; padding: 24px; background: #f9fafb; }
    .btn { display: inline-block; padding: 10px 16px; border-radius: 8px; background: #2563eb; color: #fff; text-decoration: none; border: none; cursor: pointer; font-size: 14px; font-weight: 600; }
    .btn-sec { background: #374151; margin-left: 8px; }
    textarea { width: 100%; height: 92px; margin-top: 12px; font-family: ui-monospace, monospace; font-size: 12px; padding: 10px; border-radius: 8px; border: 1px solid #d1d5db; box-sizing: border-box; }
    .hint { color: #4b5563; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>✅ Izin ${escHtml(namaPlatform)} Diterima!</h2>
    ${
      localUrl
        ? `<p>Sedang meneruskan otomatis ke skrip lokal di laptop (<code>localhost:${portLokal}</code>)...</p>
           <p><a class="btn" href="${escHtml(localUrl)}">Kirim ke Skrip Laptop</a> <button class="btn btn-sec" type="button" onclick="salin()">Salin URL Callback</button></p>`
        : `<p>Salin URL di bawah lalu tempel ke terminal laptop untuk menyelesaikan pengambilan token.</p>
           <p><button class="btn" type="button" onclick="salin()">Salin URL Callback</button></p>`
    }
    <p class="hint">Jika halaman tidak berpindah otomatis (atau kamu klik Allow dari HP), salin seluruh isi kotak di bawah lalu tempel langsung ke terminal laptop:</p>
    <textarea id="cb" readonly>${escHtml(fullCallbackUrl)}</textarea>
    <p id="status" class="hint"></p>
  </div>
  <script>
    function salin() {
      var el = document.getElementById('cb');
      el.select();
      navigator.clipboard?.writeText(el.value).then(function() {
        document.getElementById('status').textContent = '✅ URL callback tersalin! Tempel ke terminal lalu tekan Enter.';
      }).catch(function() {
        document.execCommand('copy');
        document.getElementById('status').textContent = '✅ URL callback tersalin!';
      });
    }
    var target = ${safeLocalJson};
    if (target) {
      setTimeout(function() { window.location.replace(target); }, 350);
    }
  </script>
</body>
</html>`;
  return new Response(htmlOk, {status: 200, headers});
}

export default {
  // Pemicu cadangan 17.05 WIB: cron GitHub kadang terlambat atau tidak jalan sama sekali.
  // Aman bila keduanya jalan, karena video yang sudah selesai tidak diproses lagi.
  async scheduled(_event: unknown, env: Env): Promise<void> {
    const r = await picuWorkflowGitHub(env, '04-tayang-17wib.yml', {});
    if (!r.ok) {
      await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
        chat_id: env.TELEGRAM_CHAT_ID,
        text: `⚠️ Pemicu cadangan 17.05 gagal: ${r.pesan}`,
      });
    }
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Healthcheck
    if (request.method === 'GET' && url.pathname === '/') {
      return new Response('Meja Guru Bot Persetujuan aktif 24/7.');
    }

    // Jembatan OAuth Callback HTTPS untuk Meta (FB/IG) & TikTok (meneruskan code ke skrip lokal)
    if (request.method === 'GET' && (url.pathname === '/oauth/callback' || url.pathname === '/oauth/callback/')) {
      return tanganiOAuthCallback(url);
    }

    // Halaman Privacy Policy & Terms of Service (dibutuhkan oleh portal Meta & TikTok Developer)
    if (request.method === 'GET' && (url.pathname === '/privacy' || url.pathname === '/privacy/')) {
      return halamanInfoLegal(
        'Kebijakan Privasi (Privacy Policy)',
        `<p>Aplikasi otomasi <b>Meja Guru</b> adalah alat internal milik pengelola kanal edukasi Meja Guru yang digunakan semata-mata untuk menjadwalkan dan mempublikasikan konten video resmi ke akun YouTube, Facebook Page, Instagram, dan TikTok milik sendiri.</p>
         <p>Aplikasi ini tidak mengumpulkan, menyimpan, menjual, atau membagikan data pribadi pengguna publik pihak ketiga. Token akses OAuth hanya digunakan untuk publikasi konten oleh pemilik akun dan dapat dicabut kapan saja melalui pengaturan akun Meta/TikTok.</p>
         <p>Kontak pengelola: <b>belajarai124@gmail.com</b>.</p>`,
      );
    }

    if (request.method === 'GET' && (url.pathname === '/terms' || url.pathname === '/terms/')) {
      return halamanInfoLegal(
        'Ketentuan Layanan (Terms of Service)',
        `<p>Aplikasi otomasi <b>Meja Guru</b> digunakan secara eksklusif oleh pemilik kanal Meja Guru untuk membantu proses penjadwalan dan publikasi konten edukasi orisinal ke kanal resmi Meja Guru.</p>
         <p>Penggunaan API mematuhi kebijakan resmi masing-masing platform (YouTube, Meta/Facebook/Instagram, dan TikTok). Tidak ada layanan komersial pihak ketiga yang disediakan melalui aplikasi ini.</p>
         <p>Kontak pengelola: <b>belajarai124@gmail.com</b>.</p>`,
      );
    }

    // Sekali klik di browser untuk mendaftarkan webhook Telegram ke Worker ini
    if (request.method === 'GET' && url.pathname === '/setup-webhook') {
      const key = url.searchParams.get('key') || '';
      if (env.TELEGRAM_WEBHOOK_SECRET && key !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response('Kunci salah.', {status: 403});
      }
      const webhookUrl = `${url.origin}/telegram`;
      const payload: Record<string, unknown> = {url: webhookUrl};
      if (env.TELEGRAM_WEBHOOK_SECRET) payload.secret_token = env.TELEGRAM_WEBHOOK_SECRET;
      const hasil = await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'setWebhook', payload);
      return Response.json({webhookUrl, hasil});
    }

    // Endpoint Webhook Telegram
    if (request.method === 'POST' && url.pathname === '/telegram') {
      if (env.TELEGRAM_WEBHOOK_SECRET) {
        const headerToken = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
        if (headerToken !== env.TELEGRAM_WEBHOOK_SECRET) {
          return new Response('Forbidden', {status: 403});
        }
      }

      const update = (await request.json().catch(() => ({}))) as TelegramUpdate;
      const allowedChatId = String(env.TELEGRAM_CHAT_ID);

      // 1. Tangani klik tombol inline dari HP
      if (update.callback_query) {
        const cq = update.callback_query;
        const chatId = String(cq.message?.chat?.id ?? '');
        if (chatId !== allowedChatId) {
          return new Response('OK');
        }

        const data = cq.data || '';
        const [aksi, jenis = '', target = '', extra = ''] = data.split(':');

        await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'answerCallbackQuery', {
          callback_query_id: cq.id,
          text: 'Perintah diterima, memproses di cloud...',
        });

        let balasan = '';
        if (aksi === 'render') {
          const r = await picuWorkflowGitHub(env, '02-render-setelah-setuju.yml', {jenis, target});
          balasan = r.ok
            ? `✅ <b>Disetujui!</b> Cloud mulai merender <code>${jenis}</code> (<code>${target}</code>). Nanti aku kirim pratinjau videonya ke sini ya.`
            : `❌ Gagal memicu render: ${r.pesan}`;
        } else if (aksi === 'ulang') {
          const r = await picuWorkflowGitHub(env, '01-storyboard-harian.yml', {
            jenis,
            target,
            ulang: 'true',
            revisi: '',
          });
          balasan = r.ok
            ? `🔄 Membuat ulang storyboard <code>${jenis}</code> dengan Gemini AI di cloud...`
            : `❌ Gagal memicu buat ulang: ${r.pesan}`;
        } else if (aksi === 'upload') {
          const mode = extra || 'jadwal';
          const r = await picuWorkflowGitHub(env, '03-upload-semua.yml', {jenis, target, mode});
          balasan = r.ok
            ? `🚀 <b>Disetujui!</b> Cloud mulai mengunggah <code>${jenis}</code> (mode: <b>${mode}</b>, target 17:00 WIB)...`
            : `❌ Gagal memicu upload: ${r.pesan}`;
        } else if (aksi === 'baru') {
          const r = await picuWorkflowGitHub(env, '01-storyboard-harian.yml', {
            jenis,
            target: '',
            ulang: 'false',
            revisi: '',
          });
          balasan = r.ok
            ? `📝 Sedang menyiapkan storyboard <code>${jenis}</code> di cloud...`
            : `❌ Gagal: ${r.pesan}`;
        } else if (aksi === 'status') {
          balasan = await ambilStatusAntrean(env);
        } else if (aksi === 'batal') {
          balasan = `🗑️ Dibatalkan untuk <code>${jenis}</code> (<code>${target}</code>). Tidak ada yang dirender/diupload.`;
        }

        if (balasan) {
          await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
            chat_id: allowedChatId,
            text: balasan,
            parse_mode: 'HTML',
          });
        }
        return new Response('OK');
      }

      // 2. Tangani pesan teks / perintah slash dari HP
      if (update.message?.text) {
        const chatId = String(update.message.chat.id);
        if (chatId !== allowedChatId) {
          return new Response('OK');
        }
        const teks = update.message.text.trim();

        if (teks === '/start' || teks === '/menu' || teks === '/mulai') {
          await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
            chat_id: allowedChatId,
            text: `👋 <b>Halo! Asisten Cloud Meja Guru aktif 24/7.</b>\n\nJadwal otomatis:\n• Short: setiap hari (17:00 WIB)\n• Video Panjang: Selasa & Jumat (17:00 WIB)\n\nPerintah cepat:\n• /status — cek antrean\n• /buat_short — buat storyboard Short sekarang\n• /buat_panjang — buat storyboard Video Panjang\n• /revisi_short [catatan] — revisi storyboard Short pakai AI\n• /revisi_panjang [catatan] — revisi storyboard Video Panjang`,
            parse_mode: 'HTML',
            reply_markup: {inline_keyboard: MENU_UTAMA},
          });
        } else if (teks === '/status') {
          const status = await ambilStatusAntrean(env);
          await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
            chat_id: allowedChatId,
            text: status,
            parse_mode: 'HTML',
          });
        } else if (teks === '/buat_short') {
          const r = await picuWorkflowGitHub(env, '01-storyboard-harian.yml', {
            jenis: 'short',
            target: '',
            ulang: 'false',
            revisi: '',
          });
          await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
            chat_id: allowedChatId,
            text: r.ok ? '📝 Menyiapkan storyboard Short di cloud...' : `❌ ${r.pesan}`,
          });
        } else if (teks === '/buat_panjang') {
          const r = await picuWorkflowGitHub(env, '01-storyboard-harian.yml', {
            jenis: 'panjang',
            target: '',
            ulang: 'false',
            revisi: '',
          });
          await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
            chat_id: allowedChatId,
            text: r.ok ? '📺 Menyiapkan storyboard Video Panjang di cloud...' : `❌ ${r.pesan}`,
          });
        } else if (teks.startsWith('/revisi_short ') || teks.startsWith('/revisi_panjang ')) {
          const isPanjang = teks.startsWith('/revisi_panjang ');
          const catatan = teks.replace(/^\/revisi_(short|panjang)\s+/, '').trim();
          const r = await picuWorkflowGitHub(env, '01-storyboard-harian.yml', {
            jenis: isPanjang ? 'panjang' : 'short',
            target: '',
            ulang: 'true',
            revisi: catatan,
          });
          await panggilTelegram(env.TELEGRAM_BOT_TOKEN, 'sendMessage', {
            chat_id: allowedChatId,
            text: r.ok
              ? `✏️ Mengirim catatan revisi ke AI Gemini di cloud: "${catatan}"`
              : `❌ ${r.pesan}`,
          });
        }
      }

      return new Response('OK');
    }

    return new Response('Not Found', {status: 404});
  },
};
