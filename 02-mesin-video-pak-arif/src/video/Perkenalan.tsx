// Video perkenalan "Tiba-tiba Jadi Wali Kelas" (±61 detik).
// Waktu setiap adegan diikat ke VO Brio (src/data/vo-perkenalan.json).
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from '../karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from '../karakter/PakArif';
import {Kelas3B, TITIK_GURU} from '../latar/Kelas3B';
import {SUDUT} from '../latar/sudut';
import {KameraGerak, Vec3, campur} from '../KameraGerak';
import {Kata, Subtitle} from './Subtitle';
import {
  BarisIsiKelas,
  BarisMurid,
  ChipAjakan,
  ProfilIG,
  JudulHook,
  KartuPenutup,
  KartuSeri,
  KertasJatuh,
  KunciSuratTugas,
  LabelHari,
  LewatPintu,
  SapuanPenghapus,
  halus,
} from './elemen';
import {WARNA} from '../warna';
import {FREDOKA, NUNITO} from '../huruf';
import vo from '../data/vo-perkenalan.json';

const KATA = vo.kata as (Kata & {blok: number})[];
// jumlah postingan yang tampil di kartu profil (sesuaikan dengan akun asli)
const POSTINGAN = 9;
const MENGIKUTI = 8;
export const DURASI_DETIK = Math.ceil((vo.durasi + 1.6) * 10) / 10;

// waktu mulai kata pertama yang cocok (dipakai untuk menempelkan aksi ke ucapan)
const saat = (teks: string, sesudah = 0) => KATA.find((k) => k.teks.startsWith(teks) && k.mulai >= sesudah)?.mulai ?? sesudah;

// ---------- Pergantian adegan (di balik transisi) ----------
const T = {
  s2: 3.45, // kunci -> sapaan (penghapus)
  s3: saat('Wali', 11) - 0.35, // sapaan -> kelas kosong (lewat pintu)
  s4: saat('Yang', 17) - 0.4, // kelas kosong -> bangku (penghapus)
  s5: saat('Padahal') - 0.4, // bangku -> seri (kertas jatuh)
  s6: saat('Aku', 39) - 0.4, // seri -> teman semeja (penghapus)
  s7: saat('belum,') - 0.45, // teman semeja -> ajakan (kertas jatuh)
};

const JADWAL_EKSPRESI: [number, EkspresiPakArif][] = [
  [0, 'kaget'],
  [saat('Hai,'), 'senang'],
  [saat('Kedengarannya'), 'gugup'],
  [T.s3, 'netral'],
  [saat('ternyata'), 'kaget'],
  [T.s4, 'bingung'],
  [T.s5, 'gugup'],
  [saat('setengah'), 'bingung'],
  [T.s6, 'ide'],
  [saat('Untungnya,'), 'senang'],
  [saat('Tulis'), 'ide'],
  [saat('Karena', 56), 'senang'],
];

const ekspresiPada = (t: number) => {
  let e: EkspresiPakArif = 'netral';
  let mulai = 0;
  for (const [d, x] of JADWAL_EKSPRESI) {
    if (t >= d) {
      e = x;
      mulai = d;
    }
  }
  return {ekspresi: e, sejak: t - mulai};
};

// ---------- Baris subtitle otomatis (2-4 kata, putus di tanda baca / jeda) ----------
const BARIS: number[][] = (() => {
  const hasil: number[][] = [];
  let cur: number[] = [];
  KATA.forEach((k, i) => {
    const prev = KATA[i - 1];
    const putus =
      cur.length > 0 &&
      (cur.length >= 4 ||
        /[.?!]$/.test(prev.teks) ||
        (/[,:]$/.test(prev.teks) && cur.length >= 2) ||
        k.mulai - prev.selesai > 0.45 ||
        k.blok !== prev.blok);
    if (putus) {
      hasil.push(cur);
      cur = [];
    }
    cur.push(i);
  });
  if (cur.length) hasil.push(cur);
  return hasil;
})();
const KUNCI_KATA = ['kunci', 'sabar.', 'dibawa.', 'murid.', 'kacau.', 'tertidur.', 'sendirian.', 'semeja.', 'follow,', 'komen,', 'menyenangkan.'];
const PENTING = KATA.map((k, i) => (KUNCI_KATA.includes(k.teks) ? i : -1)).filter((i) => i >= 0);

// ---------- Kamera per adegan ----------
const geser = (a: Vec3, d: Vec3): Vec3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];

