// Sisipan khusus versi TikTok (±5,7 detik), diselipkan setelah "...yang menemani."
// Kartu profil IG bergeser keluar, kartu profil TikTok (0 pengikut) masuk,
// tangan menekan Ikuti -> 1 pengikut, lalu kartu IG kembali.
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from '../karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from '../karakter/PakArif';
import {Kelas3B, TITIK_GURU} from '../latar/Kelas3B';
import {SUDUT} from '../latar/sudut';
import {KameraGerak} from '../KameraGerak';
import {Subtitle, Kata} from './Subtitle';
import {IkonPakArif, LabelHari, ProfilIG, halus, naik} from './elemen';
import {kameraPada} from './Perkenalan';
import {WARNA} from '../warna';
import {FREDOKA, NUNITO} from '../huruf';
import sisipan from '../data/vo-sisipan-tiktok.json';

/** Detik di video utama tempat sisipan diselipkan (jeda setelah "menemani.") */
export const TITIK_SISIP = 1349 / 30;
export const DURASI_SISIPAN = Math.ceil((sisipan.durasi + 1.6) * 30) / 30;

const KATA = sisipan.kata as Kata[];
const BARIS = [[0, 1, 2, 3], [4, 5], [6, 7, 8], [9, 10, 11]];
const PENTING = [3, 5, 11];
const MENGIKUTI_TIKTOK = 0;

const TEKAN = KATA[11].selesai + 0.15; // tangan menekan Ikuti setelah "pertama?"

const IKUT_IG = {dari: 41.23, sampai: 99, hitungDari: 41.83, target: 21, tekan: 45.187, postingan: 9, mengikuti: 8};

