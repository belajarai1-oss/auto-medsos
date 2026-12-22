// ============================================================
// Latar 3D Kelas 3 · kondisi "hampa" (awal Musim 1)
// ------------------------------------------------------------
// Satu latar dipakai ulang di semua video. Isinya bertambah sesuai
// usulan teman semeja, jadi tambahkan dekorasi baru lewat props,
// jangan membuat latar baru dari nol.
//
// Tata ruang (satuan three.js, lantai y = 0):
//   papan tulis di dinding depan (z = -5), murid menghadap ke sana (-z)
//   jendela di dinding kiri (x = -4), pintu di dinding kanan (x = 4)
//   Kondisi awal: baru papan tulis, kipas, meja guru, dan bangku.
//   Rak buku, papan aturan, jam, dll. ditambahkan nanti dari usulan teman semeja.
//   Pak Arif biasanya berdiri di TITIK_GURU, depan papan tulis
// ============================================================
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig, random} from 'remotion';
import {CanvasTexture, DoubleSide, SRGBColorSpace} from 'three';
import {WARNA} from '../warna';
import {Murid, MuridProps} from '../karakter/Murid';

export const TITIK_GURU: [number, number, number] = [-0.7, 0, -3.3];
export const TITIK_MEJA_GURU: [number, number, number] = [1.7, 0, -3.5];

const L = {
  lebar: 8,
  depan: -5,
  belakang: 7,
  tinggi: 3.6,
};

const K = {
  dinding: '#F3E8D0',
  dindingBawah: '#7FA89C',
  lantai: '#E6D6B8',
  lantaiGaris: '#D8C49F',
  plafon: '#F7EFDD',
  kayu: WARNA.coklatMeja,
  kayuMuda: '#B07C52',
  kayuTua: '#6E4630',
  besi: '#5E625F',
  langit: '#CFE6E0',
  lapangan: '#9CC08A',
  cahaya: '#FFF4D6',
  debu: '#FFF8E6',
  pintu: WARNA.hijauPapan,
  gabus: '#C99C6B',
  paku: '#8E8A82',
};

const Bahan: React.FC<{warna: string; duaSisi?: boolean}> = ({warna, duaSisi}) => (
  <meshStandardMaterial
    color={warna}
    flatShading
    roughness={0.9}
    metalness={0}
    toneMapped={false}
    side={duaSisi ? DoubleSide : undefined}
  />
);

const Kotak: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  w: string;
  r?: [number, number, number];
}> = ({p, s, w, r}) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <Bahan warna={w} />
  </mesh>
);

// ---------- Tulisan di benda (papan nama, papan kas) ----------
const useTeksTekstur = (
  baris: string[],
  opsi: {lebar: number; tinggi: number; latar: string; warna: string; ukuran: number; garis?: string},
) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = opsi.lebar;
    c.height = opsi.tinggi;
    const g = c.getContext('2d')!;
    g.fillStyle = opsi.latar;
    g.fillRect(0, 0, c.width, c.height);
    if (opsi.garis) {
      g.strokeStyle = opsi.garis;
      g.lineWidth = Math.max(4, c.height * 0.04);
      g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, c.width - g.lineWidth, c.height - g.lineWidth);
    }
    g.fillStyle = opsi.warna;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const jarak = c.height / (baris.length + 1);
    baris.forEach((b, i) => {
      g.font = `800 ${i === 0 ? opsi.ukuran : opsi.ukuran * 1.25}px Nunito, Fredoka, sans-serif`;
      g.fillText(b, c.width / 2, jarak * (i + 1));
    });
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baris.join('|')]);

// ---------- Bangku murid ----------
// 20 murid: 4 kolom x 5 baris. Baru 4 yang punya nama, sisanya "?".
export const NAMA_MURID: Record<string, string> = {
  '1-0': 'Dimas',
  '2-0': 'Nara',
  '0-1': 'Bima',
  '3-1': 'Sasa',
};
const KOLOM_X = [-2.55, -0.85, 0.85, 2.55];
const BARIS_Z = [-1.4, -0.05, 1.3, 2.65, 4.0];

