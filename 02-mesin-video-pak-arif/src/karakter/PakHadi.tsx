// Pak Hadi 3D low poly: guru paling senior. Peci hitam, batik coklat, kumis abu-abu, memegang teh.
// Acuan: 01-karakter-dan-aset/character-sheet/pak hadi.png. Ukuran badan disamakan dengan PakArif.tsx.
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CanvasTexture, DoubleSide, RepeatWrapping, SRGBColorSpace} from 'three';
import {WARNA} from '../warna';

const W = {kulit: WARNA.kulit, gelap: '#D9A47A', batik: WARNA.coklatMeja, batikTua: '#6E4630', celana: '#493A30', abu: '#9F988B', uban: '#B9B2A5', hitam: '#2A2A2A', teh: '#B07C52'};
const B: React.FC<{w: string; map?: CanvasTexture}> = ({w, map}) => (
  <meshStandardMaterial color={map ? '#ffffff' : w} map={map} flatShading roughness={0.85} toneMapped={false} side={DoubleSide} />
);
const useBatik = (ulangX: number, ulangY: number) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = W.batik;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = W.batikTua;
    for (const [x, y, rx, ry] of [[64, 34, 13, 24], [64, 94, 13, 24], [34, 64, 24, 13], [94, 64, 24, 13]]) {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = WARNA.kuningPensil;
    g.beginPath();
    g.arc(64, 64, 8, 0, 7);
    g.fill();
    g.fillStyle = '#D9B98C';
    for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) {
      g.beginPath();
      g.arc(x, y, 7, 0, 7);
      g.fill();
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(ulangX, ulangY);
    return t;
  }, [ulangX, ulangY]);

