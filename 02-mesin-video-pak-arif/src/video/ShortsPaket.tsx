// Video pendek Meja Guru versi 3D Upgrade:
// 1. Kamera variatif & bersih (tanpa kepala murid menghalangi guru)
// 2. Papan tulis 3D hidup dengan tulisan kapur dinamis per adegan
// 3. Judul atas ringkas + kartu pop-up rapi (tidak menutupi kepala tokoh)
// 4. Animasi ekspresif (gerak mulut/kepala/tangan) + subtitle karaoke sorot kata aktif
// 5. Audio berlapis: BGM akustik santai + SFX whoosh/pop/ding
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  Loop,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from '../karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from '../karakter/PakArif';
import {MuridProps} from '../karakter/Murid';
import {Kelas3B, TITIK_GURU, posisiMurid} from '../latar/Kelas3B';
import {KameraGerak, Vec3, campur} from '../KameraGerak';
import {FREDOKA, NUNITO} from '../huruf';
import {VIDEO, WARNA} from '../warna';

type NamaKhusus = 'dimas' | 'nara' | 'bima' | 'sasa';
export type Fokus3D = {
  jenis: 'arif' | 'arifDekat' | 'papan' | 'murid' | 'kelas' | 'belakang';
  nama?: NamaKhusus;
};

export type AdeganShorts = {
  mulai: number; // detik
  durasi: number; // detik
  judul: string; // teks layar singkat (maks 1-2 baris); **tebal** = disorot kuning
  fokus: Fokus3D[]; // 1-2 arah kamera
  ekspresiArif: EkspresiPakArif;
  aturMurid: Partial<Record<NamaKhusus, Partial<MuridProps>>>;
  kartu: string[] | null;
  papanTulis?: string[]; // tulisan kapur dinamis di papan tulis 3D
  popup?: {siapa?: string; teks: string} | null; // kartu pop-up ucapan/fakta di sisi layar
  sfxMasuk?: 'whoosh' | 'pop' | 'ding' | null;
};

export type PotonganSubtitle = {mulai: number; akhir: number; kata: {teks: string; sorot: boolean}[]};

export type ShortsPaketProps = {
  label: string;
  logo: string | null;
  audio: string | null;
  sfx: boolean;
  bgm?: boolean;
  durasi: number; // detik
  adegan: AdeganShorts[];
  subtitle: PotonganSubtitle[];
};

export const contohShorts: ShortsPaketProps = {
  label: 'Seri Contoh · 1/3',
  logo: 'paket-bulan-1/logo.png',
  audio: null,
  sfx: true,
  bgm: true,
  durasi: 4,
  adegan: [
    {
      mulai: 0,
      durasi: 2,
      judul: '**KEMARIN HAFAL, HARI INI LUPA?**',
      fokus: [{jenis: 'murid', nama: 'bima'}],
      ekspresiArif: 'netral',
      aturMurid: {bima: {tanganKanan: 'angkat', ekspresi: 'tanya'}},
      kartu: null,
      papanTulis: ['PERKALIAN 7', '**7 × 8 = ???**'],
    },
    {
      mulai: 2,
      durasi: 2,
      judul: 'Halo, aku guru baru 👓',
      fokus: [{jenis: 'arif'}],
      ekspresiArif: 'ide',
      aturMurid: {},
      kartu: null,
      papanTulis: ['PERKALIAN 7', '7×6=42 · 7×7=49', '**7×8=56 ✓**'],
    },
  ],
  subtitle: [
    {mulai: 0.2, akhir: 1.9, kata: [{teks: '7 x 8', sorot: true}, {teks: 'berapa,', sorot: false}, {teks: 'Pak?', sorot: false}]},
    {mulai: 2.1, akhir: 3.8, kata: [{teks: 'Halo,', sorot: false}, {teks: 'aku', sorot: false}, {teks: 'guru baru', sorot: true}]},
  ],
};

export const hitungMetadata: CalculateMetadataFunction<ShortsPaketProps> = ({props}) => ({
  durationInFrames: Math.max(1, Math.ceil(props.durasi * VIDEO.fps)),
});

const TRANSISI = 8; // frame