export const kameraPada = (t: number, akhir: number) => {
  const A = SUDUT.A;
  const B = SUDUT.B;
  const D = SUDUT.D;
  if (t < T.s2) {
    const p = halus(t, 0, T.s2);
    // Pak Arif di kanan layar, surat tugas di kiri
    return {posisi: geser(B.posisi, [-0.4, -0.05, 0.3 - p * 0.4]), tatap: geser(B.tatap, [-0.42, 0, 0]), fov: B.fov, putar: 0.2};
  }
  if (t < T.s3) {
    const p = (t - T.s2) / (T.s3 - T.s2);
    return {posisi: geser(B.posisi, [0.3 - p * 0.6, 0, -p * 0.5]), tatap: B.tatap, fov: B.fov, putar: 0.09};
  }
  if (t < T.s4) {
    const p = interpolate(t, [T.s3, T.s4], [0, 0.2], {easing: Easing.inOut(Easing.sin)});
    return {posisi: campur(A.posisi, A.tatap, p), tatap: A.tatap, fov: A.fov, putar: 0.15};
  }
  if (t < T.s5) {
    const p = (t - T.s4) / (T.s5 - T.s4);
    return {posisi: geser(D.posisi, [-p * 1.6, 0, p * 0.3]), tatap: geser(D.tatap, [-p * 0.6, 0, 0]), fov: D.fov, putar: Math.PI};
  }
  if (t < T.s6) {
    const p = (t - T.s5) / (T.s6 - T.s5);
    return {posisi: geser(campur(A.posisi, A.tatap, 0.28), [-0.5 + p * 0.5, 0, 0]), tatap: A.tatap, fov: A.fov, putar: 0.15};
  }
  if (t < T.s7) {
    const p = (t - T.s6) / (T.s7 - T.s6);
    // Pak Arif digeser ke kiri layar supaya HP di kanan tidak menutupi wajahnya
    // kartu profil di atas, Pak Arif di bawahnya (kamera agak jauh, menatap lebih tinggi)
    return {posisi: geser(B.posisi, [0.2 - p * 0.3, 0.1, 1.6 - p * 0.3]), tatap: geser(B.tatap, [0, 0.55, 0]), fov: B.fov, putar: 0.05};
  }
  // penutup: mundur pelan kembali ke sudut A (sama dengan pola pembuka kelas)
  const p = interpolate(t, [T.s7, akhir], [0.32, 0], {easing: Easing.out(Easing.sin)});
  return {posisi: campur(A.posisi, A.tatap, p), tatap: A.tatap, fov: A.fov, putar: 0.15};
};

