// ============================================================
// Pak Arif · model 3D low poly chibi (versi buatan sendiri)
// ------------------------------------------------------------
// Komponen ini dipakai ulang di SEMUA video. Jangan ubah pakaian,
// warna, atau bentuk wajah tanpa memperbarui CLAUDE.md.
//
// Ukuran (satuan three.js):
//   tinggi total ±2,4 · kepala ±0,86 (≈ 1/3 tinggi badan)
//   titik (0,0,0) = di lantai, tepat di antara kedua kaki
//   menghadap ke arah +z (ke kamera)
//
// Ciri tetap:
//   kacamata bulat hitam tebal, lensa putih penuh, mata tak terlihat
//   alis tebal di atas bingkai · rambut hitam pendek rapi
//   kemeja teal lengan digulung · celana coklat · sepatu hitam
//   pensil kuning di tangan kanan
// ============================================================
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CatmullRomCurve3, DoubleSide, Shape, Vector3} from 'three';
import {WARNA} from '../warna';

// Enam ekspresi tetap (lihat CLAUDE.md). Emosi dibawa oleh kilatan lensa,
// alis, dan mulut. Mata tetap tidak pernah terlihat.
export type EkspresiPakArif = 'netral' | 'ide' | 'bingung' | 'gugup' | 'senang' | 'kaget';

export const DAFTAR_EKSPRESI: EkspresiPakArif[] = ['netral', 'ide', 'bingung', 'gugup', 'senang', 'kaget'];

export type PakArifProps = {
  ekspresi?: EkspresiPakArif;
  /** Gerak diam: napas pelan dan kilatan lensa berdenyut. Default: aktif. */
  idle?: boolean;
  /** Bayangan bulat di lantai. Default: aktif. */
  bayangan?: boolean;
  /** Tangan kanan: "dada" = pensil terangkat setinggi dada (default), "turun" = lengan lurus ke bawah. */
  tanganKanan?: PoseTanganKanan;
  /** Bukaan mulut saat berbicara, 0 (tertutup) sampai 1 (terbuka lebar). Biasanya dari vo.mulut[frame]. Default: 0. */
  bicara?: number;
};

// Warna turunan khusus tokoh (dari palet utama, tidak menambah warna baru yang mencolok)
const W = {
  kulit: WARNA.kulit,
  kulitGelap: '#D9A47A',
  rambut: WARNA.hitam,
  kemeja: WARNA.teal,
  kemejaGelap: '#255A50',
  gulungan: '#3C8576',
  celana: WARNA.coklatCelana,
  sabuk: '#3D2A1E',
  sepatu: WARNA.hitam,
  bingkai: WARNA.hitam,
  lensa: WARNA.putihLensa,
  kilat: '#B7D6CF',
  mulut: '#5A3A2E',
  kancing: WARNA.kremKertas,
  pensil: WARNA.kuningPensil,
  kayu: '#E8C796',
  logam: '#B9B3A8',
  sol: '#3A3633',
  // khusus ekspresi
  kilatIde: WARNA.kuningPensil,
  kabut: '#E4EBE8',
  pusaran: '#8FA9A3',
  lensaHangat: '#FFF1C9',
  kilatHangat: '#F2C96B',
  keringat: '#9FD3E6',
  mulutDalam: '#4A2C24',
};

// ---------- Pengaturan per ekspresi ----------
type Alis = {naik: number; miring: number}; // miring > 0 = ujung luar naik, < 0 = ujung dalam naik (cemas)
type Mulut = 'senyumTipis' | 'senyumBuka' | 'miring' | 'gelombang' | 'senyumLebar' | 'o';
type JenisLensa = 'kilatMiring' | 'bintang' | 'pusaran' | 'kedip' | 'hangat' | 'polos';