const TeksSorot: React.FC<{teks: string}> = ({teks}) => {
  const potong = teks.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {potong.map((p, i) =>
        p.startsWith('**') ? (
          <span key={i} style={{background: WARNA.kuningPensil, color: WARNA.hitam, padding: '0 10px', borderRadius: 10}}>
            {p.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
};

const WARNA_KARTU = [WARNA.teal, WARNA.kuningPensil, WARNA.hijauPapan, WARNA.coklatMeja];

const Kartu: React.FC<{kartu: string[]}> = ({kartu}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '320px 80px 580px'}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: '100%'}}>
        {kartu.map((k, i) => {
          const s = spring({frame: frame - 5 - i * 8, fps, config: {damping: 12, stiffness: 180}});
          const warna = WARNA_KARTU[i % WARNA_KARTU.length];
          return (
            <div
              key={i}
              style={{
                background: warna,
                color: warna === WARNA.kuningPensil ? WARNA.hitam : WARNA.kremKertas,
                fontFamily: FREDOKA,
                fontSize: 58,
                padding: '28px 40px',
                borderRadius: 28,
                border: `5px solid ${WARNA.kremKertas}`,
                boxShadow: '0 14px 28px rgba(0,0,0,0.28)',
                transform: `translateX(${interpolate(s, [0, 1], [-140, 0])}px) rotate(${i % 2 ? 1.5 : -1.5}deg) scale(${interpolate(s, [0, 1], [0.82, 1])})`,
                opacity: s,
              }}
            >
              {k}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const KartuPopup: React.FC<{popup: {siapa?: string; teks: string}}> = ({popup}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 8, fps, config: {damping: 11, stiffness: 200}});
  return (
    <div
      style={{
        position: 'absolute',
        right: 64,
        top: 410,
        maxWidth: 520,
        background: WARNA.kremKertas,
        border: `5px solid ${WARNA.hijauPapan}`,
        borderRadius: 28,
        padding: '20px 28px',
        boxShadow: '0 14px 28px rgba(0,0,0,0.24)',
        transform: `scale(${interpolate(s, [0, 1], [0.5, 1])}) rotate(1.5deg)`,
        transformOrigin: 'top right',
        opacity: s,
      }}
    >
      {popup.siapa ? (
        <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: WARNA.teal, marginBottom: 4}}>
          {popup.siapa}
        </div>
      ) : null}
      <div style={{fontFamily: FREDOKA, fontSize: 40, lineHeight: 1.25, color: WARNA.hitam}}>{popup.teks}</div>
    </div>
  );
};

// ---------- Kamera 3D (diperbaiki agar bebas halangan kepala murid & lebih sinematik) ----------
export type Kam = {posisi: Vec3; tatap: Vec3; fov: number};
export const mulus = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const campurKam = (a: Kam, b: Kam, t: number): Kam => ({
  posisi: campur(a.posisi, b.posisi, t),
  tatap: campur(a.tatap, b.tatap, t),
  fov: a.fov + (b.fov - a.fov) * t,
});

const [GX, , GZ] = TITIK_GURU;

/** Kamera awal dan akhir per jenis fokus 3D. */
export const kameraFokus = (f: Fokus3D): {dari: Kam; ke: Kam} => {
  if (f.jenis === 'murid' && f.nama) {
    const [x, , z] = posisiMurid(f.nama);
    const lorong = x > 0 ? x - 0.85 : x + 0.85;
    const tatap: Vec3 = [x, 1.08, z + 0.05];
    const dari: Vec3 = [x + (lorong - x) * 1.12, 2.15, z - 1.85];
    const ke: Vec3 = [lorong, 1.92, z - 1.48];
    return {dari: {posisi: dari, tatap, fov: 46}, ke: {posisi: ke, tatap, fov: 42}};
  }
  if (f.jenis === 'kelas') {
    return {
      dari: {posisi: [0.6, 2.5, -4.3], tatap: [0, 0.9, 1.5], fov: 54},
      ke: {posisi: [-0.35, 2.35, -3.7], tatap: [0.1, 0.9, 1.6], fov: 50},
    };
  }
  if (f.jenis === 'belakang') {
    return {
      dari: {posisi: [1.5, 3.35, 6.4], tatap: [-0.3, 1.4, -3.2], fov: 46},
      ke: {posisi: [0.9, 3.15, 5.2], tatap: [-0.3, 1.45, -3.2], fov: 44},
    };
  }
  if (f.jenis === 'papan') {
    // Fokus dramatis ke papan tulis utuh + guru di kiri
    return {
      dari: {posisi: [0.15, 2.05, -0.55], tatap: [-0.05, 1.92, -4.9], fov: 50},
      ke: {posisi: [0.05, 2.0, -0.95], tatap: [-0.05, 1.92, -4.9], fov: 46},
    };
  }
  if (f.jenis === 'arifDekat') {
    // Close-up kepala & bahu guru (utuh tidak terpotong, bebas kepala murid)
    return {
      dari: {posisi: [GX + 0.08, 1.98, GZ + 2.55], tatap: [GX, 1.82, GZ], fov: 44},
      ke: {posisi: [GX + 0.04, 1.94, GZ + 2.25], tatap: [GX, 1.84, GZ], fov: 42},
    };
  }
  // 'arif': Medium bersih sedikit lebih tinggi di atas baris 1 sehingga kepala murid tidak menghalangi,
  // kepala guru + papan tulis bertuliskan kapur terlihat utuh dan proporsional!
  return {
    dari: {posisi: [-0.25, 2.05, -0.25], tatap: [-0.45, 1.72, -3.5], fov: 50},
    ke: {posisi: [-0.3, 1.98, -0.55], tatap: [-0.45, 1.72, -3.5], fov: 48},
  };
};

const Adegan: React.FC<{a: AdeganShorts; indeks: number; bicara: number}> = ({a, indeks, bicara}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const lama = Math.max(0.5, a.durasi);

  const k1 = kameraFokus(a.fokus[0] ?? {jenis: 'arif'});
  const p = mulus(Math.min(1, t / lama));
  let kam = campurKam(k1.dari, k1.ke, p);
  if (a.fokus[1]) {
    const k2 = kameraFokus(a.fokus[1]);
    const pGeser = mulus(Math.min(1, Math.max(0, (t - lama * 0.45) / 1.2)));
    kam = campurKam(kam, campurKam(k2.dari, k2.ke, p), pGeser);
  }

  const masuk = interpolate(frame, [0, TRANSISI], [indeks === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  const judulMasuk = spring({frame: frame - 2, fps, config: {damping: 11, stiffness: 200}});

  return (
    <AbsoluteFill style={{opacity: masuk}}>
      <ThreeCanvas width={width} height={height} camera={{position: kam.posisi, fov: kam.fov}}>
        <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={kam.fov} />
        <CahayaStandar />
        <ambientLight intensity={0.28} />
        <Kelas3B murid aturMurid={a.aturMurid} papanTulis={a.papanTulis} />
        <group position={TITIK_GURU} rotation={[0, 0.18, 0]}>
          <PakArif ekspresi={a.ekspresiArif} bicara={bicara} />
        </group>
      </ThreeCanvas>

      {a.kartu ? <Kartu kartu={a.kartu} /> : null}
      {a.popup ? <KartuPopup popup={a.popup} /> : null}

      {a.judul ? (
        <div style={{position: 'absolute', top: 185, left: 64, right: 64, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              background: 'rgba(251,245,233,0.96)',
              border: `4px solid ${WARNA.hijauPapan}`,
              borderRadius: 24,
              padding: '14px 28px',
              maxWidth: 940,
              fontFamily: FREDOKA,
              fontSize: 44,
              lineHeight: 1.25,
              textAlign: 'center',
              color: WARNA.hijauPapan,
              boxShadow: '0 10px 24px rgba(0,0,0,0.18)',
              transform: `scale(${interpolate(judulMasuk, [0, 1], [0.7, 1])}) rotate(-1deg)`,
              opacity: judulMasuk,
            }}
          >
            <TeksSorot teks={a.judul} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Subtitle karaoke: kata yang sedang diucapkan menyala kuning pensil + sedikit membesar
const Subtitle: React.FC<{p: PotonganSubtitle}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 11, stiffness: 240}, durationInFrames: 7});
  const totalDurasi = Math.max(0.1, p.akhir - p.mulai);
  const tLokal = frame / fps;
  const rasio = Math.max(0, Math.min(0.999, tLokal / totalDurasi));
  const indeksAktif = Math.floor(rasio * p.kata.length);

  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        top: 1320,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '8px 18px',
        fontFamily: FREDOKA,
        fontSize: 82,
        lineHeight: 1.15,
        transform: `scale(${interpolate(s, [0, 1], [0.8, 1])})`,
      }}
    >
      {p.kata.map((k, i) => {
        const aktif = i === indeksAktif;
        const kuning = aktif || k.sorot;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: kuning ? WARNA.kuningPensil : '#FFFFFF',
              WebkitTextStroke: `13px ${WARNA.hitam}`,
              paintOrder: 'stroke fill',
              textShadow: '0 8px 0 rgba(0,0,0,0.35)',
              transform: aktif ? 'scale(1.1) translateY(-4px)' : 'scale(1)',
            }}
          >
            {k.teks}
          </span>
        );
      })}
    </div>
  );
};

