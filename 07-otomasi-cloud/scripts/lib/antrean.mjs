// Video yang sudah disetujui tetapi belum tayang disimpan di `menungguTayang` saat video berikutnya mulai disiapkan,
// supaya storyboard baru tidak menghapusnya sebelum pukul 17.00.

import {hitungJadwalTayangWIB, sekarangWIB} from './waktu.mjs';

const samaVideo = (a, b) => a?.jenis === b?.jenis && String(a?.target) === String(b?.target);

/**
 * Jadwal tayang di tanggal kosong terdekat: satu video per hari untuk tiap jenis (short/panjang).
 * Video yang sudah terjadwal tetap di tanggalnya. Yang belum, tidak dimajukan dari tanggal yang sudah diumumkan.
 */
export function pilihJadwalTayang(antrean, video) {
  const jam = antrean.jamTayangWIB || '17:00';
  const {jenis} = video;
  const terjadwal = [...(antrean.menungguTayang || []), antrean.pekerjaanAktif?.[jenis]].filter(
    (k) => k?.jenis === jenis && k.status === 'TERJADWAL_17WIB',
  );
  const riwayat = (antrean.riwayat || []).filter((r) => r.jenis === jenis && r.tanggalTayangWIB);
  const punyaSendiri =
    terjadwal.find((k) => samaVideo(k, video))?.tanggalTargetWIB ||
    riwayat.find((r) => samaVideo(r, video))?.tanggalTayangWIB;

  const terdekat = hitungJadwalTayangWIB(jam);
  if (punyaSendiri >= terdekat.tanggalWIB) return hitungJadwalTayangWIB(jam, punyaSendiri);

  const terisi = new Set([
    ...terjadwal.filter((k) => !samaVideo(k, video)).map((k) => k.tanggalTargetWIB),
    ...riwayat.filter((r) => !samaVideo(r, video)).map((r) => r.tanggalTayangWIB),
  ]);
  let jadwal = video.tanggalTargetWIB > terdekat.tanggalWIB ? hitungJadwalTayangWIB(jam, video.tanggalTargetWIB) : terdekat;
  while (terisi.has(jadwal.tanggalWIB)) {
    const besok = sekarangWIB(new Date(jadwal.date.getTime() + 24 * 60 * 60 * 1000)).tanggalISO;
    jadwal = hitungJadwalTayangWIB(jam, besok);
  }
  return jadwal;
}

export const cariMenungguTayang = (antrean, jenis, target) =>
  (antrean.menungguTayang || []).find((k) => samaVideo(k, {jenis, target})) || null;

/** Simpan pekerjaan lama bila masih terjadwal dan akan digantikan video lain. */
export function simpanYangMenunggu(antrean, lama, baru) {
  if (lama?.status !== 'TERJADWAL_17WIB' || samaVideo(lama, baru)) return;
  titipkan(antrean, lama);
}

export function titipkan(antrean, kerja) {
  antrean.menungguTayang = [...(antrean.menungguTayang || []).filter((k) => !samaVideo(k, kerja)), kerja];
}

export function hapusDariMenunggu(antrean, kerja) {
  if (antrean.menungguTayang) antrean.menungguTayang = antrean.menungguTayang.filter((k) => !samaVideo(k, kerja));
}