const EKSPRESI: Record<EkspresiPakArif, {alisKanan: Alis; alisKiri: Alis; mulut: Mulut; lensa: JenisLensa}> = {
  netral: {alisKanan: {naik: 0, miring: 0}, alisKiri: {naik: 0, miring: 0}, mulut: 'senyumTipis', lensa: 'kilatMiring'},
  ide: {alisKanan: {naik: 0.045, miring: 0.08}, alisKiri: {naik: 0.045, miring: 0.08}, mulut: 'senyumBuka', lensa: 'bintang'},
  bingung: {alisKanan: {naik: 0.055, miring: -0.18}, alisKiri: {naik: -0.012, miring: 0.2}, mulut: 'miring', lensa: 'pusaran'},
  gugup: {alisKanan: {naik: -0.005, miring: -0.32}, alisKiri: {naik: -0.005, miring: -0.32}, mulut: 'gelombang', lensa: 'kedip'},
  senang: {alisKanan: {naik: 0.03, miring: -0.1}, alisKiri: {naik: 0.03, miring: -0.1}, mulut: 'senyumLebar', lensa: 'hangat'},
  kaget: {alisKanan: {naik: 0.065, miring: 0}, alisKiri: {naik: 0.065, miring: 0}, mulut: 'o', lensa: 'polos'},
};

/** Badan sedikit pipih (depan-belakang) supaya tampak samping tidak seperti balok */
const PIPIH = 0.82;

// Bahan bersudut (flat shading) = ciri low poly
const Bahan: React.FC<{warna: string; duaSisi?: boolean}> = ({warna, duaSisi}) => (
  <meshStandardMaterial
    color={warna}
    flatShading
    roughness={0.85}
    metalness={0}
    toneMapped={false}
    side={duaSisi ? DoubleSide : undefined}
  />
);

// ---------- Kepala ----------
const KEPALA_R = 0.43;
const SKALA_KEPALA: [number, number, number] = [1.06, 1, 1];

/** Bintang empat sudut untuk kilatan "dapat ide" */
const useBintang = () =>
  useMemo(() => {
    const b = new Shape();
    const luar = 0.07;
    const dalam = 0.016;
    for (let i = 0; i < 8; i++) {
      const sudut = (i / 8) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? luar : dalam;
      const x = Math.cos(sudut) * r;
      const y = Math.sin(sudut) * r;
      if (i === 0) b.moveTo(x, y);
      else b.lineTo(x, y);
    }
    b.closePath();
    return b;
  }, []);

/** Garis spiral untuk lensa "bingung" */
const usePusaran = () =>
  useMemo(() => {
    const titik: Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const sudut = u * Math.PI * 4.2;
      const r = 0.012 + u * 0.098;
      titik.push(new Vector3(Math.cos(sudut) * r, Math.sin(sudut) * r, 0));
    }
    return new CatmullRomCurve3(titik);
  }, []);

const Polos: React.FC<{warna: string; opacity?: number}> = ({warna, opacity = 1}) => (
  <meshBasicMaterial color={warna} toneMapped={false} transparent opacity={opacity} side={DoubleSide} />
);

const KilatMiring: React.FC<{denyut: number; warna?: string}> = ({denyut, warna = W.kilat}) => (
  <group position={[0.065, 0.06, 0.008]} rotation={[0, 0, -0.75]}>
    <mesh>
      <planeGeometry args={[0.028, 0.1]} />
      <Polos warna={warna} opacity={0.75 + 0.25 * denyut} />
    </mesh>
    <mesh position={[0.035, -0.012, 0]}>
      <planeGeometry args={[0.012, 0.05]} />
      <Polos warna={warna} opacity={0.55 + 0.25 * denyut} />
    </mesh>
  </group>
);

