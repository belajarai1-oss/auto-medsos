// ============================================================
// Murid Kelas 3B · model 3D low poly chibi (versi buatan sendiri)
// ------------------------------------------------------------
// Gaya sama dengan Pak Arif: permukaan bersudut (flat shading), kepala besar,
// badan dan kaki pendek. Ciri tetap mengikuti CLAUDE.md:
//   Dimas  rambut hitam berdiri, kaus kaki kiri melorot, paling aktif
//   Nara   dua kuncir, memeluk buku, menunduk (pemalu)
//   Bima   kacamata bulat kecil, tas kebesaran, tangan terangkat (selalu bertanya)
//   Sasa   rambut pendek, bando kuning, menguap (cepat bosan)
//   umum   16 murid lain (belum punya sifat), 4 varian rambut
// Seragam: kemeja putih, celana/rok merah, kaus kaki putih, sepatu hitam.
//
// Ukuran (satuan three.js): tinggi berdiri ±1,65 (Pak Arif 2,41).
// Titik (0,0,0) = lantai. Menghadap +z.
// Pose "duduk": pas di kursi Bangku Kelas3B (dudukan setinggi 0,44),
// tokoh diletakkan di titik tengah kursi.
// ============================================================
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CanvasTexture, DoubleSide, SRGBColorSpace} from 'three';
import {WARNA} from '../warna';

export type NamaMurid = 'dimas' | 'nara' | 'bima' | 'sasa' | 'umum';
export type PoseMurid = 'berdiri' | 'duduk';
export type EkspresiMurid = 'netral' | 'senang' | 'semangat' | 'malu' | 'tanya' | 'menguap' | 'sedih';
type Tangan = 'turun' | 'angkat' | 'mulut' | 'peluk' | 'meja';

export type MuridProps = {
  nama: NamaMurid;
  pose?: PoseMurid;
  /** Kalau kosong, pakai ekspresi khas tokoh. */
  ekspresi?: EkspresiMurid;
  /** Kalau kosong, pakai gerak tangan khas tokoh. */
  tanganKanan?: Tangan;
  tanganKiri?: Tangan;
  /** Khusus nama "umum": 0-3 (rambut & celana/rok berbeda). */
  varian?: number;
  /** Geser fase gerak diam supaya murid tidak bergerak serempak. */
  fase?: number;
  bayangan?: boolean;
  /** Tulisan di kalung kartu nama (mis. "Dimas" atau "?"). Kosong = tanpa kalung. */
  kartuNama?: string;
};

const C = {
  kulit: WARNA.kulit,
  kulitGelap: '#D9A47A',
  rambut: WARNA.hitam,
  putih: '#F7F4EE',
  putihBayang: '#E3DDD2',
  merah: '#B5403A', // merah seragam SD (bukan Merah Koreksi)
  merahGelap: '#93332E',
  sepatu: WARNA.hitam,
  kaus: '#FFFFFF',
  mata: '#2A2523',
  pipi: '#F0A08A',
  mulut: '#5A3A2E',
  mulutDalam: '#4A2C24',
  kuning: WARNA.kuningPensil,
  teal: WARNA.teal,
  coklat: WARNA.coklatMeja,
  bingkai: WARNA.hitam,
};

const Bahan: React.FC<{w: string; dua?: boolean}> = ({w, dua}) => (
  <meshStandardMaterial color={w} flatShading roughness={0.85} metalness={0} toneMapped={false} side={dua ? DoubleSide : undefined} />
);
const Polos: React.FC<{w: string; opacity?: number}> = ({w, opacity = 1}) => (
  <meshBasicMaterial color={w} toneMapped={false} transparent={opacity < 1} opacity={opacity} side={DoubleSide} />
);

type Data = {
  rok: boolean;
  ekspresi: EkspresiMurid;
  kanan: Tangan;
  kiri: Tangan;
  rambut: 'berdiri' | 'kuncir' | 'rapi' | 'bob' | 'cepol' | 'cepak';
};

