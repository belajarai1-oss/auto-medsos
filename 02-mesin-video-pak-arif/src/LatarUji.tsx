// Pratinjau latar Kelas 3B dari satu sudut kamera, dengan Pak Arif di depan papan tulis.
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {PakArif} from './karakter/PakArif';
import {Kelas3B, TITIK_GURU} from './latar/Kelas3B';
import {NamaSudut, SUDUT} from './latar/sudut';
import {KameraTatap} from './KameraTatap';
import {WARNA} from './warna';

export const LatarUji: React.FC<{sudut: NamaSudut}> = ({sudut}) => {
  const {width, height} = useVideoConfig();
  const s = SUDUT[sudut];
  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas}}>
      <ThreeCanvas width={width} height={height} camera={{position: s.posisi, fov: s.fov}}>
        <KameraTatap ke={s.tatap} />
        <CahayaStandar />
        <ambientLight intensity={0.25} />
        <Kelas3B />
        <group position={TITIK_GURU} rotation={[0, sudut === 'D' ? Math.PI : 0.15, 0]}>
          <PakArif ekspresi="bingung" />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