const PapanNama: React.FC<{nama: string}> = ({nama}) => {
  const dikenal = nama !== '?';
  const tekstur = useTeksTekstur([nama], {
    lebar: 256,
    tinggi: 112,
    latar: dikenal ? WARNA.kremKertas : '#E8E1D2',
    warna: dikenal ? WARNA.hijauPapan : '#A39B8C',
    ukuran: dikenal ? 58 : 76,
    garis: dikenal ? WARNA.kuningPensil : undefined,
  });
  // papan lipat berdiri (tenda), tulisan terbaca dari depan dan belakang
  return (
    <group position={[0, 0.79, -0.12]}>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 0, s * 0.03]} rotation={[s * -0.35, s === 1 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[0.42, 0.18]} />
          <meshBasicMaterial map={tekstur} toneMapped={false} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

export const Bangku: React.FC<{nama: string; papanNama?: boolean}> = ({nama, papanNama = true}) => (
  <group>
    {/* meja: daun meja + 4 kaki besi */}
    <Kotak p={[0, 0.68, 0]} s={[0.82, 0.05, 0.52]} w={K.kayuMuda} />
    <Kotak p={[0, 0.6, -0.02]} s={[0.76, 0.1, 0.44]} w={K.kayu} />
    {([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([x, z]) => (
      <Kotak key={`${x}${z}`} p={[x * 0.36, 0.33, z * 0.21]} s={[0.035, 0.66, 0.035]} w={K.besi} />
    ))}
    {/* kursi di belakang meja (murid menghadap -z) */}
    <group position={[0, 0, 0.5]}>
      <Kotak p={[0, 0.42, 0]} s={[0.4, 0.04, 0.36]} w={K.kayuMuda} />
      <Kotak p={[0, 0.66, 0.17]} s={[0.4, 0.3, 0.035]} w={K.kayuMuda} />
      {([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([x, z]) => (
        <Kotak key={`${x}${z}`} p={[x * 0.17, 0.21, z * 0.15]} s={[0.03, 0.42, 0.03]} w={K.besi} />
      ))}
    </group>
    {papanNama && <PapanNama nama={nama} />}
  </group>
);

// ---------- Ruangan ----------
const Ruangan: React.FC = () => {
  const panjang = L.belakang - L.depan;
  const tengahZ = (L.belakang + L.depan) / 2;
  return (
    <group>
      {/* lantai + garis ubin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, tengahZ]}>
        <planeGeometry args={[L.lebar, panjang]} />
        <Bahan warna={K.lantai} />
      </mesh>
      {Array.from({length: 7}).map((_, i) => (
        <Kotak key={`x${i}`} p={[-3 + i, 0.002, tengahZ]} s={[0.015, 0.002, panjang]} w={K.lantaiGaris} />
      ))}
      {Array.from({length: 11}).map((_, i) => (
        <Kotak key={`z${i}`} p={[0, 0.002, L.depan + 1 + i]} s={[L.lebar, 0.002, 0.015]} w={K.lantaiGaris} />
      ))}
      {/* plafon */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, L.tinggi, tengahZ]}>
        <planeGeometry args={[L.lebar, panjang]} />
        {/* plafon tidak terkena cahaya dari atas, jadi warnanya dikunci supaya tidak abu-abu */}
        <meshBasicMaterial color={K.plafon} toneMapped={false} />
      </mesh>
      {/* dinding depan, kanan, belakang (kiri dibangun bersama jendela) */}
      <mesh position={[0, L.tinggi / 2, L.depan]}>
        <planeGeometry args={[L.lebar, L.tinggi]} />
        <Bahan warna={K.dinding} />
      </mesh>
      <mesh position={[L.lebar / 2, L.tinggi / 2, tengahZ]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[panjang, L.tinggi]} />
        <Bahan warna={K.dinding} />
      </mesh>
      <mesh position={[0, L.tinggi / 2, L.belakang]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[L.lebar, L.tinggi]} />
        <Bahan warna={K.dinding} />
      </mesh>
      {/* cat dinding bagian bawah (hijau muda) */}
      <Kotak p={[0, 0.45, L.depan + 0.01]} s={[L.lebar, 0.9, 0.02]} w={K.dindingBawah} />
      <Kotak p={[L.lebar / 2 - 0.01, 0.45, tengahZ]} s={[0.02, 0.9, panjang]} w={K.dindingBawah} />
      <Kotak p={[0, 0.45, L.belakang - 0.01]} s={[L.lebar, 0.9, 0.02]} w={K.dindingBawah} />
    </group>
  );
};

// ---------- Dinding kiri: tiga jendela besar + berkas cahaya ----------
const JENDELA_Z = [-2.6, 0.9, 4.4];

const DindingJendela: React.FC = () => {
  const x = -L.lebar / 2;
  const panjang = L.belakang - L.depan;
  const tengahZ = (L.belakang + L.depan) / 2;
  const lebarJ = 2.0;
  const bawahJ = 1.0;
  const atasJ = 3.0;
  // dinding disusun dari potongan di antara jendela
  const potongan: [number, number][] = [];
  let z0 = L.depan;
  for (const jz of JENDELA_Z) {
    potongan.push([z0, jz - lebarJ / 2]);
    z0 = jz + lebarJ / 2;
  }
  potongan.push([z0, L.belakang]);
  return (
    <group>
      {potongan.map(([a, b]) => (
        <mesh key={a} position={[x, L.tinggi / 2, (a + b) / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[b - a, L.tinggi]} />
          <Bahan warna={K.dinding} />
        </mesh>
      ))}
      {JENDELA_Z.map((jz) => (
        <group key={jz}>
          {/* dinding di bawah dan di atas jendela */}
          <mesh position={[x, bawahJ / 2, jz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[lebarJ, bawahJ]} />
            <Bahan warna={K.dindingBawah} />
          </mesh>
          <mesh position={[x, (atasJ + L.tinggi) / 2, jz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[lebarJ, L.tinggi - atasJ]} />
            <Bahan warna={K.dinding} />
          </mesh>
          {/* pemandangan luar: langit + lapangan */}
          <mesh position={[x - 0.6, 2.3, jz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[lebarJ + 1, 2.2]} />
            <meshBasicMaterial color={K.langit} toneMapped={false} />
          </mesh>
          <mesh position={[x - 0.55, 1.05, jz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[lebarJ + 1, 0.5]} />
            <meshBasicMaterial color={K.lapangan} toneMapped={false} />
          </mesh>
          {/* kusen hijau + palang tengah */}
          <Kotak p={[x + 0.02, atasJ, jz]} s={[0.1, 0.09, lebarJ + 0.09]} w={WARNA.hijauPapan} />
          <Kotak p={[x + 0.02, bawahJ, jz]} s={[0.16, 0.09, lebarJ + 0.09]} w={WARNA.hijauPapan} />
          {[-1, 0, 1].map((s) => (
            <Kotak key={s} p={[x + 0.02, (atasJ + bawahJ) / 2, jz + (s * lebarJ) / 2]} s={[0.1, atasJ - bawahJ, 0.08]} w={WARNA.hijauPapan} />
          ))}
          <Kotak p={[x + 0.02, 2.2, jz]} s={[0.08, 0.06, lebarJ]} w={WARNA.hijauPapan} />
          {/* berkas cahaya masuk ke lantai */}
          <mesh position={[x + 1.25, 1.35, jz + 0.2]} rotation={[0, 0, -0.95]}>
            <planeGeometry args={[3.3, 1.8]} />
            <meshBasicMaterial color={K.cahaya} transparent opacity={0.16} depthWrite={false} toneMapped={false} side={DoubleSide} />
          </mesh>
          {/* bercak cahaya di lantai */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x + 2.1, 0.006, jz + 0.2]}>
            <planeGeometry args={[1.5, 1.8]} />
            <meshBasicMaterial color={K.cahaya} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- Debu kapur melayang di berkas cahaya ----------
const DebuKapur: React.FC<{t: number}> = ({t}) => (
  <group>
    {Array.from({length: 36}).map((_, i) => {
      const jz = JENDELA_Z[i % 3];
      const bx = -3.4 + random(`dx${i}`) * 2.4;
      const by = 0.4 + random(`dy${i}`) * 2.4;
      const bz = jz - 0.8 + random(`dz${i}`) * 1.8;
      const kec = 0.04 + random(`dk${i}`) * 0.05;
      const y = ((by + t * kec) % 2.8) + 0.3;
      return (
        <mesh key={i} position={[bx + Math.sin(t * 0.6 + i) * 0.06, y, bz + Math.cos(t * 0.5 + i) * 0.05]}>
          <icosahedronGeometry args={[0.012 + random(`ds${i}`) * 0.012, 0]} />
          <meshBasicMaterial color={K.debu} transparent opacity={0.25 + random(`do${i}`) * 0.2} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

// ---------- Dinding depan: papan tulis dengan tulisan kapur dinamis ----------
const useTeksturPapan = (baris?: string[], sempit = false) =>
  useMemo(() => {
    if (!baris || baris.length === 0) return null;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 360;
    const g = c.getContext('2d')!;
    g.fillStyle = WARNA.hijauPapan;
    g.fillRect(0, 0, c.width, c.height);

    // Tekstur bekas hapusan kapur halus
    g.fillStyle = 'rgba(255, 250, 235, 0.05)';
    g.fillRect(60, 40, 360, 120);
    g.fillRect(540, 170, 380, 110);

    // Di bingkai vertikal 9:16 (sempit=true), area papan yang tampak berada di sisi kiri-tengah
    // tepat di atas/samping kepala guru (x ~ 340, lebar aman 360px) agar tidak terpotong tepi layar!
    const pusatX = sempit ? 350 : c.width / 2;
    const maxLebar = sempit ? 380 : c.width - 90;

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const jumlah = baris.length;
    const ukuranDasar = sempit ? (jumlah === 1 ? 54 : 40) : jumlah === 1 ? 82 : jumlah === 2 ? 64 : 50;
    const awalY = sempit ? 42 : 0;
    const tinggiArea = sempit ? 155 : c.height;
    const jarak = tinggiArea / (jumlah + 1);

    baris.forEach((raw, idx) => {
      const sorot = raw.includes('**');
      const teks = raw.replace(/\*\*/g, '');
      const ukuran = idx === 0 && jumlah > 1 ? Math.round(ukuranDasar * 0.88) : sorot ? Math.round(ukuranDasar * 1.12) : ukuranDasar;
      g.font = `700 ${ukuran}px Fredoka, Nunito, sans-serif`;
      g.fillStyle = sorot ? WARNA.kuningPensil : '#FBF5E9';
      g.shadowColor = 'rgba(0,0,0,0.28)';
      g.shadowBlur = 4;
      g.fillText(teks, pusatX, awalY + jarak * (idx + 1), maxLebar);
    });

    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baris?.join('|') ?? '', sempit]);

const PapanTulis: React.FC<{teks?: string[]; sempit?: boolean}> = ({teks, sempit = false}) => {
  const teksturPapan = useTeksturPapan(teks, sempit);
  return (
    <group position={[0, 0, L.depan + 0.03]}>
      <Kotak p={[0, 1.95, 0]} s={[4.3, 1.55, 0.06]} w={K.kayuTua} />
      <Kotak p={[0, 1.95, 0.035]} s={[4.1, 1.37, 0.02]} w={WARNA.hijauPapan} />
      {teksturPapan ? (
        <mesh position={[0, 1.95, 0.05]}>
          <planeGeometry args={[4.02, 1.32]} />
          <meshBasicMaterial map={teksturPapan} toneMapped={false} />
        </mesh>
      ) : (
        <mesh position={[-0.8, 2.1, 0.048]} rotation={[0, 0, 0.1]}>
          <planeGeometry args={[1.4, 0.35]} />
          <meshBasicMaterial color="#3A6A5F" transparent opacity={0.55} toneMapped={false} />
        </mesh>
      )}
      {/* tempat kapur + kapur + penghapus */}
      <Kotak p={[0, 1.22, 0.08]} s={[4.1, 0.04, 0.14]} w={K.kayuTua} />
      <Kotak p={[1.2, 1.26, 0.09]} s={[0.12, 0.03, 0.03]} w={WARNA.kremKertas} />
      <Kotak p={[1.45, 1.27, 0.09]} s={[0.22, 0.06, 0.08]} w="#4B4B4B" />
    </group>
  );
};

// ---------- Meja guru (masih kosong: hanya satu gelas pensil) ----------
const MejaGuru: React.FC = () => (
  <group position={TITIK_MEJA_GURU} rotation={[0, -0.15, 0]}>
    <Kotak p={[0, 0.76, 0]} s={[1.5, 0.07, 0.75]} w={K.kayu} />
    <Kotak p={[0, 0.4, 0.33]} s={[1.44, 0.66, 0.05]} w={K.kayuTua} />
    <Kotak p={[-0.7, 0.38, 0]} s={[0.06, 0.74, 0.7]} w={K.kayuTua} />
    <Kotak p={[0.7, 0.38, 0]} s={[0.06, 0.74, 0.7]} w={K.kayuTua} />
    {/* gelas pensil */}
    <mesh position={[0.45, 0.87, -0.1]}>
      <cylinderGeometry args={[0.06, 0.055, 0.15, 6]} />
      <Bahan warna={WARNA.kremKertas} />
    </mesh>
    <Kotak p={[0.47, 0.98, -0.1]} s={[0.022, 0.18, 0.022]} w={WARNA.kuningPensil} r={[0, 0, 0.12]} />
    {/* kursi guru */}
    <group position={[0.1, 0, -0.65]}>
      <Kotak p={[0, 0.48, 0]} s={[0.48, 0.05, 0.44]} w={K.kayuMuda} />
      <Kotak p={[0, 0.78, -0.2]} s={[0.48, 0.55, 0.04]} w={K.kayuMuda} />
      {([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([x, z]) => (
        <Kotak key={`${x}${z}`} p={[x * 0.2, 0.24, z * 0.18]} s={[0.035, 0.48, 0.035]} w={K.kayuTua} />
      ))}
    </group>
  </group>
);

// ---------- Dinding kanan: pintu saja (dinding masih kosong) ----------
const DindingKanan: React.FC = () => {
  const x = L.lebar / 2 - 0.03;
  return (
    <group>
      {/* pintu hijau */}
      <group position={[x, 0, -3.9]} rotation={[0, -Math.PI / 2, 0]}>
        <Kotak p={[0, 1.1, 0]} s={[1.05, 2.2, 0.05]} w={K.pintu} />
        <Kotak p={[0, 1.1, -0.01]} s={[1.2, 2.32, 0.03]} w={K.kayuTua} />
        <Kotak p={[0.38, 1.05, 0.04]} s={[0.12, 0.04, 0.04]} w={K.paku} />
      </group>
    </group>
  );
};

// ---------- Pojok belakang: rak buku kosong berdebu ----------
const RakKosong: React.FC = () => (
  <group position={[-3.45, 0, 6.2]} rotation={[0, Math.PI / 2, 0]}>
    <Kotak p={[0, 0.9, 0]} s={[1.4, 1.8, 0.04]} w={K.kayuTua} />
    <Kotak p={[-0.68, 0.9, 0.2]} s={[0.04, 1.8, 0.4]} w={K.kayu} />
    <Kotak p={[0.68, 0.9, 0.2]} s={[0.04, 1.8, 0.4]} w={K.kayu} />
    {[0.05, 0.6, 1.15, 1.75].map((y) => (
      <Kotak key={y} p={[0, y, 0.2]} s={[1.36, 0.04, 0.4]} w={K.kayu} />
    ))}
    {/* satu buku tergeletak + jaring laba-laba kecil */}
    <Kotak p={[-0.4, 0.64, 0.22]} s={[0.3, 0.04, 0.22]} w={WARNA.merahKoreksi} r={[0, 0.3, 0]} />
    <mesh position={[0.6, 1.7, 0.05]} rotation={[0, 0, Math.PI / 4]}>
      <ringGeometry args={[0.06, 0.07, 4, 1, 0, Math.PI / 2]} />
      <meshBasicMaterial color="#DCD6CB" side={DoubleSide} toneMapped={false} />
    </mesh>
  </group>
);

// ---------- Kipas langit-langit berderit ----------
const Kipas: React.FC<{t: number}> = ({t}) => {
  // putaran pelan dengan sedikit tersendat (kipas tua)
  const putar = t * 2.2 + Math.sin(t * 3.1) * 0.15;
  const goyang = Math.sin(t * 6) * 0.025;
  return (
    <group position={[0, L.tinggi, 0.9]}>
      <Kotak p={[0, -0.25, 0]} s={[0.04, 0.5, 0.04]} w={K.besi} />
      <group position={[0, -0.55, 0]} rotation={[goyang, putar, goyang * 0.6]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.16, 0.14, 8]} />
          <Bahan warna={WARNA.kremKertas} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <Kotak p={[0.55, -0.02, 0]} s={[0.85, 0.02, 0.2]} w={K.kayuMuda} r={[0.12, 0, 0]} />
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------- Murid di kursi ----------
// Murid menghadap papan tulis (-z), jadi model (menghadap +z) diputar 180°.
const MuridDiKursi: React.FC<{kunci: string; aturMurid: Kelas3BProps['aturMurid']}> = ({kunci, aturMurid}) => {
  const label = NAMA_MURID[kunci];
  const [k, b] = kunci.split('-').map(Number);
  const urut = k * 5 + b;
  if (label) {
    const nama = label.toLowerCase() as NamaKhusus;
    const atur = aturMurid?.[nama] ?? {};
    const berdiri = atur.pose === 'berdiri';
    return (
      // berdiri: di samping meja (lorong) supaya tidak menembus meja
      <group position={berdiri ? [0.55, 0, 0.35] : [0, 0, 0.5]} rotation={[0, Math.PI, 0]}>
        <Murid nama={nama} pose="duduk" fase={urut * 0.37} kartuNama={label} {...atur} />
      </group>
    );
  }
  return (
    <group position={[0, 0, 0.5]} rotation={[0, Math.PI, 0]}>
      <Murid nama="umum" pose="duduk" varian={(urut * 3 + b) % 4} fase={urut * 0.37} kartuNama="?" />
    </group>
  );
};

// ---------- Latar utuh ----------
type NamaKhusus = 'dimas' | 'nara' | 'bima' | 'sasa';

export type Kelas3BProps = {
  /** Tampilkan 20 bangku murid. Default: aktif. */
  bangku?: boolean;
  /** Tampilkan 20 murid 3D duduk di bangku. Default: mati (video lama tetap "hampa"). */
  murid?: boolean;
  /** Atur murid bernama per video, mis. {sasa: {ekspresi: 'menguap'}, dimas: {pose: 'berdiri'}}. */
  aturMurid?: Partial<Record<NamaKhusus, Partial<MuridProps>>>;
  /** Tulisan kapur dinamis di papan tulis (pakai **teks** untuk sorot kuning). */
  papanTulis?: string[];
  /** Mode vertikal 9:16 agar teks papan tulis tetap aman di bingkai HP. */
  papanSempit?: boolean;
};

/** Posisi dunia kursi murid bernama (titik duduk), untuk diarahkan kamera. */
export const posisiMurid = (nama: NamaKhusus): [number, number, number] => {
  const kunci = Object.keys(NAMA_MURID).find((k) => NAMA_MURID[k].toLowerCase() === nama) ?? '0-0';
  const [k, b] = kunci.split('-').map(Number);
  return [KOLOM_X[k], 0, BARIS_Z[b] + 0.5];
};

export const Kelas3B: React.FC<Kelas3BProps> = ({bangku = true, murid = false, aturMurid = {}, papanTulis, papanSempit = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <group>
      <Ruangan />
      <DindingJendela />
      <PapanTulis teks={papanTulis} sempit={papanSempit} />
      <MejaGuru />
      <DindingKanan />
      <Kipas t={t} />
      <DebuKapur t={t} />
      {bangku &&
        KOLOM_X.map((x, k) =>
          BARIS_Z.map((z, b) => (
            <group key={`${k}-${b}`} position={[x, 0, z]}>
              <Bangku nama={NAMA_MURID[`${k}-${b}`] ?? '?'} papanNama={!murid} />
              {murid && <MuridDiKursi kunci={`${k}-${b}`} aturMurid={aturMurid} />}
            </group>
          )),
        )}
    </group>
  );
};