const KHAS: Record<Exclude<NamaMurid, 'umum'>, Data> = {
  dimas: {rok: false, ekspresi: 'semangat', kanan: 'angkat', kiri: 'turun', rambut: 'berdiri'},
  nara: {rok: true, ekspresi: 'malu', kanan: 'peluk', kiri: 'peluk', rambut: 'kuncir'},
  bima: {rok: false, ekspresi: 'tanya', kanan: 'angkat', kiri: 'turun', rambut: 'rapi'},
  sasa: {rok: true, ekspresi: 'menguap', kanan: 'mulut', kiri: 'turun', rambut: 'bob'},
};
const VARIAN_UMUM: Data[] = [
  {rok: false, ekspresi: 'netral', kanan: 'turun', kiri: 'turun', rambut: 'rapi'},
  {rok: true, ekspresi: 'senang', kanan: 'turun', kiri: 'turun', rambut: 'cepol'},
  {rok: false, ekspresi: 'senang', kanan: 'turun', kiri: 'turun', rambut: 'cepak'},
  {rok: true, ekspresi: 'netral', kanan: 'turun', kiri: 'turun', rambut: 'bob'},
];

// ---------- Ukuran ----------
const PINGGUL_BERDIRI = 0.45;
const PINGGUL_DUDUK = 0.47;
const KEPALA_R = 0.33;
const KEPALA_Y = 0.86; // dari pinggul
const BAHU_Y = 0.47;
const BAHU_X = 0.235;

// ---------- Kepala ----------
const Mata: React.FC<{x: number; jenis: 'buka' | 'tutup' | 'bawah' | 'besar'}> = ({x, jenis}) => {
  const z = 0.305;
  if (jenis === 'tutup' || jenis === 'bawah') {
    // garis lengkung tipis (mata terpejam / melirik ke bawah)
    return (
      <mesh position={[x, jenis === 'bawah' ? 0.0 : 0.02, z]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.04, 0.011, 4, 8, Math.PI]} />
        <Polos w={C.mata} />
      </mesh>
    );
  }
  const r = jenis === 'besar' ? 0.052 : 0.045;
  return (
    <group position={[x, 0.025, z]}>
      <mesh scale={[0.85, 1.1, 0.5]}>
        <icosahedronGeometry args={[r, 1]} />
        <Bahan w={C.mata} />
      </mesh>
      <mesh position={[0.014, 0.018, r * 0.5]}>
        <circleGeometry args={[0.012, 6]} />
        <Polos w="#FFFFFF" />
      </mesh>
    </group>
  );
};

const Alis: React.FC<{x: number; naik: number; miring: number}> = ({x, naik, miring}) => (
  <mesh position={[x, 0.11 + naik, 0.3]} rotation={[-0.25, 0, miring]}>
    <boxGeometry args={[0.085, 0.022, 0.03]} />
    <Bahan w={C.rambut} />
  </mesh>
);

const Mulut: React.FC<{ekspresi: EkspresiMurid; t: number}> = ({ekspresi, t}) => {
  const z = 0.31;
  if (ekspresi === 'menguap') {
    const buka = 0.75 + Math.sin(t * 1.4) * 0.25;
    return (
      <mesh position={[0, -0.12, z]} scale={[0.8, 1.2 * buka, 1]}>
        <circleGeometry args={[0.06, 10]} />
        <Polos w={C.mulutDalam} />
      </mesh>
    );
  }
  if (ekspresi === 'tanya') {
    return (
      <mesh position={[0, -0.12, z]} scale={[0.7, 0.8, 1]}>
        <circleGeometry args={[0.03, 8]} />
        <Polos w={C.mulutDalam} />
      </mesh>
    );
  }
  if (ekspresi === 'semangat' || ekspresi === 'senang') {
    const lebar = ekspresi === 'semangat' ? 0.075 : 0.06;
    return (
      <group position={[0, -0.1, z]}>
        {/* senyum lebar terbuka: setengah lingkaran */}
        <mesh rotation={[0, 0, Math.PI]}>
          <circleGeometry args={[lebar, 10, 0, Math.PI]} />
          <Polos w={C.mulutDalam} />
        </mesh>
      </group>
    );
  }
  if (ekspresi === 'sedih') {
    return (
      <mesh position={[0, -0.14, z]}>
        <torusGeometry args={[0.04, 0.01, 4, 8, Math.PI]} />
        <Polos w={C.mulut} />
      </mesh>
    );
  }
  // netral / malu: senyum kecil
  const r = ekspresi === 'malu' ? 0.025 : 0.04;
  return (
    <mesh position={[0, -0.1, z]} rotation={[0, 0, Math.PI]}>
      <torusGeometry args={[r, 0.01, 4, 8, Math.PI]} />
      <Polos w={C.mulut} />
    </mesh>
  );
};

