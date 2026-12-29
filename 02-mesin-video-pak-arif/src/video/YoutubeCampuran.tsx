// Video YouTube 16:9 Meja Guru (Upgrade):
// - Campuran 3D Kelas 3B (papan tulis kapur dinamis + animasi host hidup) & 2D Buku Catatan visual
// - Host chibi menemani di sisi kiri/kanan (tanpa nama "Pak Arif" -> "Halo, aku guru baru")
// - 3 layout infografis baru: Diagram Alur Horizontal, Kartu Kolom Berjajar, & Perbandingan 2 Kolom
// - Progress bar babak di kanan atas + subtitle karaoke + BGM akustik santai & SFX
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  Loop,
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
export type LangkahAlur = {nomor?: string; judul: string; sub?: string; warna?: string};
export type KartuKolom = {judul: string; sub?: string; isi?: string; sorot?: boolean; warna?: string};
export type BandingDuaKolom = {kiriJudul: string; kiriIsi: string; kananJudul: string; kananIsi: string};
export type JenisSimulasi = 'map-kurikulum' | 'kartu-kilat' | 'jam-kelas' | 'buku-modul' | 'kalender-jarak' | 'tutup-botol';
export type SimulasiBenda = {
  benda: JenisSimulasi;
  judul?: string;
  label?: string[]; // teks di benda (mis. label map, soal/jawaban kartu, atau 3 bagian jam kelas)
  catatan?: string;
};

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
  papanTulis?: string[];
  // 2D
  judul?: string;
  baris?: BarisKertas[];
  tangga?: AnakTangga[];
  alur?: LangkahAlur[]; // diagram alur horizontal 1 -> 2 -> 3 -> 4
  kolom?: KartuKolom[]; // kartu fase berjajar (Fase A | Fase B ★ | Fase C)
  banding?: BandingDuaKolom; // perbandingan 2 kolom ❌ vs ✅
  simulasi?: SimulasiBenda; // visual simulasi benda konkret (tanpa perlu tampilkan karakter utama)
  host?: 'netral' | 'ide' | 'bingung' | 'gugup' | 'senang'; // opsional, hanya dipakai di segmen tertentu
  posisiHost?: 'kiri' | 'kanan';
  ikon?: string;
  label?: string;
  ucapan?: {siapa: string; teks: string; ikon?: string};
  subtitle: PotonganSubtitle[];
};

export type YoutubeCampuranProps = {durasi: number; bgm?: boolean; segmen: SegmenYT[]};

export const contohYoutube: YoutubeCampuranProps = {
  durasi: 6,
  bgm: true,
  segmen: [
    {
      mulai: 0,
      durasi: 3,
      babak: 'Babak 1/5 · Masalah',
      audio: null,
      jenis: '3d',
      fokus: [{jenis: 'arif'}],
      ekspresiArif: 'bingung',
      papanTulis: ['HARI PERTAMA', '**MULAI DARI MANA?**'],
      subtitle: [],
    },
    {
      mulai: 3,
      durasi: 3,
      babak: 'Babak 2/5 · Alur',
      audio: null,
      jenis: '2d',
      judul: 'Empat Langkah dari Dokumen ke Kelas',
      host: 'ide',
      posisiHost: 'kiri',
      alur: [
        {nomor: '1', judul: 'CP', sub: 'Pemerintah'},
        {nomor: '2', judul: 'TP', sub: 'Tujuan kecil'},
        {nomor: '3', judul: 'ATP', sub: 'Urutan ajar'},
        {nomor: '4', judul: 'Modul', sub: 'Siap kelas'},
      ],
      subtitle: [],
    },
  ],
};

export const hitungMetadataYT: CalculateMetadataFunction<YoutubeCampuranProps> = ({props}) => ({
  durationInFrames: Math.max(1, Math.ceil(props.durasi * YT.fps)),
});

const TRANSISI = 10;
const BIRU_TUA = '#1F3A8A';
const TEPI = '#2B2B2B';
const WARNA_ALUR = ['#2F6B5F', '#F2B33D', '#E07A38', '#4F9A65'];

const kartuGaya: React.CSSProperties = {
  background: 'white',
  border: `3px solid ${TEPI}`,
  borderRadius: 20,
  boxShadow: '6px 7px 0 rgba(0,0,0,0.16)',
};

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
              opacity: 0.78,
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

