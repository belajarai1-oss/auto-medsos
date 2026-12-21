// Lembar cek: Kelas 3B berisi 20 murid 3D, dilihat dari 4 sudut kamera tetap (A-D).
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {PakArif} from './karakter/PakArif';
import {Kelas3B, TITIK_GURU} from './latar/Kelas3B';
import {NamaSudut, SUDUT} from './latar/sudut';
import {KameraTatap} from './KameraTatap';
import {WARNA} from './warna';
import {NUNITO} from './huruf';

const LEBAR = 540;
const TINGGI = 960;

const Panel: React.FC<{sudut: NamaSudut}> = ({sudut}) => {
  const s = SUDUT[sudut];
  return (
    <div style={{position: 'relative', width: LEBAR, height: TINGGI}}>
      <ThreeCanvas width={LEBAR} height={TINGGI} camera={{position: s.posisi, fov: s.fov}}>
        <KameraTatap ke={s.tatap} />
        <CahayaStandar />
        <ambientLight intensity={0.25} />
        <Kelas3B murid />
        <group position={TITIK_GURU} rotation={[0, sudut === 'D' ? Math.PI : 0.15, 0]}>
          <PakArif ekspresi="netral" />
        </group>
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 20,
          background: WARNA.hijauPapan,
          color: WARNA.kremKertas,
          fontFamily: NUNITO,
          fontWeight: 700,
          fontSize: 30,
          padding: '6px 16px',
          borderRadius: 12,
        }}
      >
        Sudut {sudut}
      </div>
    </div>
  );
};

export const KelasPenuh: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: WARNA.kremKertas, flexDirection: 'row', flexWrap: 'wrap'}}>
    {(['A', 'B', 'C', 'D'] as const).map((s) => (
      <Panel key={s} sudut={s} />
    ))}
  </AbsoluteFill>
);