// ---------- Komposisi ----------
export const Perkenalan: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const akhir = durationInFrames / fps;
  const bicara = vo.mulut[Math.min(frame, vo.mulut.length - 1)] ?? 0;
  const {ekspresi, sejak} = ekspresiPada(t);
  const pop = interpolate(sejak, [0, 6 / fps], [0.96, 1], {extrapolateRight: 'clamp'});
  const kam = kameraPada(t, akhir);
  const murid = [
    {nama: 'Dimas', sifat: 'nggak bisa diam', mulai: saat('Dimas')},
    {nama: 'Nara', sifat: 'pemalu', mulai: saat('Nara')},
    {nama: 'Bima', sifat: 'banyak tanya', mulai: saat('Bima')},
    {nama: 'Sasa', sifat: 'gampang bosan', mulai: saat('Sasa')},
  ];
  const tSabar = saat('Syaratnya');

  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas}}>
      <ThreeCanvas width={width} height={height} camera={{position: SUDUT.A.posisi, fov: SUDUT.A.fov}}>
        <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={kam.fov} />
        <CahayaStandar />
        <ambientLight intensity={0.25} />
        <Kelas3B />
        <group position={TITIK_GURU} rotation={[0, kam.putar, 0]} scale={pop}>
          <PakArif ekspresi={ekspresi} bicara={bicara} />
        </group>
      </ThreeCanvas>

      <LabelHari teks="HARI KE-3" />

      {/* 1 · kunci + surat tugas */}
      <JudulHook t={t} dari={0.1} sampai={T.s2} baris1="Tiba-tiba jadi" baris2="?!" stabilo="wali kelas" />
      <KunciSuratTugas t={t} sampai={T.s2} />

      {/* 2 · sapaan: kotak nama ±3 detik, lalu "syarat: sabar" */}
      <KotakNama t={t} dari={saat('Pak') - 0.1} />
      <ChipAjakan t={t} dari={tSabar} sampai={T.s3} sorot="Syarat:" teks="sabar" top={300} />

      {/* 3 · isi kelas ikut dibawa */}
      <BarisIsiKelas t={t} dari={saat('semua') - 0.2} sampai={T.s4} mode="dibawa" />

      {/* 4 · murid dikenal */}
      <BarisMurid t={t} dari={saat('Baru') - 0.2} sampai={T.s5} murid={murid} />

      {/* 5 · dua seri sebelumnya */}
      <KartuSeri t={t} dari={saat('pertama,')} sampai={T.s6} nomor={1} judul="Hari pertama, kelas kacau" miring={-3} geserY={0} />
      <KartuSeri t={t} dari={saat('kedua,')} sampai={T.s6} nomor={2} judul="Ceramah 20 menit, kelas tertidur" miring={2.5} geserY={250} />

      {/* 6 · teman semeja */}
      <ProfilIG
        t={t}
        dari={saat('Untungnya,') - 0.3}
        sampai={T.s7}
        hitungDari={saat('Untungnya,') + 0.3}
        target={21}
        tekan={saat('Makasih,')}
        postingan={POSTINGAN}
        mengikuti={MENGIKUTI}
      />

      {/* 7 · ajakan + penutup */}
      <ChipAjakan t={t} dari={saat('yuk')} sampai={saat('Tulis')} sorot="Follow" teks="jadi teman semeja" top={250} />
      <ChipAjakan t={t} dari={saat('Ajak')} sampai={saat('Tulis')} sorot="Ajak" teks="teman gurumu" top={380} />
      <BarisIsiKelas t={t} dari={saat('Tulis')} sampai={saat('Karena', 56)} mode="isi" />
      <KomenSlot t={t} dari={saat('Tulis') + 0.6} sampai={saat('Karena', 56)} />
      <KartuPenutup t={t} dari={saat('Karena', 56) - 0.1} />

      {/* subtitle disembunyikan saat kartu penutup tampil (isinya sama) */}
      {t < saat('Karena', 56) - 0.1 && <Subtitle kata={KATA} baris={BARIS} penting={PENTING} />}

      {/* transisi */}
      <SapuanPenghapus t={t} pada={T.s2} />
      <LewatPintu t={t} pada={T.s3} />
      <SapuanPenghapus t={t} pada={T.s4} />
      <KertasJatuh t={t} pada={T.s5} />
      <SapuanPenghapus t={t} pada={T.s6} />
      <KertasJatuh t={t} pada={T.s7} />

      {/* audio */}
      <Audio src={staticFile('vo/perkenalan.wav')} />
      <Efek pada={2.1} file="stempel.wav" volume={0.6} />
      {[T.s2, T.s4, T.s6].map((d) => (
        <Efek key={d} pada={d - 0.3} file="whoosh-short.wav" volume={0.35} />
      ))}
      {[T.s3, T.s5, T.s7].map((d) => (
        <Efek key={d} pada={d - 0.35} file="kertas.wav" volume={0.35} />
      ))}
      {murid.map((m) => (
        <Efek key={m.nama} pada={m.mulai} file="pop.wav" volume={0.25} />
      ))}
      <Efek pada={tSabar} file="pop.wav" volume={0.25} />
    </AbsoluteFill>
  );
};

const Efek: React.FC<{pada: number; file: string; volume: number}> = ({pada, file, volume}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(pada * fps))} durationInFrames={Math.round(1.2 * fps)}>
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );
};

/** Papan nama Pak Arif: muncul saat nama disebut, tampil ±3 detik, lalu keluar. */
const KotakNama: React.FC<{t: number; dari: number}> = ({t, dari}) => {
  const m = interpolate(t, [dari, dari + 0.4, dari + 3.0, dari + 3.4], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  if (m <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        left: 80,
        transform: `translateX(${(1 - m) * -460}px) rotate(-2deg)`,
        opacity: m,
        backgroundColor: WARNA.kremKertas,
        borderLeft: `14px solid ${WARNA.kuningPensil}`,
        borderRadius: 10,
        padding: '18px 34px',
        boxShadow: '0 8px 20px rgba(60, 40, 20, 0.18)',
      }}
    >
      <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 64, color: WARNA.hijauPapan}}>Pak Arif</div>
      <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 34, color: WARNA.coklatMeja}}>Wali Kelas 3</div>
    </div>
  );
};

/** Gelembung ajakan komen di bawah baris slot */
const KomenSlot: React.FC<{t: number; dari: number; sampai: number}> = ({t, dari, sampai}) => {
  const m = halus(t, dari, dari + 0.35) * (1 - halus(t, sampai - 0.25, sampai));
  if (m <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${m})`,
          backgroundColor: WARNA.hijauPapan,
          color: WARNA.kremKertas,
          fontFamily: NUNITO,
          fontWeight: 800,
          fontSize: 46,
          padding: '18px 38px',
          borderRadius: '30px 30px 30px 6px',
        }}
      >
        Komen: <span style={{color: WARNA.kuningPensil}}>slot pertama diisi apa?</span>
      </div>
    </div>
  );
};