// Perkalian sebagai kelompok benda: "3 × 4" = 3 wadah, masing-masing 4 tutup botol
const KelompokTutupBotol: React.FC<{label: string[]}> = ({label}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = (d: number) => spring({frame: frame - d * fps, fps, config: {damping: 12, stiffness: 180}});
  const cocok = label.join(' ').match(/(\d+)\s*[x×*]\s*(\d+)/i);
  const wadah = Math.min(5, Number(cocok?.[1] ?? 3));
  const isi = Math.min(10, Number(cocok?.[2] ?? 4));
  const jeda = Math.min(0.12, 2.4 / (wadah * isi));
  const selesai = 0.5 + wadah * isi * jeda;
  const lebarWadah = wadah > 4 ? 270 : 320;
  const ukuran = isi > 6 ? 62 : 84;

  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
      <div style={{display: 'flex', gap: 34, justifyContent: 'center'}}>
        {Array.from({length: wadah}, (_, w) => (
          <div
            key={w}
            style={{
              width: lebarWadah,
              height: 300,
              background: 'white',
              border: `5px solid ${TEPI}`,
              borderRadius: '24px 24px 60px 60px',
              boxShadow: '7px 9px 0 rgba(0,0,0,0.18)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 14,
              padding: '22px 24px 34px',
              alignContent: 'center',
              justifyContent: 'center',
              transform: `scale(${pop(0.1 + w * 0.12)})`,
            }}
          >
            {Array.from({length: isi}, (_, i) => {
              const m = pop(0.45 + (w * isi + i) * jeda);
              return (
                <div
                  key={i}
                  style={{
                    width: ukuran,
                    height: ukuran,
                    borderRadius: '50%',
                    background: WARNA_ALUR[w % WARNA_ALUR.length],
                    border: `5px dashed ${TEPI}`,
                    boxShadow: 'inset 0 0 0 9px rgba(255,255,255,0.35)',
                    opacity: m,
                    transform: `translateY(${(1 - m) * -70}px)`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div style={{fontFamily: FREDOKA, fontSize: 64, color: WARNA.hijauPapan, opacity: pop(selesai), transform: `scale(${pop(selesai)})`}}>
        {Array.from({length: wadah}, () => isi).join(' + ')} = {wadah} × {isi} = {wadah * isi}
      </div>
    </div>
  );
};

// ---------- Layout Baru 4: Simulasi Benda Konkret (fokus alat peraga/benda, tanpa perlu karakter utama) ----------
const SimulasiVisual: React.FC<{sim: SimulasiBenda; durasi: number}> = ({sim, durasi}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pop = (d: number) => spring({frame: frame - d * fps, fps, config: {damping: 12, stiffness: 180}});
  const label = sim.label ?? [];

  return (
    <div
      style={{
        position: 'absolute',
        left: 160,
        right: 140,
        top: 250,
        bottom: 145,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      {sim.benda === 'map-kurikulum' ? (
        // Tumpukan 4 map warna-warni yang terbuka satu per satu
        <div style={{display: 'flex', gap: 28, alignItems: 'flex-end', justifyContent: 'center', width: '100%'}}>
          {(label.length ? label : ['CP', 'TP', 'ATP', 'Modul Ajar']).slice(0, 4).map((teks, i) => {
            const m = pop(0.15 + i * 0.28);
            const warna = WARNA_ALUR[i % WARNA_ALUR.length];
            const gelap = warna === '#F2B33D';
            const tinggi = 240 + i * 32;
            return (
              <div
                key={i}
                style={{
                  width: 310,
                  height: tinggi,
                  background: warna,
                  border: `4px solid ${TEPI}`,
                  borderRadius: '18px 18px 14px 14px',
                  boxShadow: '7px 8px 0 rgba(0,0,0,0.18)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '24px 22px',
                  transform: `translateY(${(1 - m) * 90}px) rotate(${(i - 1.5) * 1.4}deg)`,
                  opacity: m,
                }}
              >
                {/* Tab map di atas */}
                <div
                  style={{
                    position: 'absolute',
                    top: -26,
                    left: 18,
                    width: 120,
                    height: 26,
                    background: warna,
                    border: `4px solid ${TEPI}`,
                    borderBottom: 'none',
                    borderRadius: '12px 12px 0 0',
                  }}
                />
                <div style={{background: 'rgba(255,255,255,0.92)', borderRadius: 12, padding: '14px 16px', textAlign: 'center', border: `3px solid ${TEPI}`}}>
                  <div style={{fontFamily: FREDOKA, fontSize: 38, color: TEPI}}>{teks}</div>
                </div>
                <div style={{display: 'flex', flexDirection: 'column', gap: 10, opacity: 0.7}}>
                  <div style={{height: 10, borderRadius: 6, background: gelap ? TEPI : 'white', width: '85%'}} />
                  <div style={{height: 10, borderRadius: 6, background: gelap ? TEPI : 'white', width: '65%'}} />
                  <div style={{height: 10, borderRadius: 6, background: gelap ? TEPI : 'white', width: '75%'}} />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {sim.benda === 'kartu-kilat' ? (
        // Simulasi 3 kartu kilat soal -> terbalik jadi jawaban
        <div style={{display: 'flex', gap: 34, justifyContent: 'center', width: '100%'}}>
          {(label.length ? label : ['7 × 8 = ?|56!', '6 × 7 = ?|42!', '9 × 4 = ?|36!']).slice(0, 3).map((raw, i) => {
            const [soal, jawab = '✓'] = raw.split('|');
            const waktuBalik = Math.min(durasi * 0.45, 1.3) + i * 0.35;
            const balik = t >= waktuBalik;
            const m = pop(0.15 + i * 0.22);
            const skalaX = interpolate(t, [waktuBalik - 0.18, waktuBalik, waktuBalik + 0.18], [1, 0.05, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={i}
                style={{
                  width: 390,
                  height: 330,
                  background: balik ? WARNA.kuningPensil : 'white',
                  border: `5px solid ${TEPI}`,
                  borderRadius: 28,
                  boxShadow: '8px 10px 0 rgba(0,0,0,0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 28,
                  transform: `scale(${m}) scaleX(${skalaX})`,
                  opacity: m,
                }}
              >
                <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: balik ? WARNA.hijauPapan : WARNA.teal, marginBottom: 12}}>
                  {balik ? 'JAWABAN ✓' : `KARTU ${i + 1}`}
                </div>
                <div style={{fontFamily: FREDOKA, fontSize: balik ? 82 : 60, color: TEPI, textAlign: 'center'}}>
                  {balik ? jawab : soal}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {sim.benda === 'jam-kelas' ? (
        // Simulasi linimasa 1 jam pelajaran (35 menit) dibagi blok waktu konkret
        <div style={{width: '100%', maxWidth: 1380, display: 'flex', flexDirection: 'column', gap: 26}}>
          <div style={{display: 'flex', height: 220, borderRadius: 26, overflow: 'hidden', border: `5px solid ${TEPI}`, boxShadow: '8px 10px 0 rgba(0,0,0,0.18)'}}>
            {(label.length ? label : ['5 mnt|Pembuka & Pancingan', '20 mnt|Aktivitas Inti Murid', '10 mnt|Uji Singkat & Refleksi']).slice(0, 3).map((raw, i) => {
              const [waktu, isi = raw] = raw.split('|');
              const flex = i === 1 ? 2.2 : 1.1;
              const warna = [WARNA.kuningPensil, WARNA.teal, WARNA.hijauPapan][i % 3];
              const m = pop(0.15 + i * 0.35);
              return (
                <div
                  key={i}
                  style={{
                    flex,
                    background: warna,
                    color: i === 0 ? TEPI : 'white',
                    borderRight: i < 2 ? `4px solid ${TEPI}` : 'none',
                    padding: '28px 26px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    opacity: m,
                    transform: `scale(${interpolate(m, [0, 1], [0.85, 1])})`,
                  }}
                >
                  <div style={{fontFamily: FREDOKA, fontSize: 52}}>{waktu}</div>
                  <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 32, marginTop: 10, lineHeight: 1.25}}>{isi}</div>
                </div>
              );
            })}
          </div>
          {/* Jarum penunjuk progres waktu berjalan */}
          <div style={{height: 22, background: 'white', border: `3px solid ${TEPI}`, borderRadius: 14, overflow: 'hidden'}}>
            <div
              style={{
                width: `${Math.round(interpolate(t, [0.2, Math.max(0.5, durasi - 0.3)], [5, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))}%`,
                height: '100%',
                background: WARNA.kuningPensil,
              }}
            />
          </div>
        </div>
      ) : null}

      {sim.benda === 'kalender-jarak' ? (
        // Simulasi kalender pengulangan berjarak (Hari 1 -> Hari 3 -> Hari 7)
        <div style={{display: 'flex', gap: 26, alignItems: 'center', justifyContent: 'center', width: '100%'}}>
          {(label.length ? label : ['Hari 1|Kenalkan 3 fakta', 'Hari 3|Ulang 3 menit', 'Hari 7|Tes acak singkat']).slice(0, 4).map((raw, i, arr) => {
            const [hari, aksi = raw] = raw.split('|');
            const m = pop(0.15 + i * 0.3);
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    width: 340,
                    background: 'white',
                    border: `4px solid ${TEPI}`,
                    borderRadius: 24,
                    overflow: 'hidden',
                    boxShadow: '7px 8px 0 rgba(0,0,0,0.18)',
                    transform: `translateY(${(1 - m) * 45}px)`,
                    opacity: m,
                  }}
                >
                  <div style={{background: i === arr.length - 1 ? WARNA.hijauPapan : WARNA.merahKoreksi, color: 'white', padding: '18px 20px', textAlign: 'center', fontFamily: FREDOKA, fontSize: 44}}>
                    {hari}
                  </div>
                  <div style={{padding: '32px 24px', textAlign: 'center', fontFamily: NUNITO, fontWeight: 800, fontSize: 36, color: TEPI, lineHeight: 1.3}}>
                    {aksi}
                  </div>
                </div>
                {i < arr.length - 1 ? <div style={{fontFamily: FREDOKA, fontSize: 60, color: WARNA.hijauPapan, opacity: m}}>→</div> : null}
              </React.Fragment>
            );
          })}
        </div>
      ) : null}

      {sim.benda === 'buku-modul' ? (
        // Simulasi lembar modul ajar 1 halaman siap pakai dengan checklist animasi
        <div
          style={{
            width: 1120,
            background: 'white',
            border: `5px solid ${TEPI}`,
            borderRadius: 24,
            padding: '34px 48px',
            boxShadow: '10px 12px 0 rgba(0,0,0,0.16)',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            transform: `scale(${pop(0.1)})`,
          }}
        >
          <div style={{fontFamily: FREDOKA, fontSize: 44, color: WARNA.hijauPapan, borderBottom: `4px dashed ${WARNA.kuningPensil}`, paddingBottom: 14}}>
            {sim.judul || 'Lembar Modul Praktis (1 Halaman)'}
          </div>
          {(label.length ? label : ['1 Tujuan Jelas (TP)', '1 Aktivitas Utama 20 Menit', '1 Cek Pemahaman 3 Soal']).map((item, i) => {
            const m = pop(0.3 + i * 0.35);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: m, transform: `translateX(${(1 - m) * -30}px)`}}>
                <div style={{width: 52, height: 52, borderRadius: 14, background: WARNA.teal, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FREDOKA, fontSize: 34, border: `3px solid ${TEPI}`}}>
                  ✓
                </div>
                <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 40, color: TEPI}}>{item}</div>
              </div>
            );
          })}
        </div>
      ) : null}

      {sim.benda === 'tutup-botol' ? <KelompokTutupBotol label={label} /> : null}

      {sim.catatan ? (
        <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 36, color: WARNA.hijauPapan, background: 'rgba(242,179,61,0.35)', padding: '10px 28px', borderRadius: 18}}>
          {sim.catatan}
        </div>
      ) : null}
    </div>
  );
};

// Host Chibi pendamping 2D (bernapas & memantul halus)
const HostPendamping: React.FC<{ekspresi: NonNullable<SegmenYT['host']>; posisi: 'kiri' | 'kanan'; kecil?: boolean}> = ({
  ekspresi,
  posisi,
  kecil = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const masuk = spring({frame: frame - 3, fps, config: {damping: 12, stiffness: 170}});
  const ayunY = Math.sin(t * 3.2) * 8;
  const miring = Math.sin(t * 2.1) * 1.8;
  const ukuran = kecil ? 440 : 680;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: kecil ? 55 : 40,
        ...(posisi === 'kiri' ? {left: kecil ? 10 : 25} : {right: kecil ? 10 : 25}),
        transform: `translateY(${(1 - masuk) * 120 + ayunY}px) rotate(${miring}deg) scale(${interpolate(masuk, [0, 1], [0.8, 1])})`,
        opacity: masuk,
        filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.18))',
      }}
    >
      <Img
        src={staticFile(`tokoh/guru_${ekspresi}.png`)}
        style={{width: ukuran, height: ukuran, objectFit: 'contain'}}
      />
    </div>
  );
};

// ---------- Halaman 2D Upgrade ----------
const Halaman2D: React.FC<{s: SegmenYT}> = ({s}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const isi = s.alur?.length ?? s.kolom?.length ?? s.tangga?.length ?? s.baris?.length ?? 2;
  const awalDaftar = s.ucapan ? 0.7 : 0.2;
  const waktuMuncul = (i: number) => awalDaftar + (i / Math.max(1, isi)) * Math.max(0.3, Math.min(s.durasi * 0.42, 1.3));
  const pop = (detik: number) => spring({frame: frame - detik * fps, fps, config: {damping: 12, stiffness: 185}});
  const sapu = (i: number) =>
    interpolate(t, [waktuMuncul(i) + 0.25, waktuMuncul(i) + 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const adaHostBesar = Boolean(s.host && !s.alur && !s.kolom && !s.banding && !s.simulasi);
  const posHost = s.posisiHost ?? 'kiri';

  return (
    <AbsoluteFill
      style={{
        background: '#FBF3DF',
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent 52px, rgba(60,90,170,0.18) 52px, rgba(60,90,170,0.18) 54px)`,
      }}
    >
      {/* garis margin merah khas buku catatan */}
      <div style={{position: 'absolute', left: 108, top: 0, bottom: 0, width: 3, background: 'rgba(226,87,76,0.58)'}} />

      {/* Judul segmen */}
      {s.judul ? (
        <div
          style={{
            position: 'absolute',
            left: adaHostBesar && posHost === 'kiri' ? 620 : 160,
            right: adaHostBesar && posHost === 'kanan' ? 620 : 160,
            top: 125,
            textAlign: adaHostBesar ? 'left' : 'center',
            fontFamily: FREDOKA,
            fontSize: 68,
            color: WARNA.hijauPapan,
            opacity: pop(0.05),
            transform: `translateY(${(1 - pop(0.05)) * 24}px)`,
          }}
        >
          <Stabilo teks={s.judul} maju={sapu(-1)} />
        </div>
      ) : null}

      {/* Sticky note miring */}
      {s.label ? (
        <div
          style={{
            position: 'absolute',
            left: adaHostBesar && posHost === 'kiri' ? 640 : 210,
            top: s.judul ? 235 : 175,
            padding: '18px 36px',
            background: WARNA.kuningPensil,
            border: `3px solid ${TEPI}`,
            borderRadius: 12,
            boxShadow: '6px 7px 0 rgba(0,0,0,0.18)',
            fontFamily: FREDOKA,
            fontSize: 54,
            color: TEPI,
            transform: `rotate(-2deg) scale(${pop(0.2)})`,
          }}
        >
          {s.label}
        </div>
      ) : null}

      {/* Gelembung ucapan */}
      {s.ucapan ? (
        <div
          style={{
            position: 'absolute',
            left: adaHostBesar && posHost === 'kiri' ? 640 : 280,
            top: s.label ? 360 : 250,
            opacity: pop(0.55),
            transform: `translateY(${(1 - pop(0.55)) * 28}px)`,
          }}
        >
          <div style={{...kartuGaya, borderRadius: 28, padding: '28px 42px', maxWidth: 1020}}>
            <div style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: WARNA.teal, marginBottom: 6}}>
              {s.ucapan.siapa}
            </div>
            <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 50, lineHeight: 1.3, color: TEPI}}>
              {s.ucapan.teks}
            </div>
          </div>
        </div>
      ) : null}

      {/* Layout Baru 1: Diagram Alur Horizontal (1. CP -> 2. TP -> 3. ATP -> 4. Modul) */}
      {s.alur ? (
        <div
          style={{
            position: 'absolute',
            left: 150,
            right: 120,
            top: 330,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          {s.alur.map((item, i) => {
            const m = pop(waktuMuncul(i));
            const warna = item.warna || WARNA_ALUR[i % WARNA_ALUR.length];
            const teksGelap = warna === WARNA.kuningPensil || warna === '#F2B33D';
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    flex: 1,
                    background: warna,
                    color: teksGelap ? TEPI : 'white',
                    border: `4px solid ${TEPI}`,
                    borderRadius: 26,
                    padding: '36px 24px',
                    textAlign: 'center',
                    boxShadow: '7px 8px 0 rgba(0,0,0,0.18)',
                    transform: `translateY(${(1 - m) * 50}px) scale(${interpolate(m, [0, 1], [0.75, 1])})`,
                    opacity: m,
                  }}
                >
                  <div style={{fontFamily: FREDOKA, fontSize: 54, lineHeight: 1.15}}>
                    {item.nomor ? `${item.nomor}. ` : ''}
                    {item.judul}
                  </div>
                  {item.sub ? (
                    <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 32, marginTop: 12, opacity: 0.92}}>
                      {item.sub}
                    </div>
                  ) : null}
                </div>
                {i < s.alur!.length - 1 ? (
                  <div
                    style={{
                      fontFamily: FREDOKA,
                      fontSize: 64,
                      color: WARNA.hijauPapan,
                      opacity: pop(waktuMuncul(i) + 0.15),
                      transform: `scale(${pop(waktuMuncul(i) + 0.15)})`,
                    }}
                  >
                    →
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
      ) : null}

      {/* Layout Baru 2: Kartu Kolom Berjajar (Fase A | Fase B ★ | Fase C) */}
      {s.kolom ? (
        <div
          style={{
            position: 'absolute',
            left: 170,
            right: 140,
            top: 290,
            display: 'flex',
            gap: 38,
            alignItems: 'stretch',
            justifyContent: 'center',
          }}
        >
          {s.kolom.map((k, i) => {
            const m = pop(waktuMuncul(i));
            const headerWarna = k.warna || (k.sorot ? WARNA.kuningPensil : i === 0 ? WARNA.teal : WARNA.hijauPapan);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  background: 'white',
                  border: `4px solid ${k.sorot ? WARNA.kuningPensil : TEPI}`,
                  borderRadius: 28,
                  overflow: 'hidden',
                  boxShadow: k.sorot ? '0 0 0 8px rgba(242,179,61,0.35), 8px 10px 0 rgba(0,0,0,0.18)' : '6px 8px 0 rgba(0,0,0,0.16)',
                  transform: `translateY(${(1 - m) * 55 + (k.sorot ? -14 : 0)}px) scale(${interpolate(m, [0, 1], [0.8, k.sorot ? 1.04 : 1])})`,
                  opacity: m,
                }}
              >
                <div
                  style={{
                    background: headerWarna,
                    color: k.sorot ? TEPI : 'white',
                    padding: '34px 24px',
                    textAlign: 'center',
                    fontFamily: FREDOKA,
                    fontSize: 54,
                  }}
                >
                  {k.judul} {k.sorot ? '★' : ''}
                </div>
                <div style={{padding: '32px 26px', textAlign: 'center'}}>
                  {k.sub ? <div style={{fontFamily: FREDOKA, fontSize: 42, color: BIRU_TUA}}>{k.sub}</div> : null}
                  {k.isi ? (
                    <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: k.sub ? 32 : 40, color: '#4A5568', marginTop: k.sub ? 14 : 0, lineHeight: 1.35, whiteSpace: 'pre-line'}}>
                      {k.isi}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Layout Baru 3: Perbandingan 2 Kolom (❌ Jangan Langsung vs ✅ Cara Praktis) */}
      {s.banding ? (
        <div
          style={{
            position: 'absolute',
            left: 170,
            right: s.host ? 340 : 170,
            top: 290,
            display: 'flex',
            gap: 44,
          }}
        >
          {[
            {judul: s.banding.kiriJudul, isi: s.banding.kiriIsi, warna: WARNA.merahKoreksi, ikon: '✕', delay: 0.2},
            {judul: s.banding.kananJudul, isi: s.banding.kananIsi, warna: WARNA.teal, ikon: '✓', delay: 0.75},
          ].map((col, i) => {
            const m = pop(col.delay);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  background: 'white',
                  border: `4px solid ${TEPI}`,
                  borderRadius: 28,
                  overflow: 'hidden',
                  boxShadow: '7px 9px 0 rgba(0,0,0,0.18)',
                  transform: `translateY(${(1 - m) * 45}px) scale(${interpolate(m, [0, 1], [0.85, 1])})`,
                  opacity: m,
                }}
              >
                <div
                  style={{
                    background: col.warna,
                    color: 'white',
                    padding: '26px 24px',
                    textAlign: 'center',
                    fontFamily: FREDOKA,
                    fontSize: 64,
                  }}
                >
                  {col.ikon}
                </div>
                <div style={{padding: '34px 36px', textAlign: 'center'}}>
                  <div style={{fontFamily: FREDOKA, fontSize: 44, color: col.warna, marginBottom: 14}}>{col.judul}</div>
                  <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 38, lineHeight: 1.35, color: TEPI}}>
                    <Stabilo teks={col.isi} maju={sapu(i)} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Layout Baru 4: Simulasi Benda Konkret */}
      {s.simulasi ? <SimulasiVisual sim={s.simulasi} durasi={s.durasi} /> : null}

      {/* Tangga lama (tetap didukung agar episode lama tidak rusak) */}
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
                  left: (i / n) * 1050,
                  top: i * 150,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  opacity: m,
                  transform: `translateY(${(1 - m) * 30}px)`,
                }}
              >
                <div
                  style={{
                    ...kartuGaya,
                    minWidth: 260,
                    padding: '16px 32px',
                    background: a.sorot ? WARNA.kuningPensil : 'white',
                    fontFamily: FREDOKA,
                    fontSize: 56,
                    color: BIRU_TUA,
                    textAlign: 'center',
                  }}
                >
                  {a.teks}
                </div>
                {a.catatan ? <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 42, color: WARNA.teal}}>← {a.catatan}</div> : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Daftar baris kartu */}
      {s.baris ? (
        <div
          style={{
            position: 'absolute',
            left: adaHostBesar && posHost === 'kiri' ? 640 : 180,
            right: adaHostBesar && posHost === 'kanan' ? 640 : 180,
            top: s.label ? 330 : s.judul ? 265 : 180,
            display: 'flex',
            flexDirection: 'column',
            alignItems: adaHostBesar ? 'stretch' : 'center',
            gap: 24,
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
                  width: adaHostBesar ? '100%' : 1120,
                  padding: catatan ? '4px 10px' : '22px 36px',
                  fontFamily: NUNITO,
                  fontWeight: catatan ? 600 : 700,
                  fontStyle: catatan ? 'italic' : 'normal',
                  fontSize: catatan ? 44 : 50,
                  lineHeight: 1.3,
                  color: catatan ? WARNA.teal : BIRU_TUA,
                  opacity: m,
                  transform: `translateY(${(1 - m) * 26}px)`,
                }}
              >
                {catatan ? '✎ ' : ''}
                <Stabilo teks={b.teks} maju={sapu(i)} />
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Host Chibi pendamping */}
      {s.host ? <HostPendamping ekspresi={s.host} posisi={posHost} kecil={!adaHostBesar} /> : null}
    </AbsoluteFill>
  );
};

// ---------- Adegan 3D Kelas 3B (16:9) ----------
const Adegan3D: React.FC<{s: SegmenYT; bicara: number}> = ({s, bicara}) => {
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
    // 'kelas' dilihat dari mata guru: potong langsung, supaya kamera tidak menembus badan host
    const potongLangsung = fokus[0].jenis === 'kelas' || fokus[1].jenis === 'kelas';
    const pGeser = potongLangsung ? Number(t >= lama * 0.45) : mulus(Math.min(1, Math.max(0, (t - lama * 0.45) / 1.4)));
    kam = campurKam(kam, campurKam(k2.dari, k2.ke, p), pGeser);
  }
  const fov = kam.fov * 0.88;
  const dariMataGuru = (fokus[1] && t >= lama * 0.45 ? fokus[1] : fokus[0]).jenis === 'kelas';
  return (
    <ThreeCanvas width={width} height={height} camera={{position: kam.posisi, fov}}>
      <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={fov} />
      <CahayaStandar />
      <ambientLight intensity={0.28} />
      <Kelas3B murid aturMurid={s.aturMurid ?? {}} papanTulis={s.papanTulis} />
      <group position={TITIK_GURU} rotation={[0, 0.18, 0]} visible={!dariMataGuru}>
        <PakArif ekspresi={s.ekspresiArif ?? 'netral'} bicara={bicara} />
      </group>
    </ThreeCanvas>
  );
};

const Segmen: React.FC<{s: SegmenYT; indeks: number; bicara: number}> = ({s, indeks, bicara}) => {
  const frame = useCurrentFrame();
  const masuk = interpolate(frame, [0, TRANSISI], [indeks === 0 ? 1 : 0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: masuk}}>
      {s.jenis === '3d' ? <Adegan3D s={s} bicara={bicara} /> : <Halaman2D s={s} />}
    </AbsoluteFill>
  );
};

// Subtitle YouTube dengan highlight kata aktif
const SubtitleYT: React.FC<{p: PotonganSubtitle}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const totalDurasi = Math.max(0.1, p.akhir - p.mulai);
  const rasio = Math.max(0, Math.min(0.999, frame / fps / totalDurasi));
  const indeksAktif = Math.floor(rasio * p.kata.length);

  return (
    <div style={{position: 'absolute', left: 160, right: 160, bottom: 44, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          background: 'rgba(30,36,42,0.92)',
          borderRadius: 16,
          padding: '12px 32px',
          fontFamily: NUNITO,
          fontWeight: 800,
          fontSize: 40,
          lineHeight: 1.25,
          textAlign: 'center',
          color: 'white',
          boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
        }}
      >
        {p.kata.map((k, i) => (
          <span key={i} style={{color: i === indeksAktif || k.sorot ? WARNA.kuningPensil : 'white'}}>
            {k.teks}{' '}
          </span>
        ))}
      </div>
    </div>
  );
};

// Label Babak + Progress Bar
const LabelBabak: React.FC<{teks: string; progres: number}> = ({teks, progres}) => (
  <div
    style={{
      position: 'absolute',
      top: 26,
      right: 36,
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      background: 'rgba(255,255,255,0.95)',
      border: `3px solid ${TEPI}`,
      borderRadius: 34,
      padding: '8px 22px',
      boxShadow: '3px 4px 0 rgba(0,0,0,0.16)',
    }}
  >
    <span style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 26, color: TEPI}}>{teks}</span>
    <div style={{width: 150, height: 14, background: '#E2E8F0', borderRadius: 10, overflow: 'hidden', border: `2px solid ${TEPI}`}}>
      <div style={{width: `${Math.round(Math.max(8, Math.min(100, progres * 100)))}%`, height: '100%', background: WARNA.hijauPapan}} />
    </div>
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
    <Img src={staticFile('paket-bulan-1/logo.png')} style={{width: 50, height: 50, borderRadius: 25, objectFit: 'cover'}} />
    <span style={{fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: 'white'}}>@dari.mejaguru</span>
  </div>
);

export const YoutubeCampuran: React.FC<YoutubeCampuranProps> = ({durasi, bgm = true, segmen}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = (d: number) => Math.round(d * fps);
  const tSekarang = frame / fps;
  const progresTotal = durasi > 0 ? tSekarang / durasi : 0;

  return (
    <AbsoluteFill style={{background: WARNA.kremKertas}}>
      {segmen.map((s, i) => {
        const subAktif = s.subtitle.some((p) => tSekarang >= s.mulai + p.mulai && tSekarang <= s.mulai + p.akhir);
        const bicara = subAktif ? 0.25 + 0.55 * Math.abs(Math.sin(tSekarang * 15)) : 0;
        return (
          <Sequence key={i} from={f(s.mulai)} durationInFrames={Math.max(1, f(s.durasi) + (i < segmen.length - 1 ? TRANSISI : 0))}>
            <Segmen s={s} indeks={i} bicara={bicara} />
          </Sequence>
        );
      })}

      {/* Audio VO per segmen */}
      {segmen.map((s, i) =>
        s.audio ? (
          <Sequence key={`a${i}`} from={f(s.mulai)} durationInFrames={Math.max(1, f(s.durasi))}>
            <Audio src={staticFile(s.audio)} />
          </Sequence>
        ) : null,
      )}

      {/* BGM santai pelan sepanjang video */}
      {bgm ? (
        <Loop durationInFrames={f(16)}>
          <Audio
            src={staticFile('sfx/bgm-santai.wav')}
            volume={(fr) => {
              const totalFr = f(durasi);
              const fadeIn = interpolate(fr, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
              const fadeOut = interpolate(fr, [Math.max(0, totalFr - 30), totalFr], [1, 0], {extrapolateLeft: 'clamp'});
              return 0.12 * fadeIn * fadeOut;
            }}
          />
        </Loop>
      ) : null}

      {/* SFX transisi halus tiap ganti segmen */}
      {segmen.slice(1).map((s, i) => (
        <Sequence key={`sfx${i}`} from={Math.max(0, f(s.mulai) - 2)} durationInFrames={f(1)}>
          <Audio src={staticFile(s.jenis === '2d' ? 'sfx/kertas.wav' : 'sfx/whoosh-short.wav')} volume={0.18} />
        </Sequence>
      ))}

      {/* Subtitle */}
      {segmen.flatMap((s, i) =>
        s.subtitle.map((p, j) => (
          <Sequence key={`s${i}-${j}`} from={f(s.mulai + p.mulai)} durationInFrames={Math.max(1, f(p.akhir - p.mulai))}>
            <SubtitleYT p={p} />
          </Sequence>
        )),
      )}

      {/* Label babak & progress bar */}
      {segmen.map((s, i) => (
        <Sequence key={`b${i}`} from={f(s.mulai)} durationInFrames={Math.max(1, f(s.durasi) + (i < segmen.length - 1 ? TRANSISI : 0))}>
          <LabelBabak teks={s.babak} progres={progresTotal} />
        </Sequence>
      ))}
      <PilLogo />
    </AbsoluteFill>
  );
};
