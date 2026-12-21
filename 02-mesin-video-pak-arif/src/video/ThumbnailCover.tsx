// Komponen otomatis untuk Thumbnail YouTube (1280x720) & Cover Hook Short (1080x1920, aman grid 4:5).
// Memakai model 3D low-poly chibi asli Meja Guru (kacamata putih berkilat, tanpa nama pribadi).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from '../karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from '../karakter/PakArif';
import {KameraGerak} from '../KameraGerak';
import {FREDOKA, NUNITO} from '../huruf';
import {WARNA} from '../warna';

export type EkspresiCover = EkspresiPakArif;

export type ThumbnailProps = {
  barisAtas: string;
  barisSorot: string;
  label: string;
  ekspresi?: EkspresiCover;
};

export const contohThumbYT: ThumbnailProps = {
  barisAtas: 'DARI KURIKULUM KE',
  barisSorot: 'JAM PERTAMA!',
  label: 'PANDUAN GURU BARU · KELAS 3B',
  ekspresi: 'bingung',
};

export const contohCoverShort: ThumbnailProps = {
  barisAtas: 'KEMARIN HAFAL...',
  barisSorot: 'HARI INI LUPA?!',
  label: 'CERITA KELAS 3B · 1/3',
  ekspresi: 'bingung',
};

// Render 3D transparan tokoh guru berkacamata putih (pinggang ke atas, besar & jelas)
const PotretHost3D: React.FC<{ekspresi: EkspresiCover; width: number; height: number; rotY?: number}> = ({
  ekspresi,
  width,
  height,
  rotY = -0.22,
}) => (
  <ThreeCanvas
    width={width}
    height={height}
    camera={{position: [0, 1.66, 2.75], fov: 38}}
    gl={{alpha: true, antialias: true}}
    style={{background: 'transparent'}}
  >
    <KameraGerak posisi={[0, 1.66, 2.75]} tatap={[0, 1.58, 0]} fov={38} />
    <CahayaStandar />
    <ambientLight intensity={0.35} />
    <group rotation={[0, rotY, 0]}>
      <PakArif ekspresi={ekspresi} idle={false} bayangan={false} />
    </group>
  </ThreeCanvas>
);