const Lensa: React.FC<{sisi: 1 | -1; denyut: number; jenis: JenisLensa; t: number; frame: number}> = ({
  sisi,
  denyut,
  jenis,
  t,
  frame,
}) => {
  const bintang = useBintang();
  const pusaran = usePusaran();
  const warnaLensa = jenis === 'pusaran' ? W.kabut : jenis === 'hangat' ? W.lensaHangat : W.lensa;
  // gugup: kilatan berkedip cepat (nyala 3 frame, mati 3 frame)
  const kedipNyala = Math.floor(frame / 3) % 2 === 0;
  // ide: bintang berdenyut dan berputar pelan
  const skalaBintang = 0.9 + 0.25 * Math.abs(Math.sin(t * 5));

  return (
    <group position={[sisi * 0.175, 0, 0]} rotation={[0, sisi * 0.18, 0]}>
      {/* bingkai bulat hitam tebal */}
      <mesh>
        <torusGeometry args={[0.15, 0.036, 6, 14]} />
        <Bahan warna={W.bingkai} />
      </mesh>
      {/* lensa penuh: tidak terkena bayangan supaya warnanya selalu bersih */}
      <mesh position={[0, 0, 0.004]}>
        <circleGeometry args={[0.15, 14]} />
        <meshBasicMaterial color={warnaLensa} toneMapped={false} />
      </mesh>

      {jenis === 'kilatMiring' && <KilatMiring denyut={denyut} />}

      {jenis === 'bintang' && (
        <group position={[0.045, 0.045, 0.01]}>
          <mesh rotation={[0, 0, t * 1.5]} scale={skalaBintang}>
            <shapeGeometry args={[bintang]} />
            <Polos warna={W.kilatIde} />
          </mesh>
          <mesh position={[-0.075, -0.07, 0.001]} rotation={[0, 0, -t * 2]} scale={0.38 * skalaBintang}>
            <shapeGeometry args={[bintang]} />
            <Polos warna={W.kilatIde} />
          </mesh>
        </group>
      )}

      {jenis === 'pusaran' && (
        <mesh position={[0, 0, 0.01]} rotation={[0, 0, sisi * t * 2.5]}>
          <tubeGeometry args={[pusaran, 60, 0.008, 4, false]} />
          <Polos warna={W.pusaran} />
        </mesh>
      )}

      {jenis === 'kedip' && kedipNyala && <KilatMiring denyut={1} />}

      {jenis === 'hangat' && (
        <group position={[0, 0, 0.01]}>
          {/* dua lengkung pantulan cahaya hangat */}
          <mesh position={[0, 0, 0]} rotation={[0, 0, 0.55]}>
            <ringGeometry args={[0.085, 0.105, 12, 1, 0, 1.1]} />
            <Polos warna={W.kilatHangat} opacity={0.9} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[0, 0, 3.7]}>
            <ringGeometry args={[0.095, 0.11, 10, 1, 0, 0.6]} />
            <Polos warna={W.kilatHangat} opacity={0.6 + 0.3 * denyut} />
          </mesh>
        </group>
      )}
      {/* polos (kaget): lensa putih tanpa kilatan sama sekali */}
    </group>
  );
};

const Kacamata: React.FC<{denyut: number; jenis: JenisLensa; t: number; frame: number}> = (p) => (
  <group position={[0, 0.0, 0.415]}>
    <Lensa sisi={-1} {...p} />
    <Lensa sisi={1} {...p} />
    {/* jembatan hidung */}
    <mesh position={[0, 0.02, 0.01]}>
      <boxGeometry args={[0.07, 0.035, 0.035]} />
      <Bahan warna={W.bingkai} />
    </mesh>
    {/* gagang kacamata ke telinga (terlihat dari samping) */}
    {([-1, 1] as const).map((s) => (
      <mesh key={s} position={[s * 0.405, 0.01, -0.2]} rotation={[0, -s * 0.24, 0]}>
        <boxGeometry args={[0.032, 0.032, 0.42]} />
        <Bahan warna={W.bingkai} />
      </mesh>
    ))}
  </group>
);

// Rambut pendek rapi: semua bagian berupa "kulit bola" yang menempel di kepala,
// jadi tidak ada helai yang mencuat. Arah sudut bola (phi):
//   depan ≈ π/2 · belakang ≈ 3π/2 · sisi kanan Pak Arif ≈ 0 · sisi kiri ≈ π
const Rambut: React.FC = () => (
  <group scale={SKALA_KEPALA}>
    {/* tutup atas, dimiringkan ke belakang supaya dahi terbuka */}
    <mesh position={[0, 0.02, -0.01]} rotation={[-0.3, 0, 0]}>
      <sphereGeometry args={[KEPALA_R + 0.035, 10, 6, 0, Math.PI * 2, 0, 1.15]} />
      <Bahan warna={W.rambut} duaSisi />
    </mesh>
    {/* belakang, turun sampai tengkuk */}
    <mesh>
      <sphereGeometry args={[KEPALA_R + 0.028, 10, 7, Math.PI + 0.45, Math.PI - 0.9, 0.5, 1.32]} />
      <Bahan warna={W.rambut} duaSisi />
    </mesh>
    {/* samping, berhenti tepat di atas telinga */}
    {[0, Math.PI].map((tengah) => (
      <mesh key={tengah}>
        <sphereGeometry args={[KEPALA_R + 0.028, 6, 4, tengah - 0.5, 1.0, 0.6, 0.82]} />
        <Bahan warna={W.rambut} duaSisi />
      </mesh>
    ))}
    {/* poni belah samping: pita melengkung di atas dahi, sedikit miring */}
    <mesh rotation={[0, 0, -0.14]} position={[0.01, 0.0, 0]}>
      <sphereGeometry args={[KEPALA_R + 0.05, 10, 3, 0.3, Math.PI - 0.6, 0.5, 0.42]} />
      <Bahan warna={W.rambut} duaSisi />
    </mesh>
  </group>
);

