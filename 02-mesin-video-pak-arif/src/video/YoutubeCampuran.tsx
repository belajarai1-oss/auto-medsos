// Video YouTube 16:9 "Dari Kebijakan ke Kelas": campuran adegan 3D Kelas 3B dan halaman buku tulis 2D.
// Tiap segmen punya suaranya sendiri, jadi gambar selalu pas dengan suara.
// Datanya dibuat oleh scripts/buat-youtube.mjs dari adegan.json di folder episode.
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CahayaStandar} from '../karakter/CahayaStandar';
import {EkspresiPakArif, PakArif} from '../karakter/PakArif';
import {MuridProps} from '../karakter/Murid';
import {Kelas3B, TITIK_GURU} from '../latar/Kelas3B';
import {KameraGerak} from '../KameraGerak';
import {FREDOKA, NUNITO} from '../huruf';
import {WARNA} from '../warna';
import {Fokus3D, PotonganSubtitle, campurKam, kameraFokus, mulus} from './ShortsPaket';

export const YT = {lebar: 1920, tinggi: 1080, fps: 30};

type NamaKhusus = 'dimas' | 'nara' | 'bima' | 'sasa';
export type BarisKertas = {teks: string; gaya?: 'tulis' | 'kutipan' | 'catatan'};
export type AnakTangga = {teks: string; catatan?: string; sorot?: boolean};

export type SegmenYT = {
  mulai: number; // detik
  durasi: number; // detik
  babak: string; // "Babak 1/5 · Masalah di Kelas"
  audio: string | null;
  jenis: '3d' | '2d';
  // 3D
  fokus?: Fokus3D[];
  ekspresiArif?: EkspresiPakArif;
  aturMurid?: Partial<Record<NamaKhusus, Partial<MuridProps>>>;
  // 2D
  judul?: string;
  baris?: BarisKertas[];
  tangga?: AnakTangga[];
  ikon?: string; // emoji besar di kiri
  label?: string; // tempelan kuning miring
  ucapan?: {siapa: string; teks: string; ikon?: string}; // gelembung bicara
  subtitle: PotonganSubtitle[]; // waktu relatif ke awal segmen
};

export type YoutubeCampuranProps = {durasi: number; segmen: SegmenYT[]};

export const contohYoutube: YoutubeCampuranProps = {
  durasi: 6,
  segmen: [
    {mulai: 0, durasi: 3, babak: 'Babak 1/5 · Contoh', audio: null, jenis: '3d', fokus: [{jenis: 'arif'}], ekspresiArif: 'bingung', subtitle: []},
    {
      mulai: 3,
      durasi: 3,
      babak: 'Babak 2/5 · Contoh',
      audio: null,
      jenis: '2d',
      judul: 'Tangga dari kebijakan ke kelas',
      tangga: [{teks: 'CP', catatan: 'pemerintah', sorot: true}, {teks: 'TP'}, {teks: 'ATP'}, {teks: 'Modul ajar'}],
      subtitle: [],
    },
  ],
};

export const hitungMetadataYT: CalculateMetadataFunction<YoutubeCampuranProps> = ({props}) => ({
  durationInFrames: Math.max(1, Math.ceil(props.durasi * YT.fps)),
});

const TRANSISI = 10;
const BIRU_SPIDOL = '#2C4E9E';
const GARIS_KERTAS = 'rgba(44,78,158,0.16)';

// teks dengan **stabilo** kuning yang tersapu masuk
const Stabilo: React.FC<{teks: string; maju: number}> = ({teks, maju}) => (
  <>
    {teks.split(/(\*\*[^*]+\*\*)/g).map((b, i) =>
      b.startsWith('**') ? (
        <span key={i} style={{position: 'relative', whiteSpace: 'nowrap'}}>
          <span
            style={{
              position: 'absolute',
              left: -6,
              right: -6,
              top: '18%',
              bottom: '4%',
              background: WARNA.kuningPensil,
              opacity: 0.75,
              borderRadius: 6,
              transformOrigin: 'left',
              transform: `scaleX(${maju}) rotate(-1deg)`,
            }}
          />
          <span style={{position: 'relative'}}>{b.slice(2, -2)}</span>
        </span>
      ) : (
        <span key={i}>{b}</span>
      ),
    )}
  </>
);