const Wajah: React.FC<{ekspresi: EkspresiMurid; t: number}> = ({ekspresi, t}) => {
  const mata =
    ekspresi === 'menguap' ? 'tutup' : ekspresi === 'malu' ? 'bawah' : ekspresi === 'semangat' || ekspresi === 'tanya' ? 'besar' : 'buka';
  const alis = {
    netral: {naik: 0, miring: 0},
    senang: {naik: 0.01, miring: 0},
    semangat: {naik: 0.025, miring: 0.12},
    malu: {naik: -0.005, miring: -0.25},
    tanya: {naik: 0.035, miring: 0.15},
    menguap: {naik: -0.01, miring: -0.1},
    sedih: {naik: 0.01, miring: -0.3},
  }[ekspresi];
  return (
    <>
      {([-1, 1] as const).map((s) => (
        <React.Fragment key={s}>
          <Mata x={s * 0.115} jenis={mata} />
          <Alis x={s * 0.115} naik={alis.naik} miring={s * alis.miring} />
          {/* pipi merona */}
          <mesh position={[s * 0.19, -0.06, 0.265]} rotation={[0, s * 0.5, 0]}>
            <circleGeometry args={[0.04, 8]} />
            <Polos w={C.pipi} opacity={ekspresi === 'malu' ? 0.95 : 0.55} />
          </mesh>
        </React.Fragment>
      ))}
      {/* hidung kecil */}
      <mesh position={[0, -0.04, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.025, 0.04, 4]} />
        <Bahan w={C.kulitGelap} />
      </mesh>
      <Mulut ekspresi={ekspresi} t={t} />
    </>
  );
};

/** Tudung rambut: potongan bola bagian atas, sedikit lebih besar dari kepala.
 *  Bagian yang turun ke samping/belakang dibuka di depan supaya wajah tidak tertutup. */
const Tudung: React.FC<{turun?: number; r?: number}> = ({turun = 1.35, r = KEPALA_R * 1.07}) => {
  const atas = Math.min(turun, 0.95);
  const celah = 2.0; // lebar bukaan wajah (radian)
  return (
    <group position={[0, 0.01, -0.02]} scale={[1.06, 1, 1]}>
      <mesh>
        <sphereGeometry args={[r, 9, 4, 0, Math.PI * 2, 0, atas]} />
        <Bahan w={C.rambut} dua />
      </mesh>
      {turun > atas && (
        <mesh>
          <sphereGeometry args={[r, 9, 6, Math.PI / 2 + celah / 2, Math.PI * 2 - celah, atas - 0.02, turun - atas + 0.02]} />
          <Bahan w={C.rambut} dua />
        </mesh>
      )}
    </group>
  );
};

/** Poni depan supaya rambut tidak seperti helm */
const Poni: React.FC<{y?: number}> = ({y = 0.2}) => (
  <mesh position={[0, y, 0.22]} rotation={[0.55, 0, 0]} scale={[1, 0.45, 0.5]}>
    <icosahedronGeometry args={[0.24, 0]} />
    <Bahan w={C.rambut} />
  </mesh>
);