/** Kedalaman permukaan wajah di ketinggian y, supaya alis yang naik tetap menempel di dahi */
const zDahi = (y: number) => Math.sqrt(Math.max(KEPALA_R * KEPALA_R - y * y, 0)) - 0.016;

// Di bawah ambang ini mulut dianggap diam, supaya tidak bergetar di sela kata
const AMBANG_BICARA = 0.06;

const MulutPakArif: React.FC<{jenis: Mulut; t: number; bicara: number}> = ({jenis, t, bicara}) => {
  const gelombang = useMemo(() => {
    const titik: Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      titik.push(new Vector3((u - 0.5) * 0.15, Math.sin(u * Math.PI * 3) * 0.016, 0));
    }
    return new CatmullRomCurve3(titik);
  }, []);

  const buka = Math.min(Math.max(bicara, 0), 1);
  if (buka > AMBANG_BICARA && jenis !== 'o') {
    // mulut berbicara: oval gelap; lebarnya mengikuti ekspresi, tingginya mengikuti suara
    const lebar = jenis === 'senyumLebar' ? 1.35 : jenis === 'senyumBuka' ? 1.15 : jenis === 'gelombang' || jenis === 'miring' ? 0.85 : 1;
    const tinggi = 0.3 + buka * 0.9;
    return (
      <group position={[0, -0.2, 0.362]} rotation={[-0.3, 0, 0]}>
        <mesh position={[jenis === 'miring' ? 0.015 : 0, -0.008 - buka * 0.012, 0.022]} scale={[lebar, tinggi, 1]}>
          <circleGeometry args={[0.055, 10]} />
          <meshStandardMaterial color={W.mulutDalam} flatShading side={DoubleSide} toneMapped={false} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, -0.2, 0.362]} rotation={[-0.3, 0, 0]}>
      {jenis === 'senyumTipis' && (
        <mesh rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.055, 0.014, 4, 8, Math.PI]} />
          <Bahan warna={W.mulut} />
        </mesh>
      )}
      {(jenis === 'senyumBuka' || jenis === 'senyumLebar') && (
        // setengah lingkaran terbuka (bagian bawah), lebih lebar saat senang
        <mesh position={[0, 0.012, 0.02]} scale={jenis === 'senyumLebar' ? [1.45, 1.25, 1] : [1.15, 0.95, 1]}>
          <circleGeometry args={[0.06, 10, Math.PI, Math.PI]} />
          <meshStandardMaterial color={W.mulutDalam} flatShading side={DoubleSide} toneMapped={false} />
        </mesh>
      )}
      {jenis === 'miring' && (
        <mesh position={[0.025, 0.005, 0.01]} rotation={[0, 0, 0.28]}>
          <boxGeometry args={[0.1, 0.022, 0.02]} />
          <Bahan warna={W.mulut} />
        </mesh>
      )}
      {jenis === 'gelombang' && (
        <mesh position={[0, 0.005 + Math.sin(t * 9) * 0.002, 0.018]}>
          <tubeGeometry args={[gelombang, 24, 0.013, 4, false]} />
          <Bahan warna={W.mulut} />
        </mesh>
      )}
      {jenis === 'o' && (
        <mesh position={[0, -0.022, 0.026]} scale={[0.85, 1.1 + buka * 0.35, 1]}>
          <circleGeometry args={[0.06, 12]} />
          <meshStandardMaterial color={W.mulutDalam} flatShading side={DoubleSide} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** Tetes keringat untuk ekspresi gugup, turun pelan di pelipis */
const Keringat: React.FC<{t: number}> = ({t}) => {
  const turun = (t * 0.08) % 0.08;
  return (
    <group position={[-0.43, 0.22 - turun, 0.16]} rotation={[0, -0.6, 0.25]}>
      <mesh scale={[1, 1.15, 0.7]}>
        <icosahedronGeometry args={[0.045, 1]} />
        <Polos warna={W.keringat} />
      </mesh>
      <mesh position={[0, 0.058, 0]}>
        <coneGeometry args={[0.03, 0.06, 6]} />
        <Polos warna={W.keringat} />
      </mesh>
    </group>
  );
};

const Wajah: React.FC<{ekspresi: EkspresiPakArif; t: number; bicara: number}> = ({ekspresi, t, bicara}) => {
  const e = EKSPRESI[ekspresi];
  return (
    <>
      {/* alis tebal di atas bingkai. sisi -1 = alis kanan Pak Arif */}
      {([-1, 1] as const).map((s) => {
        const a = s === -1 ? e.alisKanan : e.alisKiri;
        const y = 0.225 + a.naik;
        return (
          <mesh key={s} position={[s * 0.175, y, zDahi(y) - 0.0]} rotation={[-0.3 - a.naik * 2, s * 0.25, s * (-0.06 + a.miring)]}>
            <boxGeometry args={[0.18, 0.048, 0.06]} />
            <Bahan warna={W.rambut} />
          </mesh>
        );
      })}
      {/* hidung kecil */}
      <mesh position={[0, -0.1, 0.425]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.035, 0.06, 4]} />
        <Bahan warna={W.kulitGelap} />
      </mesh>
      <MulutPakArif jenis={e.mulut} t={t} bicara={bicara} />
      {ekspresi === 'gugup' && <Keringat t={t} />}
    </>
  );
};

const Kepala: React.FC<{denyut: number; ekspresi: EkspresiPakArif; t: number; frame: number; bicara: number}> = ({
  denyut,
  ekspresi,
  t,
  frame,
  bicara,
}) => (
  <group>
    <mesh scale={SKALA_KEPALA}>
      <icosahedronGeometry args={[KEPALA_R, 1]} />
      <Bahan warna={W.kulit} />
    </mesh>
    {/* telinga */}
    {([-1, 1] as const).map((s) => (
      <mesh key={s} position={[s * 0.45, -0.03, -0.01]} scale={[0.45, 1, 0.7]}>
        <icosahedronGeometry args={[0.085, 1]} />
        <Bahan warna={W.kulit} />
      </mesh>
    ))}
    <Rambut />
    <Wajah ekspresi={ekspresi} t={t} bicara={bicara} />
    <Kacamata denyut={denyut} jenis={EKSPRESI[ekspresi].lensa} t={t} frame={frame} />
  </group>
);

// ---------- Badan ----------
const Pensil: React.FC = () => (
  // berdiri tegak, ujung runcing ke atas; titik (0,0,0) = tempat digenggam
  <group position={[0, 0.07, 0]}>
    <mesh>
      <cylinderGeometry args={[0.028, 0.028, 0.34, 6]} />
      <Bahan warna={W.pensil} />
    </mesh>
    {/* ujung kayu + grafit */}
    <mesh position={[0, 0.2, 0]}>
      <coneGeometry args={[0.028, 0.06, 6]} />
      <Bahan warna={W.kayu} />
    </mesh>
    <mesh position={[0, 0.24, 0]}>
      <coneGeometry args={[0.01, 0.025, 6]} />
      <Bahan warna={W.rambut} />
    </mesh>
    {/* cincin logam di pangkal */}
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.04, 6]} />
      <Bahan warna={W.logam} />
    </mesh>
  </group>
);