export const SisipanTikTok: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const D = DURASI_SISIPAN;
  const tUtama = TITIK_SISIP; // keadaan kelas & kamera dibekukan di titik sisip
  const kam = kameraPada(tUtama, 62);
  const bicara = sisipan.mulut[Math.min(frame, sisipan.mulut.length - 1)] ?? 0;
  const ekspresi: EkspresiPakArif = t < KATA[6].mulai ? 'gugup' : t < TEKAN ? 'ide' : 'senang';

  // kartu IG keluar ke atas, kartu TikTok masuk; di akhir sebaliknya
  const tukar = halus(t, 0.05, 0.45) * (1 - halus(t, D - 0.5, D - 0.1));

  return (
    <AbsoluteFill style={{backgroundColor: WARNA.kremKertas}}>
      {/* waktu 3D diteruskan dari titik sisip, supaya kipas & debu tidak meloncat */}
      <Sequence from={-Math.round(tUtama * fps)} layout="none">
        <ThreeCanvas width={width} height={height} camera={{position: SUDUT.A.posisi, fov: SUDUT.A.fov}}>
          <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={kam.fov} />
          <CahayaStandar />
          <ambientLight intensity={0.25} />
          <Kelas3B />
          <group position={TITIK_GURU} rotation={[0, kam.putar, 0]}>
            <PakArif ekspresi={ekspresi} bicara={bicara} />
          </group>
        </ThreeCanvas>
      </Sequence>

      <LabelHari teks="HARI KE-3" />

      {/* kartu IG yang sedang tampil, digeser keluar */}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-tukar * 1000}px)`}}>
        <ProfilIG t={tUtama} {...IKUT_IG} />
      </div>

      <ProfilTikTok t={t} masuk={tukar} tekan={TEKAN} />

      <Subtitle kata={KATA} baris={BARIS} penting={PENTING} />

      <Audio src={staticFile('vo/sisipan-tiktok.wav')} />
      <Sequence from={0} durationInFrames={20}>
        <Audio src={staticFile('sfx/whoosh-short.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={Math.round(TEKAN * fps)} durationInFrames={20}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TanganTunjuk: React.FC = () => (
  <svg width="130" height="150" viewBox="0 0 130 150">
    <path
      d="M40 10 C 40 0 58 0 58 10 L 58 62 L 62 62 C 62 52 80 52 80 62 L 82 66 C 84 56 100 58 100 68 L 100 74 C 102 66 118 68 118 78 L 116 112 C 114 132 98 144 78 144 L 64 144 C 46 144 34 134 26 118 L 8 84 C 2 72 18 64 26 74 L 40 92 Z"
      fill="#FBE3D2"
      stroke="#8A6A55"
      strokeWidth="5"
      strokeLinejoin="round"
    />
  </svg>
);

/** Kartu profil bergaya TikTok: avatar di tengah, angka Mengikuti | Pengikut | Suka, tombol merah Ikuti */
const ProfilTikTok: React.FC<{t: number; masuk: number; tekan: number}> = ({t, masuk, tekan}) => {
  if (masuk <= 0) return null;
  const sudah = t >= tekan;
  const datang = halus(t, tekan - 0.6, tekan - 0.05);
  const tekanan = interpolate(t, [tekan - 0.1, tekan, tekan + 0.15], [1, 0.88, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const popAngka = sudah ? naik(t, tekan, tekan + 0.3) : 1;
  const chip0 = naik(t, 0.9, 1.25);
  const chip1 = naik(t, tekan + 0.05, tekan + 0.4);
  const stat = (n: number, label: string, sorot = false) => (
    <div style={{textAlign: 'center', width: 230}}>
      <div
        style={{
          fontFamily: FREDOKA,
          fontWeight: 600,
          fontSize: 66,
          color: sorot ? '#FE2C55' : WARNA.hitam,
          transform: sorot ? `scale(${popAngka})` : undefined,
        }}
      >
        {n}
      </div>
      <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 30, color: '#6B625A'}}>{label}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 190, transform: `translateY(${(1 - masuk) * -1100}px) rotate(1.5deg)`}}>
      <div style={{backgroundColor: '#FFFFFF', borderRadius: 36, boxShadow: '0 18px 36px rgba(20, 20, 30, 0.3)', padding: '34px 30px 36px', textAlign: 'center'}}>
        {/* tanda TikTok sederhana: nada musik berbayang dua warna */}
        <div style={{position: 'absolute', right: 34, top: 28, fontFamily: FREDOKA, fontWeight: 600, fontSize: 36, color: WARNA.hitam}}>
          <span style={{textShadow: '-3px -2px 0 #25F4EE, 3px 2px 0 #FE2C55'}}>TikTok</span>
        </div>
        <div style={{display: 'inline-block', borderRadius: 90, overflow: 'hidden', width: 160, height: 160}}>
          <IkonPakArif />
        </div>
        <div style={{fontFamily: FREDOKA, fontWeight: 600, fontSize: 44, color: WARNA.hitam, marginTop: 10}}>@dari.mejaguru</div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 18}}>
          {stat(MENGIKUTI_TIKTOK, 'Mengikuti')}
          {stat(sudah ? 1 : 0, 'Pengikut', true)}
          {stat(0, 'Suka')}
        </div>
        <div style={{position: 'relative', marginTop: 24, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              width: 520,
              padding: '18px 0',
              borderRadius: 14,
              fontFamily: FREDOKA,
              fontWeight: 600,
              fontSize: 42,
              backgroundColor: sudah ? '#EDEDED' : '#FE2C55',
              color: sudah ? WARNA.hitam : '#FFFFFF',
              transform: `scale(${tekanan})`,
            }}
          >
            {sudah ? 'Mengikuti ✓' : 'Ikuti'}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 520,
              top: 22,
              opacity: datang,
              transform: `translate(${(1 - datang) * 240}px, ${(1 - datang) * 300}px) scale(${tekanan})`,
            }}
          >
            <TanganTunjuk />
          </div>
        </div>
      </div>
      {/* chip keterangan di bawah kartu */}
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 26}}>
        {!sudah && chip0 > 0 && (
          <div
            style={{
              transform: `scale(${chip0}) rotate(-2deg)`,
              backgroundColor: WARNA.hijauPapan,
              color: WARNA.kremKertas,
              fontFamily: FREDOKA,
              fontWeight: 600,
              fontSize: 46,
              padding: '14px 36px',
              borderRadius: 40,
            }}
          >
            DI TIKTOK: <span style={{color: WARNA.kuningPensil}}>0 PENGIKUT</span>
          </div>
        )}
        {sudah && (
          <div
            style={{
              transform: `scale(${chip1}) rotate(-2deg)`,
              backgroundColor: WARNA.kuningPensil,
              color: WARNA.hijauPapan,
              fontFamily: FREDOKA,
              fontWeight: 600,
              fontSize: 50,
              padding: '14px 40px',
              borderRadius: 40,
            }}
          >
            Teman semeja pertama!
          </div>
        )}
      </div>
    </div>
  );
};