const Rambut: React.FC<{jenis: Data['rambut']}> = ({jenis}) => {
  switch (jenis) {
    case 'berdiri': // Dimas: jabrik ke atas
      return (
        <group>
          <Tudung turun={1.15} />
          {[
            [0, 0.36, 0.02, 0, 0],
            [0.13, 0.33, 0.05, 0, -0.45],
            [-0.13, 0.33, 0.05, 0, 0.45],
            [0.22, 0.25, -0.02, 0, -0.8],
            [-0.22, 0.25, -0.02, 0, 0.8],
            [0.07, 0.32, -0.15, -0.4, -0.3],
            [-0.07, 0.32, -0.15, -0.4, 0.3],
            [0, 0.3, 0.17, 0.45, 0],
          ].map(([x, y, z, rx, rz], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[rx, 0, rz]}>
              <coneGeometry args={[0.085, 0.24, 4]} />
              <Bahan w={C.rambut} />
            </mesh>
          ))}
        </group>
      );
    case 'kuncir': // Nara: dua kuncir + ikat rambut
      return (
        <group>
          <Tudung turun={1.5} />
          <Poni />
          {([-1, 1] as const).map((s) => (
            <group key={s} position={[s * 0.36, -0.02, -0.04]} rotation={[0, 0, s * -0.35]}>
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.05, 6]} />
                <Bahan w={C.merah} />
              </mesh>
              <mesh position={[s * 0.03, -0.1, 0]} scale={[0.8, 1.35, 0.8]}>
                <icosahedronGeometry args={[0.1, 0]} />
                <Bahan w={C.rambut} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case 'rapi': // Bima & umum: rambut pendek rapi, belah samping
      return (
        <group>
          <Tudung turun={1.25} />
          <mesh position={[0.06, 0.24, 0.2]} rotation={[0.6, 0, -0.2]} scale={[1, 0.35, 0.45]}>
            <icosahedronGeometry args={[0.2, 0]} />
            <Bahan w={C.rambut} />
          </mesh>
        </group>
      );
    case 'bob': // Sasa: rambut pendek sebahu
      return (
        <group>
          <Tudung turun={1.75} r={KEPALA_R * 1.1} />
          <Poni y={0.21} />
        </group>
      );
    case 'cepol': // murid perempuan: cepol di atas
      return (
        <group>
          <Tudung turun={1.45} />
          <Poni />
          <mesh position={[0, 0.36, -0.08]}>
            <icosahedronGeometry args={[0.11, 0]} />
            <Bahan w={C.rambut} />
          </mesh>
        </group>
      );
    case 'cepak':
    default:
      return <Tudung turun={1.05} />;
  }
};

const Kepala: React.FC<{data: Data; nama: NamaMurid; ekspresi: EkspresiMurid; t: number}> = ({data, nama, ekspresi, t}) => (
  <group>
    <mesh scale={[1.05, 1, 1]}>
      <icosahedronGeometry args={[KEPALA_R, 1]} />
      <Bahan w={C.kulit} />
    </mesh>
    {([-1, 1] as const).map((s) => (
      <mesh key={s} position={[s * 0.34, -0.03, 0]} scale={[0.45, 1, 0.7]}>
        <icosahedronGeometry args={[0.065, 1]} />
        <Bahan w={C.kulit} />
      </mesh>
    ))}
    <Rambut jenis={data.rambut} />
    <Wajah ekspresi={ekspresi} t={t} />
    {nama === 'bima' && (
      // kacamata bulat kecil (mata tetap terlihat, beda dengan Pak Arif)
      <group position={[0, 0.025, 0.315]}>
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[s * 0.115, 0, 0]}>
            <torusGeometry args={[0.068, 0.012, 4, 12]} />
            <Bahan w={C.bingkai} />
          </mesh>
        ))}
        <mesh>
          <boxGeometry args={[0.06, 0.014, 0.014]} />
          <Bahan w={C.bingkai} />
        </mesh>
      </group>
    )}
    {nama === 'sasa' && (
      // bando kuning melengkung di atas kepala
      <mesh position={[0, 0.03, 0.02]} rotation={[-0.35, 0, 0]} scale={[1.08, 1.05, 1]}>
        <torusGeometry args={[0.36, 0.028, 4, 14, Math.PI]} />
        <Bahan w={C.kuning} />
      </mesh>
    )}
  </group>
);

