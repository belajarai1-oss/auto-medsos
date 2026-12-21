// Lembar model murid 3D: berdiri berjajar di samping Pak Arif (cek tinggi),
// lalu duduk di bangku Kelas 3B. Untuk mengecek tokoh, bukan untuk diunggah.
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {PakArif} from './karakter/PakArif';
import {Murid, NamaMurid} from './karakter/Murid';
import {Bangku} from './latar/Kelas3B';
import {KameraTatap} from './KameraTatap';
import {WARNA} from './warna';
import {FREDOKA, NUNITO} from './huruf';

const EMPAT: {nama: NamaMurid; label: string}[] = [
  {nama: 'dimas', label: 'Dimas'},
  {nama: 'nara', label: 'Nara'},
  {nama: 'bima', label: 'Bima'},
  {nama: 'sasa', label: 'Sasa'},
];

const Judul: React.FC<{teks: string; top: number}> = ({teks, top}) => (
  <div style={{position: 'absolute', left: 60, top, fontFamily: NUNITO, fontWeight: 700, fontSize: 36, color: WARNA.teal}}>{teks}</div>
);

export const MuridModel: React.FC = () => {
  const {width} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas}}>
      <div style={{marginTop: 60, textAlign: 'center'}}>
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 76, color: WARNA.hijauPapan}}>Murid Kelas 3B</div>
        <div style={{fontFamily: NUNITO, fontSize: 32, color: WARNA.coklatMeja}}>model 3D low poly chibi · cek tinggi & ciri</div>
      </div>

      {/* berdiri berjajar dengan Pak Arif */}
      <div style={{position: 'absolute', top: 220, width, height: 860}}>
        <ThreeCanvas width={width} height={860} camera={{position: [0, 1.3, 9.2], fov: 30}}>
          <KameraTatap ke={[0, 1.15, 0]} />
          <CahayaStandar />
          <group position={[-2.6, 0, 0]}>
            <PakArif ekspresi="senang" />
          </group>
          {EMPAT.map((m, i) => (
            <group key={m.nama} position={[-1.15 + i * 1.12, 0, 0.3]}>
              <Murid nama={m.nama} fase={i * 0.7} kartuNama={m.label} />
            </group>
          ))}
        </ThreeCanvas>
        <Judul teks="Berdiri (Pak Arif · Dimas · Nara · Bima · Sasa)" top={20} />
      </div>

      {/* duduk di bangku, dilihat dari meja guru */}
      <div style={{position: 'absolute', top: 1090, width, height: 800}}>
        <ThreeCanvas width={width} height={800} camera={{position: [0, 2.4, 6.3], fov: 36}}>
          <KameraTatap ke={[0, 0.75, 0]} />
          <CahayaStandar />
          {EMPAT.map((m, i) => (
            <group key={m.nama} position={[-2.1 + i * 1.4, 0, 0]} rotation={[0, Math.PI, 0]}>
              <Bangku nama={m.label} papanNama={false} />
              <group position={[0, 0, 0.5]} rotation={[0, Math.PI, 0]}>
                <Murid nama={m.nama} pose="duduk" fase={i * 0.7} kartuNama={m.label} />
              </group>
            </group>
          ))}
        </ThreeCanvas>
        <Judul teks="Duduk di bangku (dilihat dari meja guru)" top={10} />
      </div>
    </AbsoluteFill>
  );
};
