// Subtitle karaoke Meja Guru: secarik kertas krem bergaris, selotip kuning,
// kata yang sedang diucap diberi stabilo kuning (lihat style-mejaguru bagian 6).
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {WARNA} from '../warna';
import {NUNITO} from '../huruf';

export type Kata = {teks: string; mulai: number; selesai: number};

export const Subtitle: React.FC<{kata: Kata[]; baris: number[][]; penting?: number[]}> = ({kata, baris, penting = []}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // baris aktif = baris terakhir yang kata pertamanya sudah mulai, sampai jeda panjang
  let aktif = -1;
  baris.forEach((b, i) => {
    if (t >= kata[b[0]].mulai - 0.05) aktif = i;
  });
  if (aktif < 0) return null;
  const b = baris[aktif];
  const akhir = kata[b[b.length - 1]].selesai;
  const awalBerikut = baris[aktif + 1] ? kata[baris[aktif + 1][0]].mulai : Infinity;
  if (t > akhir + 0.6 && t < awalBerikut - 0.05) return null;

  const masuk = Math.min(1, (t - (kata[b[0]].mulai - 0.05)) * 8);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1390,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          maxWidth: 900,
          padding: '26px 44px 28px',
          backgroundColor: WARNA.kremKertas,
          backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 46px, #E6D9BE 46px, #E6D9BE 49px)',
          backgroundPositionY: 18,
          borderRadius: 6,
          transform: `rotate(-1deg) scale(${0.94 + 0.06 * masuk})`,
          opacity: masuk,
          boxShadow: '0 10px 24px rgba(60, 40, 20, 0.18)',
          textAlign: 'center',
          lineHeight: 1.25,
          fontFamily: NUNITO,
          fontWeight: 800,
          fontSize: 58,
        }}
      >
        {/* selotip kuning */}
        <div
          style={{
            position: 'absolute',
            left: -18,
            top: -16,
            width: 110,
            height: 38,
            backgroundColor: WARNA.kuningPensil,
            opacity: 0.85,
            transform: 'rotate(-14deg)',
          }}
        />
        {b.map((i) => {
          const k = kata[i];
          const sedang = t >= k.mulai && t < k.selesai;
          const sudah = t >= k.selesai;
          const stabilo = sedang || (sudah && penting.includes(i));
          return (
            <span
              key={i}
              style={{
                color: WARNA.hijauPapan,
                opacity: sudah || sedang ? 1 : 0.4,
                padding: '0 6px',
                margin: '0 2px',
                borderRadius: 8,
                backgroundColor: stabilo ? 'rgba(242, 179, 61, 0.75)' : 'transparent',
                display: 'inline-block',
              }}
            >
              {k.teks}
            </span>
          );
        })}
      </div>
    </div>
  );
};