// ---------- Kalung kartu nama ----------
const useTeksKartu = (teks: string) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 168;
    const g = c.getContext('2d')!;
    const dikenal = teks !== '?';
    g.fillStyle = dikenal ? WARNA.kremKertas : '#ECE6D9';
    g.fillRect(0, 0, c.width, c.height);
    // pita warna di atas kartu + lubang tali
    g.fillStyle = dikenal ? WARNA.teal : '#B9B1A3';
    g.fillRect(0, 0, c.width, 38);
    g.fillStyle = '#FFFFFF';
    g.fillRect(c.width / 2 - 22, 12, 44, 12);
    g.strokeStyle = dikenal ? WARNA.kuningPensil : '#CFC7B8';
    g.lineWidth = 8;
    g.strokeRect(4, 4, c.width - 8, c.height - 8);
    g.fillStyle = dikenal ? WARNA.hijauPapan : '#A39B8C';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `800 ${dikenal ? 64 : 80}px Nunito, Fredoka, sans-serif`;
    g.fillText(teks, c.width / 2, 104);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [teks]);

/** Tali dari leher turun ke dada + kartu nama yang sedikit berayun. y = 0 di pinggul. */
const KalungNama: React.FC<{teks: string; depan: number; ayun: number}> = ({teks, depan, ayun}) => {
  const tekstur = useTeksKartu(teks);
  const yKartu = 0.34;
  return (
    <group>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 0.065, 0.47, depan - 0.035]} rotation={[-0.32, 0, s * -0.32]}>
          <boxGeometry args={[0.022, 0.24, 0.008]} />
          <Bahan w={C.teal} />
        </mesh>
      ))}
      <group position={[0, yKartu, depan]} rotation={[-0.08, 0, ayun * 0.04]}>
        <mesh>
          <planeGeometry args={[0.2, 0.131]} />
          <meshBasicMaterial map={tekstur} toneMapped={false} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- Badan ----------
const POSE_TANGAN: Record<Tangan, {bahuX: number; bahuZ: number; sikuX: number; bahuY?: number}> = {
  turun: {bahuX: 0, bahuZ: 0.12, sikuX: 0},
  angkat: {bahuX: -2.75, bahuZ: 0.55, sikuX: -0.15},
  mulut: {bahuX: -0.45, bahuZ: 0.05, sikuX: -2.35, bahuY: 0.55},
  peluk: {bahuX: -0.55, bahuZ: 0.02, sikuX: -1.55, bahuY: 0.45},
  meja: {bahuX: -0.95, bahuZ: 0.05, sikuX: -0.55, bahuY: 0.15},
};