export type PoseTanganKanan = 'dada' | 'turun';

// Sudut sendi (radian). Bahu: ayunan ke depan. Siku: tekukan lengan bawah.
const POSE = {
  turun: {bahuX: 0, bahuY: 0, bahuZ: 0.13, sikuX: 0},
  // pensil setinggi dada, sedikit ke depan dan ke arah tengah badan
  dada: {bahuX: -0.35, bahuY: 0.4, bahuZ: 0.05, sikuX: -1.9},
};

/**
 * sisi -1 = tangan kanan Pak Arif (kiri layar saat menghadap kamera).
 * Lengan punya siku: lengan atas → siku → lengan bawah → tangan.
 */
const Lengan: React.FC<{sisi: 1 | -1; pose: PoseTanganKanan; pegangPensil: boolean; gerak?: number}> = ({
  sisi,
  pose,
  pegangPensil,
  gerak = 0,
}) => {
  const p = POSE[pose];
  const ayun = pegangPensil ? gerak : -gerak * 0.35;
  return (
    <group position={[sisi * 0.35, 1.33, 0]} rotation={[0, -sisi * p.bahuY, 0]}>
      <group rotation={[p.bahuX + ayun * 0.6, 0, sisi * (p.bahuZ + ayun * 0.35)]}>
        {/* lengan atas, kemeja teal */}
        <mesh position={[0, -0.13, 0]}>
          <cylinderGeometry args={[0.1, 0.09, 0.27, 6]} />
          <Bahan warna={W.kemeja} />
        </mesh>
        {/* lipatan lengan yang digulung */}
        <mesh position={[0, -0.28, 0]}>
          <cylinderGeometry args={[0.105, 0.1, 0.07, 6]} />
          <Bahan warna={W.gulungan} />
        </mesh>
        {/* siku */}
        <group position={[0, -0.3, 0]} rotation={[p.sikuX, 0, 0]}>
          <mesh>
            <icosahedronGeometry args={[0.072, 0]} />
            <Bahan warna={W.kulit} />
          </mesh>
          {/* lengan bawah */}
          <mesh position={[0, -0.11, 0]}>
            <cylinderGeometry args={[0.072, 0.066, 0.2, 6]} />
            <Bahan warna={W.kulit} />
          </mesh>
          {/* tangan (kepalan) */}
          <group position={[0, -0.25, 0.01]}>
            <mesh>
              <icosahedronGeometry args={[0.085, 0]} />
              <Bahan warna={W.kulit} />
            </mesh>
            {pegangPensil && (
              // batalkan putaran bahu+siku supaya pensil tegak di dunia,
              // lalu miringkan sedikit ke luar agar jelas terlihat dari depan
              <group rotation={[-(p.bahuX + p.sikuX), 0, 0]}>
                <group rotation={[0.1, 0, -sisi * 0.3]}>
                  <Pensil />
                </group>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

const Badan: React.FC<{napas: number; tanganKanan: PoseTanganKanan; gerakTangan: number}> = ({napas, tanganKanan, gerakTangan}) => (
  <group>
    {/* sepatu hitam: badan sepatu + ujung membulat + sol */}
    {([-1, 1] as const).map((s) => (
      <group key={s} position={[s * 0.13, 0, 0]}>
        <mesh position={[0, 0.07, 0.0]}>
          <boxGeometry args={[0.19, 0.12, 0.24]} />
          <Bahan warna={W.sepatu} />
        </mesh>
        <mesh position={[0, 0.055, 0.12]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.9]}>
          <cylinderGeometry args={[0.07, 0.07, 0.19, 6]} />
          <Bahan warna={W.sepatu} />
        </mesh>
        <mesh position={[0, 0.012, 0.04]}>
          <boxGeometry args={[0.2, 0.024, 0.35]} />
          <Bahan warna={W.sol} />
        </mesh>
      </group>
    ))}
    {/* kaki pendek, celana coklat */}
    {([-1, 1] as const).map((s) => (
      <mesh key={s} position={[s * 0.13, 0.345, 0]}>
        <cylinderGeometry args={[0.11, 0.1, 0.45, 6]} />
        <Bahan warna={W.celana} />
      </mesh>
    ))}
    {/* panggul (badan sedikit pipih dari depan ke belakang) */}
    <mesh position={[0, 0.6, 0]} scale={[1, 1, PIPIH]}>
      <cylinderGeometry args={[0.335, 0.31, 0.16, 8]} />
      <Bahan warna={W.celana} />
    </mesh>
    {/* sabuk + gesper */}
    <mesh position={[0, 0.69, 0]} scale={[1, 1, PIPIH]}>
      <cylinderGeometry args={[0.34, 0.34, 0.045, 8]} />
      <Bahan warna={W.sabuk} />
    </mesh>
    <mesh position={[0, 0.69, 0.34 * PIPIH + 0.006]}>
      <boxGeometry args={[0.07, 0.05, 0.015]} />
      <Bahan warna={W.logam} />
    </mesh>
    {/* badan, kemeja teal (sedikit mengembang saat bernapas) */}
    <group position={[0, 0.71, 0]} scale={[1 + napas * 0.5, 1 + napas, 1 + napas * 0.5]}>
      <mesh position={[0, 0.35, 0]} scale={[1, 1, PIPIH]}>
        <cylinderGeometry args={[0.3, 0.335, 0.7, 8]} />
        <Bahan warna={W.kemeja} />
      </mesh>
      {/* kerah */}
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 0.075, 0.67, 0.215]} rotation={[-0.35, 0, s * -0.55]}>
          <boxGeometry args={[0.15, 0.08, 0.04]} />
          <Bahan warna={W.kemejaGelap} />
        </mesh>
      ))}
      {/* garis kancing + kancing */}
      <mesh position={[0, 0.33, (0.335 - 0.035 * 0.47) * PIPIH + 0.003]}>
        <boxGeometry args={[0.05, 0.62, 0.01]} />
        <Bahan warna={W.kemejaGelap} />
      </mesh>
      {[0.52, 0.36, 0.2].map((y) => (
        <mesh key={y} position={[0, y, (0.335 - 0.035 * (y / 0.7)) * PIPIH + 0.01]}>
          <boxGeometry args={[0.035, 0.035, 0.015]} />
          <Bahan warna={W.kancing} />
        </mesh>
      ))}
      {/* saku dada kiri */}
      <mesh position={[0.15, 0.45, 0.245]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.11, 0.1, 0.02]} />
        <Bahan warna={W.kemejaGelap} />
      </mesh>
    </group>
    {/* leher */}
    <mesh position={[0, 1.47, 0]}>
      <cylinderGeometry args={[0.1, 0.11, 0.16, 6]} />
      <Bahan warna={W.kulitGelap} />
    </mesh>
    <Lengan sisi={-1} pose={tanganKanan} pegangPensil gerak={gerakTangan} />
    <Lengan sisi={1} pose="turun" pegangPensil={false} gerak={gerakTangan} />
  </group>
);

