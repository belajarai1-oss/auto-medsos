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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Healthcheck
    if (request.method === 'GET' && url.pathname === '/') {
      return new Response('Meja Guru Bot Persetujuan aktif 24/7.');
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
