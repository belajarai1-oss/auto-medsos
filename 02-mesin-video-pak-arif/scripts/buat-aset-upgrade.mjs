// Menghasilkan aset audio bebas hak cipta (bgm-santai.wav & ding.wav) secara prosedural
// dan menyalin PNG ekspresi host ke public/tokoh/ untuk Video Panjang 16:9.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const MESIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROYEK = path.resolve(MESIN, '..');
const SFX = path.join(MESIN, 'public', 'sfx');
const TOKOH_PUB = path.join(MESIN, 'public', 'tokoh');
const TOKOH_SRC = path.join(PROYEK, '01-karakter-dan-aset', 'Paket-Awal-Mejaguru', 'tokoh');

fs.mkdirSync(SFX, {recursive: true});
fs.mkdirSync(TOKOH_PUB, {recursive: true});

function tulisWavMono(file, samples, rate = 24000) {
  const pcm = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    pcm.writeInt16LE(Math.round(clamped * 32767), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, pcm]));
}

// 1. BGM santai ceria (loop 16 detik, 120 BPM, nada kalimba/marimba hangat C - G - Am - F)
const rate = 24000;
const durasiLoop = 16;
const totalSamples = rate * durasiLoop;
const bgm = new Float32Array(totalSamples);

// Frekuensi nada (Hz)
const N = {
  C3: 130.81, F3: 174.61, G3: 196.0, A3: 220.0,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99,
};

function tambahPetik(buf, startSec, freq, amp = 0.22, decay = 4.5) {
  const start = Math.floor(startSec * rate);
  const len = Math.floor(1.4 * rate);
  for (let i = 0; i < len; i++) {
    const idx = (start + i) % totalSamples;
    const t = i / rate;
    const attack = Math.min(1, t / 0.008);
    const env = attack * Math.exp(-t * decay);
    // Warm kalimba/marimba timbre (fundamental + soft 2nd & 3rd harmonics)
    const sig =
      Math.sin(2 * Math.PI * freq * t) * 0.72 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.2 * Math.exp(-t * 8) +
      Math.sin(2 * Math.PI * freq * 3 * t) * 0.08 * Math.exp(-t * 14);
    buf[idx] += sig * env * amp;
  }
}

function tambahPad(buf, startSec, durSec, freqs, amp = 0.06) {
  const start = Math.floor(startSec * rate);
  const len = Math.floor(durSec * rate);
  for (let i = 0; i < len; i++) {
    const idx = (start + i) % totalSamples;
    const t = i / rate;
    const env = Math.sin((Math.PI * i) / len); // fade in-out lembut
    let s = 0;
    for (const f of freqs) s += Math.sin(2 * Math.PI * f * t);
    buf[idx] += (s / freqs.length) * env * amp;
  }
}

// 4 bar × 4 detik = 16 detik (C -> G -> Am -> F)
const progresi = [
  {t: 0, pad: [N.C3, N.E4, N.G4], melodi: [N.C5, N.E5, N.G4, N.E5, N.D5, N.C5, N.G4, N.E4]},
  {t: 4, pad: [N.G3, N.D4, N.G4], melodi: [N.D5, N.G5, N.D5, N.G4, N.E5, N.D5, N.C5, N.G4]},
  {t: 8, pad: [N.A3, N.C4, N.E4], melodi: [N.C5, N.E5, N.A4, N.E5, N.D5, N.C5, N.A4, N.E4]},
  {t: 12, pad: [N.F3, N.C4, N.A4], melodi: [N.A4, N.C5, N.F4, N.C5, N.D5, N.E5, N.D5, N.C5]},
];

for (const bar of progresi) {
  tambahPad(bgm, bar.t, 4.0, bar.pad, 0.075);
  // Bass lembut tiap 2 ketuk
  tambahPetik(bgm, bar.t, bar.pad[0], 0.16, 2.2);
  tambahPetik(bgm, bar.t + 2.0, bar.pad[0], 0.14, 2.4);
  // Arpeggio kalimba tiap 0.5 detik
  bar.melodi.forEach((f, i) => {
    tambahPetik(bgm, bar.t + i * 0.5, f, i % 2 === 0 ? 0.16 : 0.11, 5.2);
  });
}

// Normalisasi lembut ke -3 dB
let puncak = 0;
for (let i = 0; i < bgm.length; i++) puncak = Math.max(puncak, Math.abs(bgm[i]));
if (puncak > 0) {
  const skala = 0.7 / puncak;
  for (let i = 0; i < bgm.length; i++) bgm[i] *= skala;
}
tulisWavMono(path.join(SFX, 'bgm-santai.wav'), bgm, rate);
console.log('✅ Dibuat: public/sfx/bgm-santai.wav');

// 2. SFX Ding hangat (0.8 detik, dua nada harmonis C6 + G6)
const dingLen = Math.floor(rate * 0.8);
const ding = new Float32Array(dingLen);
for (let i = 0; i < dingLen; i++) {
  const t = i / rate;
  const attack = Math.min(1, t / 0.005);
  const env = attack * Math.exp(-t * 5.5);
  const sig =
    Math.sin(2 * Math.PI * 1046.5 * t) * 0.65 +
    Math.sin(2 * Math.PI * 1567.98 * t) * 0.25 * Math.exp(-t * 2) +
    Math.sin(2 * Math.PI * 2093.0 * t) * 0.1 * Math.exp(-t * 9);
  ding[i] = sig * env * 0.65;
}
tulisWavMono(path.join(SFX, 'ding.wav'), ding, rate);
console.log('✅ Dibuat: public/sfx/ding.wav');

// 3. Salin PNG ekspresi host ke public/tokoh/ (tanpa nama pribadi)
const petaTokoh = {
  'arif_netral.png': 'guru_netral.png',
  'arif_ide.png': 'guru_ide.png',
  'arif_bingung.png': 'guru_bingung.png',
  'arif_capek.png': 'guru_gugup.png',
  'arif_senang.png': 'guru_senang.png',
};
for (const [asal, tujuan] of Object.entries(petaTokoh)) {
  const src = path.join(TOKOH_SRC, asal);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(TOKOH_PUB, tujuan));
    console.log(`✅ Disalin: public/tokoh/${tujuan}`);
  }
}
