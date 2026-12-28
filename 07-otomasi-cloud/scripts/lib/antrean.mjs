// Video yang sudah disetujui tetapi belum tayang disimpan di `menungguTayang` saat video berikutnya mulai disiapkan,
// supaya storyboard baru tidak menghapusnya sebelum pukul 17.00.

const samaVideo = (a, b) => a?.jenis === b?.jenis && String(a?.target) === String(b?.target);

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
