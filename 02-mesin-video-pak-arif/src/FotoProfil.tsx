// Foto profil Instagram Meja Guru (1080x1080). Instagram memotongnya jadi lingkaran,
// jadi kepala Pak Arif ditaruh di tengah dengan ruang aman di tepi.
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from './karakter/PakArif';
import {KameraTatap} from './KameraTatap';
import {WARNA} from './warna';

export type FotoProfilProps = {ekspresi: EkspresiPakArif; latar: 'papan' | 'kuning' | 'krem'};

const LATAR = {
  papan: {dasar: WARNA.hijauPapan, lingkar: '#2A5E53'},
  kuning: {dasar: WARNA.kuningPensil, lingkar: '#F6C866'},
  krem: {dasar: WARNA.kremKertas, lingkar: '#EADFC8'},
};

export const FotoProfil: React.FC<FotoProfilProps> = ({ekspresi, latar}) => {
  const {width, height} = useVideoConfig();
  const l = LATAR[latar];
  return (
    <AbsoluteFill style={{backgroundColor: l.dasar}}>
      {/* lingkaran halus di belakang kepala */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 120,
          width: 800,
          height: 800,
          borderRadius: 400,
          backgroundColor: l.lingkar,
        }}
      />
      <ThreeCanvas width={width} height={height} camera={{position: [0.3, 2.0, 3.3], fov: 30}}>
        <KameraTatap ke={[0, 1.72, 0]} />
        <CahayaStandar />
        <ambientLight intensity={0.2} />
        <group rotation={[0, 0.12, 0]}>
          <PakArif ekspresi={ekspresi} idle={false} bayangan={false} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
