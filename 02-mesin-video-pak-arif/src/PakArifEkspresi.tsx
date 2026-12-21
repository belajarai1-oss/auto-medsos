// Lembar ekspresi Pak Arif: enam ekspresi kacamata berjajar (2 kolom x 3 baris).
// Dipakai untuk mengecek konsistensi tokoh, bukan untuk diunggah.
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from './karakter/CahayaStandar';
import {DAFTAR_EKSPRESI, EkspresiPakArif, PakArif} from './karakter/PakArif';
import {WARNA} from './warna';
import {KameraTatap} from './KameraTatap';
import {FREDOKA, NUNITO} from './huruf';

const LEBAR_SEL = 540;
const TINGGI_SEL = 560;
const TINGGI_KEPALA = 1.98;

const NAMA: Record<EkspresiPakArif, string> = {
  netral: 'Netral',
  ide: 'Dapat ide',
  bingung: 'Bingung',
  gugup: 'Gugup / malu',
  senang: 'Senang / terharu',
  kaget: 'Kaget',
};

const Sel: React.FC<{ekspresi: EkspresiPakArif; nomor: number}> = ({ekspresi, nomor}) => (
  <div style={{position: 'relative', width: LEBAR_SEL, height: TINGGI_SEL}}>
    <ThreeCanvas
      width={LEBAR_SEL}
      height={TINGGI_SEL}
      camera={{position: [0, TINGGI_KEPALA - 0.05, 3.1], fov: 30}}
    >
      <KameraTatap ke={[0, TINGGI_KEPALA - 0.12, 0]} />
      <CahayaStandar />
      <PakArif ekspresi={ekspresi} bayangan={false} />
    </ThreeCanvas>
    <div
      style={{
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: 22,
        whiteSpace: 'nowrap',
        padding: '8px 26px',
        borderRadius: 40,
        backgroundColor: WARNA.kremKertas,
        border: `3px solid ${WARNA.kuningPensil}`,
        fontFamily: NUNITO,
        fontWeight: 700,
        fontSize: 34,
        color: WARNA.hijauPapan,
      }}
    >
      {nomor}. {NAMA[ekspresi]}
    </div>
  </div>
);

export const PakArifEkspresi: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: WARNA.kremKertas, alignItems: 'center'}}>
    <div style={{marginTop: 70, marginBottom: 20, textAlign: 'center'}}>
      <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 80, color: WARNA.hijauPapan}}>
        Ekspresi Pak Arif
      </div>
      <div style={{fontFamily: NUNITO, fontSize: 34, color: WARNA.coklatMeja}}>
        kacamata putih berkilat · mata tidak pernah terlihat
      </div>
    </div>
    <div style={{display: 'flex', flexWrap: 'wrap', width: LEBAR_SEL * 2}}>
      {DAFTAR_EKSPRESI.map((e, i) => (
        <Sel key={e} ekspresi={e} nomor={i + 1} />
      ))}
    </div>
  </AbsoluteFill>
);
