// Cek sambungan Buffer tanpa menayangkan apa pun. Hasil dikirim ke Telegram.
import fs from 'node:fs';
import {bufferAktif, cariChannelBuffer, masalahChannel, NAMA_LAYANAN} from './upload-buffer.mjs';
import {kirimPesanTelegram, escHTML} from './lib/telegram.mjs';

const antrean = JSON.parse(fs.readFileSync(new URL('../antrean-jadwal.json', import.meta.url), 'utf8'));
const baris = [];
let aman = true;
try {
  if (!bufferAktif()) throw new Error('Secret BUFFER_API_KEY belum diisi.');
  const channel = await cariChannelBuffer(antrean.akunBuffer);
  for (const p of Object.keys(NAMA_LAYANAN)) {
    const masalah = masalahChannel(p, channel[p]);
    if (masalah) aman = false;
    baris.push(masalah ? `❌ ${masalah}` : `✅ ${NAMA_LAYANAN[p]}: siap`);
  }
} catch (err) {
  aman = false;
  baris.push(`❌ ${err.message}`);
}
const pesan = ['🔌 <b>CEK BUFFER MEJA GURU</b>', ...baris.map(escHTML), '', 'Tidak ada yang ditayangkan.'].join('\n');
console.log(pesan.replace(/<[^>]+>/g, ''));
if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) await kirimPesanTelegram(pesan);
process.exitCode = aman ? 0 : 1;