// ---------- Tokoh utuh ----------
export const PakArif: React.FC<PakArifProps> = ({
  ekspresi = 'netral',
  idle = true,
  bayangan = true,
  tanganKanan = 'dada',
  bicara = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // waktu untuk gerak diam; animasi ekspresi (bintang, pusaran, kedip) selalu jalan
  const t = idle ? frame / fps : 0;
  const tEkspresi = frame / fps;

  const sedangBicara = bicara > 0.08 ? 1 : 0;
  const napas = Math.sin(t * 2.4) * 0.015;
  const angguk = Math.sin(t * 2.6 - 0.5) * (0.025 + sedangBicara * 0.035);
  const tengok = Math.sin(t * 1.4) * (0.055 + sedangBicara * 0.045);
  const miringKepala = Math.sin(t * 1.9 + 0.8) * (0.028 + sedangBicara * 0.025);
  const gerakTangan = Math.sin(t * (sedangBicara ? 4.2 : 2.1)) * (0.06 + sedangBicara * 0.12);
  const denyut = (Math.sin(t * 1.6) + 1) / 2;

  return (
    <group>
      {bayangan && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.02]}>
          <circleGeometry args={[0.5, 16]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.13} />
        </mesh>
      )}
      <Badan napas={napas} tanganKanan={tanganKanan} gerakTangan={gerakTangan} />
      <group position={[0, 1.98 + napas * 0.8, 0]} rotation={[angguk, tengok, miringKepala]}>
        <Kepala denyut={denyut} ekspresi={ekspresi} t={tEkspresi} frame={frame} bicara={bicara} />
      </group>
    </group>
  );
};

/** Tinggi total Pak Arif dalam satuan three.js, untuk mengatur kamera */
export const TINGGI_PAK_ARIF = 2.41;
