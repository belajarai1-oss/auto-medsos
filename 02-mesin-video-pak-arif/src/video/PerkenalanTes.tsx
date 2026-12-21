// Cuplikan uji video perkenalan: adegan 1 (sudut A) dan adegan 2 (sudut B).
// Gunanya mengecek gerak mulut, subtitle, kamera, ekspresi, dan transisi
// sebelum seluruh video dirender.
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from '../karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from '../karakter/PakArif';
import {Kelas3B, TITIK_GURU} from '../latar/Kelas3B';
import {SUDUT} from '../latar/sudut';
import {KameraGerak, campur} from '../KameraGerak';
import {Subtitle} from './Subtitle';
import {WARNA} from '../warna';
import {FREDOKA, NUNITO} from '../huruf';
import vo from '../data/vo-tes-perkenalan.json';

const POTONG = 4.75; // detik pergantian adegan 1 -> 2 (di balik sapuan penghapus)

// Baris subtitle (2-5 kata) dan kata kunci yang tetap distabilo
const BARIS = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11, 12],
  [13, 14, 15, 16],
  [17, 18, 19, 20],
  [21, 22, 23, 24],
  [25, 26, 27],
];
const PENTING = [10, 15, 16, 21];

// Ekspresi per waktu (detik mulai)
const JADWAL_EKSPRESI: [number, EkspresiPakArif][] = [
  [0, 'bingung'],
  [POTONG, 'senang'],
  [6.9, 'netral'],
  [9.6, 'senang'],
];

const ekspresiPada = (t: number) => {
  let e: EkspresiPakArif = JADWAL_EKSPRESI[0][1];
  let mulai = 0;
  for (const [d, x] of JADWAL_EKSPRESI) {
    if (t >= d) {
      e = x;
      mulai = d;
    }
  }
  return {ekspresi: e, sejak: t - mulai};
};

/** Pita judul hook di adegan pembuka */
const JudulHook: React.FC<{t: number}> = ({t}) => {
  const masuk = interpolate(t, [0.15, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
  return (
    <div style={{position: 'absolute', top: 190, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          backgroundColor: WARNA.hijauPapan,
          color: WARNA.kremKertas,
          fontFamily: FREDOKA,
          fontWeight: 600,
          fontSize: 84,
          lineHeight: 1.12,
          textAlign: 'center',
          padding: '24px 48px 30px',
          borderRadius: 18,
          transform: `scale(${masuk}) rotate(-1.5deg)`,
          boxShadow: '0 10px 24px rgba(20, 40, 30, 0.2)',
        }}
      >
        Guru baru,
        <br />
        bisa jadi guru{' '}
        <span style={{backgroundColor: WARNA.kuningPensil, color: WARNA.hijauPapan, padding: '0 14px', borderRadius: 10}}>
          baik
        </span>
        ?
      </div>
    </div>
  );
};

/** Label kiri atas */
const LabelAkun: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 70,
      left: 0,
      backgroundColor: WARNA.hijauPapan,
      color: WARNA.kremKertas,
      fontFamily: FREDOKA,
      fontWeight: 600,
      fontSize: 30,
      letterSpacing: 2,
      padding: '12px 30px 12px 60px',
      borderRadius: '0 40px 40px 0',
    }}
  >
    MEJA GURU · Kelas 3
  </div>
);

/** Papan nama Pak Arif di adegan 2 */
const PapanNamaArif: React.FC<{t: number}> = ({t}) => {
  // muncul saat nama disebut, tampil ±3 detik, lalu keluar lagi ke kiri
  const masuk = interpolate(t, [5.6, 6.0, 8.8, 9.2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  if (masuk <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        left: 80,
        transform: `translateX(${(1 - masuk) * -420}px) rotate(-2deg)`,
        opacity: masuk,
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

/** Transisi khas: penghapus papan tulis menyapu layar secara diagonal */
const SapuanPenghapus: React.FC<{t: number}> = ({t}) => {
  const p = interpolate(t, [POTONG - 0.3, POTONG + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  if (p <= 0 || p >= 1) return null;
  const x = -1700 + p * 3400;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: -400,
          width: 1500,
          height: 2800,
          transform: 'rotate(18deg)',
          backgroundColor: WARNA.hijauPapan,
          boxShadow: '0 0 0 40px rgba(251, 245, 233, 0.35)',
        }}
      >
        {/* badan penghapus: kayu di atas, busa abu-abu di bawah */}
        <div style={{position: 'absolute', right: -140, top: 1150, width: 200, height: 480, backgroundColor: WARNA.coklatMeja, borderRadius: 26}} />
        <div style={{position: 'absolute', right: -70, top: 1150, width: 70, height: 480, backgroundColor: '#5B5B5B', borderRadius: '0 18px 18px 0'}} />
      </div>
    </div>
  );
};

export const PerkenalanTes: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const bicara = vo.mulut[Math.min(frame, vo.mulut.length - 1)] ?? 0;
  const {ekspresi, sejak} = ekspresiPada(t);
  // pop kecil saat ekspresi berganti (0.96 -> 1.0 dalam 6 frame)
  const pop = interpolate(sejak, [0, 6 / fps], [0.96, 1], {extrapolateRight: 'clamp'});

  const adegan1 = t < POTONG;
  let kamera;
  if (adegan1) {
    // sudut A: push-in pelan sepanjang adegan
    const p = interpolate(t, [0, POTONG], [0, 0.14], {easing: Easing.inOut(Easing.sin)});
    kamera = {posisi: campur(SUDUT.A.posisi, SUDUT.A.tatap, p), tatap: SUDUT.A.tatap, fov: SUDUT.A.fov};
  } else {
    // sudut B: drift halus ke kanan + sedikit mendekat
    const p = interpolate(t, [POTONG, vo.durasi + 0.6], [0, 1]);
    const b = SUDUT.B;
    kamera = {
      posisi: [b.posisi[0] + 0.25 - p * 0.5, b.posisi[1], b.posisi[2] - p * 0.5] as [number, number, number],
      tatap: b.tatap,
      fov: b.fov,
    };
  }

  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas}}>
      <ThreeCanvas width={width} height={height} camera={{position: SUDUT.A.posisi, fov: SUDUT.A.fov}}>
        <KameraGerak posisi={kamera.posisi} tatap={kamera.tatap} fov={kamera.fov} />
        <CahayaStandar />
        <ambientLight intensity={0.25} />
        <Kelas3B />
        <group position={TITIK_GURU} rotation={[0, adegan1 ? 0.15 : 0.09, 0]} scale={pop}>
          <PakArif ekspresi={ekspresi} bicara={bicara} />
        </group>
      </ThreeCanvas>

      <LabelAkun />
      {t < POTONG && <JudulHook t={t} />}
      {!adegan1 && <PapanNamaArif t={t} />}
      <Subtitle kata={vo.kata} baris={BARIS} penting={PENTING} />
      <SapuanPenghapus t={t} />

      <Audio src={staticFile('vo/tes-perkenalan.wav')} />
      <Sequence from={Math.round((POTONG - 0.3) * fps)}>
        <Audio src={staticFile('sfx/whoosh-short.wav')} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