const Lengan: React.FC<{sisi: 1 | -1; jenis: Tangan; ayun: number}> = ({sisi, jenis, ayun}) => {
  const p = POSE_TANGAN[jenis];
  const goyang = jenis === 'angkat' ? ayun * 0.12 : 0;
  return (
    <group position={[sisi * BAHU_X, BAHU_Y, 0]} rotation={[0, -sisi * (p.bahuY ?? 0), 0]}>
      <group rotation={[p.bahuX, 0, sisi * (p.bahuZ + goyang)]}>
        {/* lengan baju pendek putih */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.075, 0.07, 0.13, 6]} />
          <Bahan w={C.putih} />
        </mesh>
        <mesh position={[0, -0.155, 0]}>
          <cylinderGeometry args={[0.048, 0.046, 0.07, 6]} />
          <Bahan w={C.kulit} />
        </mesh>
        <group position={[0, -0.19, 0]} rotation={[p.sikuX, 0, 0]}>
          <mesh position={[0, -0.075, 0]}>
            <cylinderGeometry args={[0.045, 0.042, 0.15, 6]} />
            <Bahan w={C.kulit} />
          </mesh>
          <mesh position={[0, -0.17, 0]}>
            <icosahedronGeometry args={[0.058, 0]} />
            <Bahan w={C.kulit} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** Bagian pinggul ke atas. y = 0 di pinggul. */
const BadanAtas: React.FC<{
  data: Data;
  nama: NamaMurid;
  napas: number;
  ayun: number;
  kanan: Tangan;
  kiri: Tangan;
  kartuNama?: string;
}> = ({data, nama, napas, ayun, kanan, kiri, kartuNama}) => (
  <group>
    {/* celana pendek / rok merah */}
    {data.rok ? (
      <mesh position={[0, 0.07, 0]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.2, 0.29, 0.22, 8]} />
        <Bahan w={C.merah} />
      </mesh>
    ) : (
      <mesh position={[0, 0.07, 0]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.215, 0.235, 0.18, 8]} />
        <Bahan w={C.merah} />
      </mesh>
    )}
    {/* kemeja putih */}
    <group position={[0, 0.15, 0]} scale={[1 + napas * 0.5, 1 + napas, 1 + napas * 0.5]}>
      <mesh position={[0, 0.17, 0]} scale={[1, 1, 0.82]}>
        <cylinderGeometry args={[0.19, 0.225, 0.36, 8]} />
        <Bahan w={C.putih} />
      </mesh>
      {/* kerah */}
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 0.05, 0.34, 0.12]} rotation={[-0.4, 0, s * -0.55]}>
          <boxGeometry args={[0.1, 0.05, 0.03]} />
          <Bahan w={C.putihBayang} />
        </mesh>
      ))}
      {/* saku + lambang kecil */}
      <mesh position={[0.1, 0.22, 0.17]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[0.07, 0.065, 0.012]} />
        <Bahan w={C.putihBayang} />
      </mesh>
    </group>
    {/* tas kebesaran Bima: ransel di punggung + tali di bahu */}
    {nama === 'bima' && (
      <group>
        <mesh position={[0, 0.33, -0.25]}>
          <boxGeometry args={[0.46, 0.5, 0.22]} />
          <Bahan w={C.kuning} />
        </mesh>
        <mesh position={[0, 0.22, -0.37]}>
          <boxGeometry args={[0.32, 0.2, 0.06]} />
          <Bahan w="#D99A2B" />
        </mesh>
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[s * 0.12, 0.33, 0.165]} rotation={[-0.05, 0, 0]}>
            <boxGeometry args={[0.055, 0.36, 0.02]} />
            <Bahan w={C.kuning} />
          </mesh>
        ))}
      </group>
    )}
    {/* buku yang dipeluk Nara */}
    {kanan === 'peluk' && (
      <mesh position={[0, 0.36, 0.2]} rotation={[0.15, 0, 0.08]}>
        <boxGeometry args={[0.26, 0.32, 0.05]} />
        <Bahan w={C.teal} />
      </mesh>
    )}
    {kartuNama ? <KalungNama teks={kartuNama} depan={kanan === 'peluk' ? 0.25 : 0.2} ayun={ayun} /> : null}
    {/* leher */}
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.065, 0.07, 0.08, 6]} />
      <Bahan w={C.kulitGelap} />
    </mesh>
    <Lengan sisi={-1} jenis={kanan} ayun={ayun} />
    <Lengan sisi={1} jenis={kiri} ayun={ayun} />
  </group>
);

