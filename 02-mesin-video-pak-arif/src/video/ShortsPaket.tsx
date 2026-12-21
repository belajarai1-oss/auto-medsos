// Video pendek Paket Bulan 1 versi 3D: Kelas 3B berisi 20 murid 3D + Pak Arif 3D.
// Kamera tenang: satu gerakan pelan per adegan, mengarah ke murid di bangkunya atau
// ke Pak Arif di depan papan tulis. Teks: judul adegan, subtitle 2-3 kata mengikuti suara.
// Datanya dibuat oleh scripts/buat-video.mjs dari naskah-12-video.md.
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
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
export type Fokus3D = {jenis: 'arif' | 'murid' | 'kelas' | 'belakang'; nama?: NamaKhusus};

export type AdeganShorts = {
  mulai: number; // detik
  durasi: number; // detik
  judul: string; // teks layar dari naskah; **tebal** = disorot kuning
  fokus: Fokus3D[]; // 1-2 arah kamera
  ekspresiArif: EkspresiPakArif;
  aturMurid: Partial<Record<NamaKhusus, Partial<MuridProps>>>;
  kartu: string[] | null;
};

export type PotonganSubtitle = {mulai: number; akhir: number; kata: {teks: string; sorot: boolean}[]};

export type ShortsPaketProps = {
  label: string;
  logo: string | null;
  audio: string | null;
  sfx: boolean;
  durasi: number; // detik
  adegan: AdeganShorts[];
  subtitle: PotonganSubtitle[];
};

export const contohShorts: ShortsPaketProps = {
  label: 'Seri Contoh · 1/3',
  logo: null,
  audio: null,
  sfx: false,
  durasi: 4,
  adegan: [
    {mulai: 0, durasi: 2, judul: '**CONTOH**', fokus: [{jenis: 'murid', nama: 'sasa'}], ekspresiArif: 'netral', aturMurid: {}, kartu: null},
    {mulai: 2, durasi: 2, judul: 'Pak Arif', fokus: [{jenis: 'arif'}], ekspresiArif: 'ide', aturMurid: {}, kartu: null},
  ],
  subtitle: [{mulai: 0.2, akhir: 2, kata: [{teks: 'Halo', sorot: false}, {teks: 'teman', sorot: true}]}],
};

export const hitungMetadata: CalculateMetadataFunction<ShortsPaketProps> = ({props}) => ({
  durationInFrames: Math.max(1, Math.ceil(props.durasi * VIDEO.fps)),
});