export const ShortsPaket: React.FC<ShortsPaketProps> = ({label, logo, audio, sfx, bgm = true, durasi, adegan, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = (d: number) => Math.round(d * fps);
  const tSekarang = frame / fps;

  // Hitung animasi bukaan mulut berdasarkan subtitle yang sedang aktif
  const subAktif = subtitle.some((p) => tSekarang >= p.mulai && tSekarang <= p.akhir);
  const bicara = subAktif ? 0.25 + 0.55 * Math.abs(Math.sin(tSekarang * 16)) : 0;

  return (
    <AbsoluteFill style={{background: WARNA.hijauPapan, fontFamily: NUNITO}}>
      {adegan.map((a, i) => (
        <Sequence key={i} from={f(a.mulai)} durationInFrames={Math.max(1, f(a.durasi) + (i < adegan.length - 1 ? TRANSISI : 0))}>
          <Adegan a={a} indeks={i} bicara={bicara} />
        </Sequence>
      ))}

      {subtitle.map((p, i) => (
        <Sequence key={`s${i}`} from={f(p.mulai)} durationInFrames={Math.max(1, f(p.akhir - p.mulai))}>
          <Subtitle p={p} />
        </Sequence>
      ))}

      {/* Pita merek atas yang lebih ramping dan aman */}
      <div style={{position: 'absolute', top: 54, left: 60, right: 60, display: 'flex', alignItems: 'center', gap: 18}}>
        {logo ? (
          <Img
            src={staticFile(logo)}
            style={{width: 82, height: 82, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${WARNA.kremKertas}`}}
          />
        ) : null}
        <div
          style={{
            background: 'rgba(31,78,69,0.92)',
            borderRadius: 20,
            padding: '8px 22px',
            fontFamily: FREDOKA,
            color: WARNA.kremKertas,
            boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
          }}
        >
          <div style={{fontSize: 32, lineHeight: 1.1}}>MEJA GURU</div>
          <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 22, color: WARNA.kuningPensil}}>{label}</div>
        </div>
      </div>

      {/* Audio utama (VO Achird) */}
      {audio ? <Audio src={staticFile(audio)} /> : null}

      {/* BGM akustik santai pelan (loop otomatis sepanjang video) */}
      {bgm ? (
        <Loop durationInFrames={f(16)}>
          <Audio
            src={staticFile('sfx/bgm-santai.wav')}
            volume={(fr) => {
              const totalFr = f(durasi);
              const fadeIn = interpolate(fr, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
              const fadeOut = interpolate(fr, [Math.max(0, totalFr - 25), totalFr], [1, 0], {extrapolateLeft: 'clamp'});
              return 0.14 * fadeIn * fadeOut;
            }}
          />
        </Loop>
      ) : null}

      {/* SFX transisi & pop-up */}
      {sfx
        ? adegan.map((a, i) => {
            const jenisSfx = a.sfxMasuk ?? (i === 0 ? null : i === adegan.length - 1 ? 'ding' : a.kartu || a.popup ? 'pop' : 'whoosh');
            if (!jenisSfx) return null;
            const fileSfx = jenisSfx === 'ding' ? 'sfx/ding.wav' : jenisSfx === 'pop' ? 'sfx/pop.wav' : 'sfx/whoosh-short.wav';
            const vol = jenisSfx === 'ding' ? 0.22 : jenisSfx === 'pop' ? 0.25 : 0.14;
            return (
              <Sequence key={`sfx${i}`} from={Math.max(0, f(a.mulai) - 2)} durationInFrames={f(1.2)}>
                <Audio src={staticFile(fileSfx)} volume={vol} />
              </Sequence>
            );
          })
        : null}
    </AbsoluteFill>
  );
};