export type EkspresiHadi = 'tenang' | 'heran' | 'senyum';
export const PakHadi: React.FC<{ekspresi?: EkspresiHadi; bicara?: number; teh?: boolean}> = ({ekspresi = 'tenang', bicara = 0, teh = true}) => {
  const t = useCurrentFrame() / useVideoConfig().fps + 1.7;
  const batik = useBatik(7, 2.6);
  const batikL = useBatik(2, 1.6);
  const napas = Math.sin(t * 2) * 0.013;
  const omong = bicara > 0.06 ? 1 : 0;
  const Lengan = ({s, tekuk}: {s: 1 | -1; tekuk: boolean}) => (
    <group position={[s * 0.35, 1.33, 0]} rotation={[0, tekuk ? -s * 0.35 : 0, 0]}>
      <group rotation={[tekuk ? -0.4 : Math.sin(t * 1.7) * 0.03, 0, s * 0.12]}>
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.105, 0.095, 0.32, 6]} />
          <B w={W.batik} map={batikL} />
        </mesh>
        <group position={[0, -0.3, 0]} rotation={[tekuk ? -1.45 - Math.max(0, Math.sin(t * 0.7)) * 0.08 : -0.08, 0, 0]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.095, 0.085, 0.22, 6]} />
            <B w={W.batik} map={batikL} />
          </mesh>
          <mesh position={[0, -0.27, 0]}>
            <icosahedronGeometry args={[0.085, 0]} />
            <B w={W.kulit} />
          </mesh>
          {tekuk && (
            <group position={[0, -0.31, 0.02]} rotation={[1.85, 0, 0]}>
              <mesh position={[0, 0.02, 0]}>
                <cylinderGeometry args={[0.15, 0.1, 0.025, 10]} />
                <B w="#F3E5C6" />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <cylinderGeometry args={[0.095, 0.07, 0.15, 10]} />
                <B w={WARNA.kremKertas} />
              </mesh>
              <mesh position={[0, 0.145, 0]}>
                <cylinderGeometry args={[0.097, 0.09, 0.03, 10]} />
                <B w={WARNA.teal} />
              </mesh>
              <mesh position={[0, 0.187, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.005, 10]} />
                <B w={W.teh} />
              </mesh>
              <mesh position={[s * 0.11, 0.11, 0]}>
                <torusGeometry args={[0.045, 0.014, 5, 10]} />
                <B w={WARNA.kremKertas} />
              </mesh>
              {[0, 1, 2].map((i) => {
                const u = (t * 0.45 + i / 3) % 1;
                return (
                  <mesh key={i} position={[Math.sin(t * 2 + i * 2) * 0.025, 0.24 + u * 0.24, 0]} scale={0.6 + u}>
                    <icosahedronGeometry args={[0.022, 0]} />
                    <meshBasicMaterial color="#fff" transparent opacity={0.45 * (1 - u)} depthWrite={false} />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      </group>
    </group>
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.02]}>
        <circleGeometry args={[0.52, 16]} />
        <meshBasicMaterial color="#000" transparent opacity={0.13} />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <mesh position={[s * 0.14, 0.07, 0.04]}>
            <boxGeometry args={[0.2, 0.13, 0.34]} />
            <B w={W.hitam} />
          </mesh>
          <mesh position={[s * 0.14, 0.38, 0]}>
            <cylinderGeometry args={[0.13, 0.11, 0.52, 6]} />
            <B w={W.celana} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0.58, 0]} scale={[1 + napas * 0.5, 1 + napas, 1 + napas * 0.5]}>
        <mesh position={[0, 0.42, 0]} scale={[1, 1, 0.86]}>
          <cylinderGeometry args={[0.31, 0.39, 0.84, 10]} />
          <B w={W.batik} map={batik} />
        </mesh>
        <mesh position={[0, 0.4, 0.31]} rotation={[-0.09, 0, 0]}>
          <boxGeometry args={[0.055, 0.78, 0.015]} />
          <B w={W.batikTua} />
        </mesh>
        {[0.62, 0.4, 0.18].map((y) => (
          <mesh key={y} position={[0, y, 0.328 - (y - 0.4) * 0.09]}>
            <boxGeometry args={[0.035, 0.035, 0.012]} />
            <B w="#D9B98C" />
          </mesh>
        ))}
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[s * 0.08, 0.81, 0.21]} rotation={[-0.35, 0, s * -0.6]}>
            <boxGeometry args={[0.17, 0.08, 0.04]} />
            <B w={W.batikTua} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.47, 0]}>
        <cylinderGeometry args={[0.105, 0.115, 0.16, 6]} />
        <B w={W.gelap} />
      </mesh>
      {Lengan({s: -1, tekuk: false})}
      {Lengan({s: 1, tekuk: teh})}
      <group position={[0, 1.97 + napas, 0]} rotation={[Math.sin(t * 2.1) * (0.02 + omong * 0.04), Math.sin(t * 1.1) * 0.05, Math.sin(t * 1.4) * 0.025]}>
        <mesh scale={[1.03, 1, 1]}>
          <icosahedronGeometry args={[0.43, 1]} />
          <B w={W.kulit} />
        </mesh>
        {([-1, 1] as const).map((s) => (
          <group key={s}>
            <mesh position={[s * 0.445, -0.03, -0.01]} scale={[0.5, 1, 0.75]}>
              <icosahedronGeometry args={[0.1, 1]} />
              <B w={W.kulit} />
            </mesh>
            {/* uban di samping */}
            <mesh>
              <sphereGeometry args={[0.452, 6, 4, s === 1 ? Math.PI - 0.55 : -0.55, 1.1, 0.75, 0.72]} />
              <B w={W.uban} />
            </mesh>
            {/* mata */}
            <mesh position={[s * 0.15, 0.03, 0.412]} scale={[1, Math.sin(t * 0.9) > 0.995 ? 0.1 : 1, 0.5]}>
              <icosahedronGeometry args={[0.036, 1]} />
              <meshBasicMaterial color={W.hitam} toneMapped={false} />
            </mesh>
            <mesh position={[s * 0.16, 0.135 + (ekspresi === 'heran' && s === 1 ? 0.045 : 0), 0.395]} rotation={[-0.25, s * 0.25, s * (ekspresi === 'heran' && s === 1 ? 0.2 : ekspresi === 'senyum' ? -0.18 : -0.03)]}>
              <boxGeometry args={[0.15, 0.036, 0.04]} />
              <B w={W.abu} />
            </mesh>
            <mesh position={[s * 0.27, -0.12, 0.325]} rotation={[0.2, s * 0.7, 0]}>
              <circleGeometry args={[0.055, 8]} />
              <meshBasicMaterial color="#EFA98A" transparent opacity={0.8} toneMapped={false} />
            </mesh>
            {/* kumis dua sayap */}
            <mesh position={[s * 0.066, -0.142, 0.41]} rotation={[0, s * 0.18, s * -0.24]} scale={[1, 0.42, 0.45]}>
              <icosahedronGeometry args={[0.092, 1]} />
              <B w={W.abu} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.05, 0.435]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.042, 0.075, 5]} />
          <B w={W.gelap} />
        </mesh>
        <mesh position={[0, -0.225, 0.385]} rotation={[-0.35, 0, 0]} scale={[1, bicara > 0.06 ? 0.35 + bicara * 0.9 : 0.22, 1]}>
          <circleGeometry args={[0.062, 10]} />
          <meshBasicMaterial color="#4A2C24" toneMapped={false} />
        </mesh>
        {/* belakang kepala + peci */}
        <mesh>
          <sphereGeometry args={[0.45, 10, 5, Math.PI + 0.4, Math.PI - 0.8, 0.8, 0.95]} />
          <B w={W.uban} />
        </mesh>
        <mesh position={[0, 0.345, -0.015]} rotation={[-0.06, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.415, 0.3, 12]} />
          <B w={W.hitam} />
        </mesh>
        <mesh position={[0, 0.235, -0.01]} rotation={[-0.06, 0, 0]}>
          <cylinderGeometry args={[0.41, 0.42, 0.05, 12]} />
          <B w="#414141" />
        </mesh>
      </group>
    </group>
  );
};