// ---------- 1. Thumbnail YouTube 16:9 (1280x720) ----------
export const ThumbnailYT: React.FC<ThumbnailProps> = ({
  barisAtas,
  barisSorot,
  label,
  ekspresi = 'ide',
}) => {
  const ukuranAtas = barisAtas.length > 16 ? 64 : barisAtas.length > 12 ? 72 : 82;
  const ukuranSorot = barisSorot.length > 14 ? 72 : 84;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 76% 52%, #2F7062 0%, ${WARNA.hijauPapan} 62%, #112E28 100%)`,
        overflow: 'hidden',
        fontFamily: FREDOKA,
      }}
    >
      {/* Pola garis samar buku tulis */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0, transparent 42px, rgba(251,245,233,0.06) 42px, rgba(251,245,233,0.06) 44px)',
        }}
      />

      {/* Bingkai papan tulis tipis */}
      <div style={{position: 'absolute', inset: 18, borderRadius: 28, border: '6px solid rgba(251,245,233,0.18)'}} />

      {/* Cahaya halo kuning hangat di belakang host 3D */}
      <div
        style={{
          position: 'absolute',
          right: -20,
          top: 40,
          width: 640,
          height: 640,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(242,179,61,0.52) 0%, rgba(242,179,61,0) 68%)',
        }}
      />

      {/* Model 3D Chibi Host di kanan */}
      <div
        style={{
          position: 'absolute',
          right: -10,
          top: 20,
          width: 620,
          height: 700,
          filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.45))',
        }}
      >
        <PotretHost3D ekspresi={ekspresi} width={620} height={700} rotY={-0.25} />
      </div>

      {/* Blok Teks Hook di Kiri */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 52,
          width: 730,
          bottom: 52,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: 22,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            background: WARNA.kremKertas,
            borderRadius: 40,
            padding: '8px 26px 8px 10px',
            boxShadow: '0 8px 18px rgba(0,0,0,0.28)',
          }}
        >
          <Img
            src={staticFile('paket-bulan-1/logo.png')}
            style={{width: 48, height: 48, borderRadius: '50%', objectFit: 'cover'}}
          />
          <span style={{fontFamily: NUNITO, fontWeight: 900, fontSize: 26, color: WARNA.hijauPapan}}>
            @dari.mejaguru
          </span>
        </div>

        <div
          style={{
            fontSize: ukuranAtas,
            lineHeight: 1.08,
            color: '#FFFFFF',
            WebkitTextStroke: '11px #102420',
            paintOrder: 'stroke fill',
            textShadow: '0 10px 0 rgba(0,0,0,0.35)',
          }}
        >
          {barisAtas}
        </div>

        <div
          style={{
            background: WARNA.kuningPensil,
            color: '#171717',
            fontSize: ukuranSorot,
            lineHeight: 1.06,
            padding: '14px 32px',
            borderRadius: 24,
            border: '6px solid #171717',
            boxShadow: '10px 10px 0 rgba(0,0,0,0.35)',
            transform: 'rotate(-1.8deg)',
          }}
        >
          {barisSorot}
        </div>

        {label ? (
          <div
            style={{
              marginTop: 6,
              background: 'rgba(16,36,32,0.82)',
              border: '3px solid rgba(242,179,61,0.75)',
              color: WARNA.kremKertas,
              fontFamily: NUNITO,
              fontWeight: 800,
              fontSize: 26,
              padding: '10px 24px',
              borderRadius: 16,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. Cover Hook Short 9:16 (1080x1920 — semua elemen aman di zona tengah 4:5!) ----------
export const CoverShort: React.FC<ThumbnailProps> = ({
  barisAtas,
  barisSorot,
  label,
  ekspresi = 'bingung',
}) => {
  const ukuranAtas = barisAtas.length > 16 ? 74 : 86;
  const ukuranSorot = barisSorot.length > 16 ? 76 : 88;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 62%, #2F7062 0%, ${WARNA.hijauPapan} 58%, #112E28 100%)`,
        overflow: 'hidden',
        fontFamily: FREDOKA,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0, transparent 54px, rgba(251,245,233,0.06) 54px, rgba(251,245,233,0.06) 56px)',
        }}
      />

      {/* Zona aman 4:5 (top 290 -> bottom 290, tinggi 1340px) */}
      <div
        style={{
          position: 'absolute',
          left: 50,
          right: 50,
          top: 290,
          bottom: 290,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 10px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            background: WARNA.kremKertas,
            borderRadius: 44,
            padding: '10px 30px 10px 12px',
            boxShadow: '0 10px 22px rgba(0,0,0,0.28)',
          }}
        >
          <Img
            src={staticFile('paket-bulan-1/logo.png')}
            style={{width: 54, height: 54, borderRadius: '50%', objectFit: 'cover'}}
          />
          <span style={{fontFamily: NUNITO, fontWeight: 900, fontSize: 30, color: WARNA.hijauPapan}}>
            MEJA GURU · @dari.mejaguru
          </span>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div
            style={{
              fontSize: ukuranAtas,
              lineHeight: 1.06,
              textAlign: 'center',
              color: '#FFFFFF',
              WebkitTextStroke: '13px #102420',
              paintOrder: 'stroke fill',
              textShadow: '0 10px 0 rgba(0,0,0,0.35)',
            }}
          >
            {barisAtas}
          </div>
          <div
            style={{
              background: WARNA.kuningPensil,
              color: '#171717',
              fontSize: ukuranSorot,
              lineHeight: 1.06,
              textAlign: 'center',
              padding: '14px 36px',
              borderRadius: 28,
              border: '6px solid #171717',
              boxShadow: '10px 10px 0 rgba(0,0,0,0.35)',
              transform: 'rotate(-1.5deg)',
            }}
          >
            {barisSorot}
          </div>
        </div>

        {/* Model 3D Chibi Host besar di tengah bawah + halo kuning */}
        <div
          style={{
            position: 'relative',
            width: 720,
            height: 670,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              width: 560,
              height: 560,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(242,179,61,0.52) 0%, rgba(242,179,61,0) 68%)',
            }}
          />
          <div style={{position: 'relative', width: 680, height: 670, filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.45))'}}>
            <PotretHost3D ekspresi={ekspresi} width={680} height={670} rotY={0.12} />
          </div>
        </div>

        {label ? (
          <div
            style={{
              background: 'rgba(16,36,32,0.85)',
              border: `4px solid ${WARNA.kuningPensil}`,
              color: WARNA.kremKertas,
              fontFamily: NUNITO,
              fontWeight: 800,
              fontSize: 32,
              padding: '12px 32px',
              borderRadius: 22,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
