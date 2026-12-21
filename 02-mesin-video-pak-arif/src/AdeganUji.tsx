// Adegan uji: Pak Arif berdiri di Kelas 3B yang masih hampa.
// Gunanya hanya untuk memastikan Remotion + three.js jalan dan ukuran 9:16 benar.
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {PakArif} from './karakter/PakArif';
import {WARNA} from './warna';
import {FREDOKA, NUNITO} from './huruf';

const fredoka = FREDOKA;

export const AdeganUji: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const putar = interpolate(frame, [0, 180], [-0.35, 0.35]);

  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 1.4, 9], fov: 35}}>
        <CahayaStandar />
        {/* lantai */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#E9DDC4" flatShading />
        </mesh>
        {/* papan tulis hijau */}
        <mesh position={[0, 2.6, -2]}>
          <boxGeometry args={[3.6, 1.6, 0.08]} />
          <meshStandardMaterial color={WARNA.hijauPapan} flatShading />
        </mesh>
        {/* meja guru coklat */}
        <mesh position={[1.4, 0.45, -0.6]}>
          <boxGeometry args={[1.4, 0.9, 0.7]} />
          <meshStandardMaterial color={WARNA.coklatMeja} flatShading />
        </mesh>
        <group rotation={[0, putar, 0]} position={[-0.3, 0, 0.6]}>
          <PakArif />
        </group>
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          top: 160,
          width: '100%',
          textAlign: 'center',
          fontFamily: fredoka,
          fontSize: 72,
          color: WARNA.hijauPapan,
        }}
      >
        Kelas 3B
      </div>
    </AbsoluteFill>
  );
};