const Kaki: React.FC<{pose: PoseMurid; nama: NamaMurid}> = ({pose, nama}) => (
  <>
    {([-1, 1] as const).map((s) => {
      // Dimas: kaus kaki kiri (sisi +1) melorot
      const melorot = nama === 'dimas' && s === 1;
      const x = s * 0.1;
      if (pose === 'duduk') {
        return (
          <group key={s}>
            {/* paha mendatar ke depan */}
            <mesh position={[x, PINGGUL_DUDUK, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.065, 0.26, 6]} />
              <Bahan w={C.kulit} />
            </mesh>
            {/* betis tegak */}
            <mesh position={[x, 0.27, 0.25]}>
              <cylinderGeometry args={[0.058, 0.052, 0.3, 6]} />
              <Bahan w={C.kulit} />
            </mesh>
            <mesh position={[x, melorot ? 0.07 : 0.1, 0.25]}>
              <cylinderGeometry args={[melorot ? 0.065 : 0.056, 0.058, melorot ? 0.05 : 0.11, 6]} />
              <Bahan w={C.kaus} />
            </mesh>
            <mesh position={[x, 0.04, 0.29]}>
              <boxGeometry args={[0.13, 0.08, 0.2]} />
              <Bahan w={C.sepatu} />
            </mesh>
          </group>
        );
      }
      return (
        <group key={s}>
          <mesh position={[x, 0.29, 0]}>
            <cylinderGeometry args={[0.065, 0.055, 0.34, 6]} />
            <Bahan w={C.kulit} />
          </mesh>
          <mesh position={[x, melorot ? 0.09 : 0.13, 0]}>
            <cylinderGeometry args={[melorot ? 0.068 : 0.058, 0.06, melorot ? 0.05 : 0.12, 6]} />
            <Bahan w={C.kaus} />
          </mesh>
          <mesh position={[x, 0.045, 0.03]}>
            <boxGeometry args={[0.13, 0.09, 0.21]} />
            <Bahan w={C.sepatu} />
          </mesh>
        </group>
      );
    })}
  </>
);

// ---------- Tokoh utuh ----------
export const Murid: React.FC<MuridProps> = ({
  nama,
  pose = 'berdiri',
  ekspresi,
  tanganKanan,
  tanganKiri,
  varian = 0,
  fase = 0,
  bayangan = true,
  kartuNama,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps + fase;
  const data = nama === 'umum' ? VARIAN_UMUM[((varian % 4) + 4) % 4] : KHAS[nama];
  const eks = ekspresi ?? data.ekspresi;
  // saat duduk, tangan khas "turun" diganti bertumpu di meja
  const duduk = pose === 'duduk';
  const kanan = tanganKanan ?? (duduk && data.kanan === 'turun' ? 'meja' : data.kanan);
  const kiri = tanganKiri ?? (duduk && data.kiri === 'turun' ? 'meja' : data.kiri);

  const napas = Math.sin(t * 2.4) * 0.012;
  const ayun = Math.sin(t * 5);
  // Dimas tidak bisa diam: sedikit melompat-lompat saat berdiri
  const lompat = nama === 'dimas' && !duduk ? Math.abs(Math.sin(t * 4.5)) * 0.04 : 0;
  const pinggul = (duduk ? PINGGUL_DUDUK : PINGGUL_BERDIRI) + lompat;
  // Nara menunduk, Sasa memiringkan kepala saat menguap
  const tunduk = eks === 'malu' ? 0.28 : 0;
  const miring = eks === 'menguap' ? Math.sin(t * 1.4) * 0.08 + 0.1 : 0;
  const angguk = Math.sin(t * 2.4 - 0.6) * 0.015;

  return (
    <group>
      {bayangan && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, duduk ? 0.12 : 0.02]}>
          <circleGeometry args={[0.33, 14]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.12} />
        </mesh>
      )}
      <Kaki pose={pose} nama={nama} />
      <group position={[0, pinggul, 0]}>
        <BadanAtas data={data} nama={nama} napas={napas} ayun={ayun} kanan={kanan} kiri={kiri} kartuNama={kartuNama} />
        <group position={[0, KEPALA_Y + napas * 0.6, 0]} rotation={[tunduk + angguk, 0, miring]}>
          <Kepala data={data} nama={nama} ekspresi={eks} t={t} />
        </group>
      </group>
    </group>
  );
};

/** Tinggi murid berdiri (satuan three.js), untuk mengatur kamera */
export const TINGGI_MURID = 1.65;