// ---------- Halaman buku tulis 2D (gaya video "5 Salah Paham Kurikulum MI") ----------
const BIRU_TUA = '#1F3A8A';
const TEPI = '#2B2B2B';
const kartuGaya: React.CSSProperties = {
  background: 'white',
  border: `3px solid ${TEPI}`,
  borderRadius: 16,
  boxShadow: '5px 6px 0 rgba(0,0,0,0.18)',
};
const Halaman2D: React.FC<{s: SegmenYT}> = ({s}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const isi = s.tangga?.length ?? s.baris?.length ?? 0;
  const awalDaftar = s.ucapan ? 1.2 : 0.4;
  const waktuMuncul = (i: number) => awalDaftar + (i / Math.max(1, isi)) * Math.max(0.5, s.durasi * 0.8 - awalDaftar);
  const pop = (detik: number) => spring({frame: frame - detik * fps, fps, config: {damping: 13}});
  const sapu = (i: number) => interpolate(t, [waktuMuncul(i) + 0.3, waktuMuncul(i) + 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const adaKiri = Boolean(s.ikon || s.label);

  return (
    <AbsoluteFill
      style={{
        background: '#FBF3DF',
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent 52px, rgba(60,90,170,0.22) 52px, rgba(60,90,170,0.22) 54px)`,
      }}
    >
      {/* garis margin merah */}
      <div style={{position: 'absolute', left: 112, top: 0, bottom: 0, width: 3, background: 'rgba(226,87,76,0.65)'}} />

      {s.judul ? (
        <div
          style={{
            position: 'absolute',
            left: 160,
            right: 160,
            top: 120,
            textAlign: 'center',
            fontFamily: NUNITO,
            fontWeight: 700,
            fontSize: 76,
            color: BIRU_TUA,
            opacity: pop(0.1),
          }}
        >
          <Stabilo teks={s.judul} maju={sapu(-1)} />
        </div>
      ) : null}

      {s.ikon ? (
        <div style={{position: 'absolute', left: 230, top: 230, fontSize: 210, transform: `scale(${pop(0.2)})`}}>{s.ikon}</div>
      ) : null}
      {s.label ? (
        <div
          style={{
            position: 'absolute',
            left: s.ikon ? 560 : 230,
            top: 200,
            padding: '20px 36px',
            background: '#F7D23E',
            border: `3px solid ${TEPI}`,
            borderRadius: 10,
            boxShadow: '5px 6px 0 rgba(0,0,0,0.2)',
            fontFamily: NUNITO,
            fontWeight: 700,
            fontSize: 58,
            color: TEPI,
            transform: `rotate(-3deg) scale(${pop(0.5)})`,
          }}
        >
          {s.label}
        </div>
      ) : null}
      {s.ucapan ? (
        <div
          style={{
            position: 'absolute',
            left: adaKiri ? 560 : 300,
            top: s.label ? 400 : 260,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 26,
            opacity: pop(0.9),
            transform: `translateY(${(1 - pop(0.9)) * 24}px)`,
          }}
        >
          <div style={{...kartuGaya, borderRadius: 30, padding: '30px 44px', maxWidth: 980, position: 'relative'}}>
            <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 34, color: WARNA.teal, marginBottom: 6}}>{s.ucapan.siapa}</div>
            <div style={{fontFamily: NUNITO, fontSize: 56, lineHeight: 1.3, color: TEPI}}>{s.ucapan.teks}</div>
            <div
              style={{
                position: 'absolute',
                left: 60,
                bottom: -34,
                width: 0,
                height: 0,
                borderLeft: '18px solid transparent',
                borderRight: '18px solid transparent',
                borderTop: `34px solid ${TEPI}`,
              }}
            />
          </div>
          {s.ucapan.ikon ? <div style={{fontSize: 110}}>{s.ucapan.ikon}</div> : null}
        </div>
      ) : null}

      {s.tangga ? (
        <div style={{position: 'absolute', left: 300, right: 120, top: 260, bottom: 70}}>
          {s.tangga.map((a, i) => {
            const n = s.tangga!.length;
            const m = pop(waktuMuncul(i));
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: (i / n) * 1100,
                  top: i * 160,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 26,
                  opacity: m,
                  transform: `translateY(${(1 - m) * 30}px)`,
                }}
              >
                <div
                  style={{
                    ...kartuGaya,
                    minWidth: 280,
                    padding: '16px 34px',
                    background: a.sorot ? '#F7D23E' : 'white',
                    fontFamily: NUNITO,
                    fontWeight: 700,
                    fontSize: 64,
                    color: BIRU_TUA,
                    textAlign: 'center',
                  }}
                >
                  {a.teks}
                </div>
                {a.catatan ? <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 46, color: WARNA.teal}}>← {a.catatan}</div> : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {s.baris ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: s.judul ? 270 : adaKiri || s.ucapan ? 620 : 160,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 26,
          }}
        >
          {s.baris.map((b, i) => {
            const m = pop(waktuMuncul(i));
            const catatan = b.gaya === 'catatan';
            const kutipan = b.gaya === 'kutipan';
            return (
              <div
                key={i}
                style={{
                  ...(catatan ? {} : kartuGaya),
                  ...(kutipan ? {borderLeft: `12px solid ${WARNA.teal}`, background: '#FFFDF6'} : {}),
                  width: catatan ? 1100 : 1100,
                  padding: catatan ? '4px 10px' : '18px 34px',
                  fontFamily: NUNITO,
                  fontWeight: catatan ? 400 : 700,
                  fontStyle: catatan ? 'italic' : 'normal',
                  fontSize: catatan ? 50 : 56,
                  lineHeight: 1.3,
                  color: catatan ? WARNA.teal : BIRU_TUA,
                  opacity: m,
                  transform: `translateY(${(1 - m) * 24}px)`,
                }}
              >
                {catatan ? '✎ ' : ''}
                <Stabilo teks={b.teks} maju={sapu(i)} />
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- Adegan 3D Kelas 3B ----------
const Adegan3D: React.FC<{s: SegmenYT}> = ({s}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const lama = Math.max(0.5, s.durasi);
  const fokus = s.fokus?.length ? s.fokus : [{jenis: 'arif' as const}];
  const k1 = kameraFokus(fokus[0]);
  const p = mulus(Math.min(1, t / lama));
  let kam = campurKam(k1.dari, k1.ke, p);
  if (fokus[1]) {
    const k2 = kameraFokus(fokus[1]);
    const pGeser = mulus(Math.min(1, Math.max(0, (t - lama * 0.45) / 1.4)));
    kam = campurKam(kam, campurKam(k2.dari, k2.ke, p), pGeser);
  }
  // layar lebar: fov vertikal dipersempit sedikit supaya ukuran tokoh mirip versi tegak
  const fov = kam.fov * 0.72;
  return (
    <ThreeCanvas width={width} height={height} camera={{position: kam.posisi, fov}}>
      <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={fov} />
      <CahayaStandar />
      <ambientLight intensity={0.25} />
      <Kelas3B murid aturMurid={s.aturMurid ?? {}} />
      <group position={TITIK_GURU} rotation={[0, 0.15, 0]}>
        <PakArif ekspresi={s.ekspresiArif ?? 'netral'} />
      </group>
    </ThreeCanvas>
  );
};

const Segmen: React.FC<{s: SegmenYT; indeks: number}> = ({s, indeks}) => {
  const frame = useCurrentFrame();
  const masuk = interpolate(frame, [0, TRANSISI], [indeks === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: masuk}}>
      {s.jenis === '3d' ? <Adegan3D s={s} /> : <Halaman2D s={s} />}
    </AbsoluteFill>
  );
};

// ---------- Teks di atas video ----------
const SubtitleYT: React.FC<{p: PotonganSubtitle}> = ({p}) => (
  <div style={{position: 'absolute', left: 160, right: 160, bottom: 56, display: 'flex', justifyContent: 'center'}}>
    <div
      style={{
        background: 'rgba(43,47,56,0.92)',
        borderRadius: 14,
        padding: '12px 30px',
        fontFamily: NUNITO,
        fontWeight: 700,
        fontSize: 42,
        lineHeight: 1.25,
        textAlign: 'center',
        color: 'white',
      }}
    >
      {p.kata.map((k, i) => (
        <span key={i} style={{color: k.sorot ? '#F7D23E' : 'white'}}>
          {k.teks}{' '}
        </span>
      ))}
    </div>
  </div>
);

const LabelBabak: React.FC<{teks: string}> = ({teks}) => (
  <div
    style={{
      position: 'absolute',
      top: 30,
      right: 40,
      background: 'white',
      border: '3px solid #2B2B2B',
      color: '#2B2B2B',
      fontFamily: NUNITO,
      fontWeight: 700,
      fontSize: 28,
      padding: '6px 22px',
      borderRadius: 30,
    }}
  >
    {teks}
  </div>
);

const PilLogo: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 24,
      left: 30,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: WARNA.hijauPapan,
      borderRadius: 40,
      padding: '8px 26px 8px 8px',
      boxShadow: '3px 4px 0 rgba(0,0,0,0.2)',
    }}
  >
    <Img src={staticFile('paket-bulan-1/logo.png')} style={{width: 52, height: 52, borderRadius: 26, objectFit: 'cover'}} />
    <span style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 30, color: 'white'}}>@dari.mejaguru</span>
  </div>
);

export const YoutubeCampuran: React.FC<YoutubeCampuranProps> = ({segmen}) => {
  const {fps} = useVideoConfig();
  const f = (d: number) => Math.round(d * fps);
  return (
    <AbsoluteFill style={{background: WARNA.kremKertas}}>
      {segmen.map((s, i) => (
        <Sequence key={i} from={f(s.mulai)} durationInFrames={f(s.durasi) + (i < segmen.length - 1 ? TRANSISI : 0)}>
          <Segmen s={s} indeks={i} />
        </Sequence>
      ))}
      {segmen.map((s, i) =>
        s.audio ? (
          <Sequence key={`a${i}`} from={f(s.mulai)} durationInFrames={f(s.durasi)}>
            <Audio src={staticFile(s.audio)} />
          </Sequence>
        ) : null,
      )}
      {segmen.flatMap((s, i) =>
        s.subtitle.map((p, j) => (
          <Sequence key={`s${i}-${j}`} from={f(s.mulai + p.mulai)} durationInFrames={Math.max(1, f(p.akhir - p.mulai))}>
            <SubtitleYT p={p} />
          </Sequence>
        )),
      )}
      {segmen.map((s, i) => (
        <Sequence key={`b${i}`} from={f(s.mulai)} durationInFrames={f(s.durasi) + (i < segmen.length - 1 ? TRANSISI : 0)}>
          <LabelBabak teks={s.babak} />
        </Sequence>
      ))}
      <PilLogo />
    </AbsoluteFill>
  );
};