const TRANSISI = 9; // frame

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
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '300px 90px 520px'}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 34, width: '100%'}}>
        {kartu.map((k, i) => {
          const s = spring({frame: frame - 6 - i * 10, fps, config: {damping: 12}});
          const warna = WARNA_KARTU[i % WARNA_KARTU.length];
          return (
            <div
              key={i}
              style={{
                background: warna,
                color: warna === WARNA.kuningPensil ? WARNA.hitam : WARNA.kremKertas,
                fontFamily: FREDOKA,
                fontSize: 74,
                padding: '40px 54px',
                borderRadius: 34,
                border: `6px solid ${WARNA.kremKertas}`,
                boxShadow: '0 16px 30px rgba(0,0,0,0.30)',
                transform: `translateX(${interpolate(s, [0, 1], [-160, 0])}px) rotate(${i % 2 ? 2 : -2}deg) scale(${interpolate(s, [0, 1], [0.8, 1])})`,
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


// ---------- Kamera 3D ----------
export type Kam = {posisi: Vec3; tatap: Vec3; fov: number};
export const mulus = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const campurKam = (a: Kam, b: Kam, t: number): Kam => ({
  posisi: campur(a.posisi, b.posisi, t),
  tatap: campur(a.tatap, b.tatap, t),
  fov: a.fov + (b.fov - a.fov) * t,
});

const [GX, , GZ] = TITIK_GURU;

/** Kamera awal (agak jauh) dan akhir (lebih dekat) untuk satu fokus. */
export const kameraFokus = (f: Fokus3D): {dari: Kam; ke: Kam} => {
  if (f.jenis === 'murid' && f.nama) {
    // murid duduk menghadap papan (-z). Kamera di lorong terdekat, sedikit di depan murid,
    // supaya wajah terlihat 3/4 dan tidak terhalang kepala murid lain.
    const [x, , z] = posisiMurid(f.nama);
    const lorong = x > 0 ? x - 0.85 : x + 0.85;
    const tatap: Vec3 = [x, 1.1, z + 0.05];
    // agak tinggi & dari depan-samping: kepala, badan, dan meja murid masuk layar
    const ke: Vec3 = [lorong, 2.1, z - 1.6];
    const dari: Vec3 = [x + (lorong - x) * 1.15, 2.3, z - 1.95];
    return {dari: {posisi: dari, tatap, fov: 48}, ke: {posisi: ke, tatap, fov: 46}};
  }
  if (f.jenis === 'kelas') {
    // dari depan kelas (sudut pandang guru), Pak Arif terlihat dari belakang di kiri
    return {
      dari: {posisi: [0.3, 2.55, -4.4], tatap: [0, 0.85, 1.6], fov: 54},
      ke: {posisi: [0.3, 2.4, -3.9], tatap: [0, 0.85, 1.6], fov: 52},
    };
  }
  if (f.jenis === 'belakang') {
    // dari belakang kelas, dinaikkan supaya kepala murid tidak menutupi
    return {
      dari: {posisi: [1.4, 3.6, 6.9], tatap: [-0.4, 1.3, -3.2], fov: 46},
      ke: {posisi: [1.2, 3.35, 5.9], tatap: [-0.4, 1.3, -3.2], fov: 45},
    };
  }
  // Pak Arif dari lorong tengah, cukup jauh: badan utuh, papan tulis, dan barisan murid
  // di depannya terlihat, jadi tinggi Pak Arif tidak terasa raksasa.
  return {
    dari: {posisi: [0.1, 3.1, GZ + 6.6], tatap: [GX, 1.2, GZ], fov: 40},
    ke: {posisi: [0.05, 2.95, GZ + 5.6], tatap: [GX, 1.25, GZ], fov: 40},
  };
};

const Adegan: React.FC<{a: AdeganShorts; indeks: number}> = ({a, indeks}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const lama = Math.max(0.5, a.durasi);

  const k1 = kameraFokus(a.fokus[0] ?? {jenis: 'arif'});
  const p = mulus(Math.min(1, t / lama));
  let kam = campurKam(k1.dari, k1.ke, p);
  if (a.fokus[1]) {
    // fokus kedua: geser pelan di tengah adegan
    const k2 = kameraFokus(a.fokus[1]);
    const pGeser = mulus(Math.min(1, Math.max(0, (t - lama * 0.45) / 1.2)));
    kam = campurKam(kam, campurKam(k2.dari, k2.ke, p), pGeser);
  }

  const masuk = interpolate(frame, [0, TRANSISI], [indeks === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  const judulMasuk = spring({frame: frame - 3, fps, config: {damping: 11}});

  return (
    <AbsoluteFill style={{opacity: masuk}}>
      <ThreeCanvas width={width} height={height} camera={{position: kam.posisi, fov: kam.fov}}>
        <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={kam.fov} />
        <CahayaStandar />
        <ambientLight intensity={0.25} />
        <Kelas3B murid aturMurid={a.aturMurid} />
        <group position={TITIK_GURU} rotation={[0, 0.15, 0]}>
          <PakArif ekspresi={a.ekspresiArif} />
        </group>
      </ThreeCanvas>

      {a.kartu ? <Kartu kartu={a.kartu} /> : null}

      {a.judul ? (
        <div style={{position: 'absolute', top: 230, left: 70, right: 70, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              background: 'rgba(251,245,233,0.94)',
              borderRadius: 30,
              padding: '22px 34px',
              fontFamily: FREDOKA,
              fontSize: 58,
              lineHeight: 1.3,
              textAlign: 'center',
              color: WARNA.hijauPapan,
              boxShadow: '0 10px 24px rgba(0,0,0,0.18)',
              transform: `scale(${interpolate(judulMasuk, [0, 1], [0.6, 1])}) rotate(-1.5deg)`,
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

const Subtitle: React.FC<{p: PotonganSubtitle}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 10, stiffness: 220}, durationInFrames: 8});
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: 1230,
        textAlign: 'center',
        fontFamily: FREDOKA,
        fontSize: 92,
        lineHeight: 1.15,
        color: '#FFFFFF',
        WebkitTextStroke: `14px ${WARNA.hitam}`,
        paintOrder: 'stroke fill',
        textShadow: '0 8px 0 rgba(0,0,0,0.35)',
        transform: `scale(${interpolate(s, [0, 1], [0.75, 1])})`,
      }}
    >
      {p.kata.map((k, i) => (
        <span key={i} style={{color: k.sorot ? WARNA.kuningPensil : '#FFFFFF'}}>
          {k.teks}
          {i < p.kata.length - 1 ? ' ' : ''}
        </span>
      ))}
    </div>
  );
};

export const ShortsPaket: React.FC<ShortsPaketProps> = ({label, logo, audio, sfx, adegan, subtitle}) => {
  const {fps} = useVideoConfig();
  const f = (d: number) => Math.round(d * fps);
  return (
    <AbsoluteFill style={{background: WARNA.hijauPapan, fontFamily: NUNITO}}>
      {adegan.map((a, i) => (
        <Sequence key={i} from={f(a.mulai)} durationInFrames={Math.max(1, f(a.durasi) + (i < adegan.length - 1 ? TRANSISI : 0))}>
          <Adegan a={a} indeks={i} />
        </Sequence>
      ))}

      {subtitle.map((p, i) => (
        <Sequence key={`s${i}`} from={f(p.mulai)} durationInFrames={Math.max(1, f(p.akhir - p.mulai))}>
          <Subtitle p={p} />
        </Sequence>
      ))}

      {/* pita atas */}
      <div style={{position: 'absolute', top: 70, left: 70, right: 70, display: 'flex', alignItems: 'center', gap: 22}}>
        {logo ? (
          <Img
            src={staticFile(logo)}
            style={{width: 104, height: 104, borderRadius: '50%', objectFit: 'cover', border: `5px solid ${WARNA.kremKertas}`}}
          />
        ) : null}
        <div
          style={{
            background: 'rgba(31,78,69,0.88)',
            borderRadius: 22,
            padding: '10px 24px',
            fontFamily: FREDOKA,
            color: WARNA.kremKertas,
          }}
        >
          <div style={{fontSize: 40}}>MEJA GURU</div>
          <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 28, color: WARNA.kuningPensil}}>{label}</div>
        </div>
      </div>

      {audio ? <Audio src={staticFile(audio)} /> : null}
      {sfx
        ? adegan.slice(1).map((a, i) => (
            <Sequence key={`w${i}`} from={Math.max(0, f(a.mulai) - 4)} durationInFrames={f(1)}>
              <Audio src={staticFile('sfx/whoosh-short.wav')} volume={0.12} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
