// Lembar model Pak Arif: tampak depan dan tampak samping, berdiri di tengah.
// Dipakai untuk mengecek konsistensi tokoh, bukan untuk diunggah.
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {PakArif, TINGGI_PAK_ARIF} from './karakter/PakArif';
import {WARNA} from './warna';
import {FREDOKA, NUNITO} from './huruf';
import {KameraTatap} from './KameraTatap';

const fredoka = FREDOKA;
const nunito = NUNITO;

const TINGGI_PANEL = 800;

const Panel: React.FC<{judul: string; putar: number}> = ({judul, putar}) => {
  const {width} = useVideoConfig();
  const tengah = TINGGI_PAK_ARIF / 2;
  return (
    <div style={{position: 'relative', width, height: TINGGI_PANEL}}>
      <ThreeCanvas
        width={width}
        height={TINGGI_PANEL}
        camera={{position: [0, tengah, 7.2], fov: 30}}
      >
        <KameraTatap ke={[0, tengah, 0]} />
        <CahayaStandar />
        <group rotation={[0, putar, 0]}>
          <PakArif />
        </group>
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 30,
          fontFamily: nunito,
          fontWeight: 700,
          fontSize: 38,
          color: WARNA.teal,
        }}
      >
        {judul}
      </div>
    </div>
  );
};

export const PakArifModel: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas, alignItems: 'center'}}>
      <div style={{marginTop: 90, textAlign: 'center'}}>
        <div style={{fontFamily: fredoka, fontWeight: 600, fontSize: 84, color: WARNA.hijauPapan}}>
          Pak Arif
        </div>
        <div style={{fontFamily: nunito, fontSize: 36, color: WARNA.coklatMeja}}>
          model 3D low poly chibi · ekspresi netral
        </div>
      </div>
      <Panel judul="Tampak depan" putar={0} />
      <div style={{width: 900, height: 3, backgroundColor: WARNA.kuningPensil, opacity: 0.6}} />
      <Panel judul="Tampak samping" putar={Math.PI / 2} />
    </AbsoluteFill>
  );
};
