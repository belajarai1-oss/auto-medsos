// Video pendek Meja Guru versi 3D + 2D Hybrid (Upgrade v2):
// - Potongan tajam (hard cut) + punch-in halus — ZERO transisi berbayang/bertumpuk!
// - Kamera guru proporsional & terpusat — ZERO wajah raksasa / kacamata kepotong!
// - Sisipan adegan kartu simulasi 2D vertikal (papan tulis penuh, perbandingan, kartu kilat) biar variatif!
// - Subtitle karaoke dengan spasi lega & alas gelap semi-transparan — tidak pernah saling menempel!
// - Audio berlapis: VO Achird + BGM santai + SFX pop/whoosh/ding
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
import {EkspresiHadi, PakHadi} from '../karakter/PakHadi';
import {MuridProps} from '../karakter/Murid';
import {Kelas3B, TITIK_GURU, posisiMurid} from '../latar/Kelas3B';
import {KameraGerak, Vec3, campur} from '../KameraGerak';
import {FREDOKA, NUNITO} from '../huruf';
import {VIDEO, WARNA} from '../warna';

type NamaKhusus = 'dimas' | 'nara' | 'bima' | 'sasa';
export type Fokus3D = {
  jenis: 'arif' | 'arifDekat' | 'papan' | 'murid' | 'kelas' | 'belakang' | 'hadi' | 'duet';
  nama?: NamaKhusus;
};

export type Tampilan2DShort = {
  jenis: 'papan' | 'banding' | 'kartu-kilat' | 'poin';
  judul?: string;
  baris?: string[];
  atasJudul?: string;
  atasIsi?: string;
  bawahJudul?: string;
  bawahIsi?: string;
  catatan?: string;
};

export type JenisSfxShort = 'whoosh' | 'pop' | 'ding' | 'gagal' | 'derit' | 'gedebuk' | 'kertas';

export type AdeganShorts = {
  mulai: number; // detik
  durasi: number; // detik
  judul: string; // teks layar singkat (maks 1 baris bersih); **tebal** = disorot kuning
  fokus: Fokus3D[]; // 1-2 arah kamera
  ekspresiArif: EkspresiPakArif;
  tampilHadi?: boolean;
  ekspresiHadi?: EkspresiHadi;
  pembicara?: 'guru' | 'hadi';
  hookBanner?: boolean;
  chip?: string; // label pilar kecil di atas banner hook (mis. KOMEDI GURU)
  aturMurid: Partial<Record<NamaKhusus, Partial<MuridProps>>>;
  kartu: string[] | null;
  papanTulis?: string[];
  popup?: {siapa?: string; teks: string} | null;
  tampilan2d?: Tampilan2DShort | null; // jika diisi, tampilkan visual simulasi 2D penuh 9:16!
  sfxMasuk?: JenisSfxShort | null;
};

export type PotonganSubtitle = {mulai: number; akhir: number; kata: {teks: string; sorot: boolean}[]};

export type ShortsPaketProps = {
  label: string;
  logo: string | null;
  audio: string | null;
  sfx: boolean;
  bgm?: boolean;
  durasi: number; // detik
  adegan: AdeganShorts[];
  subtitle: PotonganSubtitle[];
};

export const contohShorts: ShortsPaketProps = {
  label: 'Seri Contoh · 1/3',
  logo: 'paket-bulan-1/logo.png',
  audio: null,
  sfx: true,
  bgm: true,
  durasi: 6,
  adegan: [
    {
      mulai: 0,
      durasi: 2,
      judul: '**KEMARIN HAFAL, HARI INI LUPA?**',
      fokus: [{jenis: 'murid', nama: 'bima'}],
      ekspresiArif: 'netral',
      aturMurid: {bima: {tanganKanan: 'angkat', ekspresi: 'tanya'}},
      kartu: null,
    },
    {
      mulai: 2,
      durasi: 2,
      judul: '',
      fokus: [{jenis: 'arif'}],
      ekspresiArif: 'bingung',
      aturMurid: {},
      kartu: null,
      tampilan2d: {
        jenis: 'papan',
        judul: 'TES PAGI INI',
        baris: ['7 × 6 = 42 ✓', '7 × 7 = 49 ✓', '**7 × 8 = ???**'],
        catatan: 'Satu kelas langsung diam...',
      },
    },
    {
      mulai: 4,
      durasi: 2,
      judul: 'Halo, aku **guru baru** 👓',
      fokus: [{jenis: 'arif'}],
      ekspresiArif: 'senang',
      aturMurid: {},
      kartu: null,
    },
  ],
  subtitle: [
    {mulai: 0.2, akhir: 1.9, kata: [{teks: '7 x 8', sorot: true}, {teks: 'berapa,', sorot: false}, {teks: 'Pak?', sorot: false}]},
    {mulai: 2.1, akhir: 3.9, kata: [{teks: 'Kemarin', sorot: false}, {teks: 'lancar,', sorot: false}, {teks: 'sekarang LUPA!', sorot: true}]},
    {mulai: 4.1, akhir: 5.8, kata: [{teks: 'Halo,', sorot: false}, {teks: 'aku', sorot: false}, {teks: 'guru baru!', sorot: true}]},
  ],
};

export const hitungMetadata: CalculateMetadataFunction<ShortsPaketProps> = ({props}) => ({
  durationInFrames: Math.max(1, Math.ceil(props.durasi * VIDEO.fps)),
});

const TEPI = '#222222';

const TeksSorot: React.FC<{teks: string}> = ({teks}) => {
  const potong = teks.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {potong.map((p, i) =>
        p.startsWith('**') ? (
          <span key={i} style={{background: WARNA.kuningPensil, color: WARNA.hitam, padding: '2px 12px', borderRadius: 12}}>
            {p.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
};

// ---------- Adegan Visual 2D Vertikal 9:16 (memecah monoton & super jelas di layar HP!) ----------
const Adegan2DShort: React.FC<{v: Tampilan2DShort; durasi: number}> = ({v, durasi}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pop = (d: number) => spring({frame: frame - d * fps, fps, config: {damping: 12, stiffness: 190}});

  // Gaya 1: Papan Tulis Hijau Penuh (tulisan kapur besar, 100% terbaca, tidak pernah kepotong!)
  if (v.jenis === 'papan') {
    const baris = v.baris ?? [];
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 45%, #2A685B 0%, ${WARNA.hijauPapan} 68%, #13332D 100%)`,
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 64px 520px',
        }}
      >
        <div
          style={{
            width: '100%',
            background: 'rgba(19, 51, 45, 0.55)',
            border: `10px solid ${WARNA.coklatMeja}`,
            borderRadius: 34,
            padding: '48px 42px',
            boxShadow: '0 22px 44px rgba(0,0,0,0.38)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${pop(0.05)})`,
          }}
        >
          {v.judul ? (
            <div
              style={{
                fontFamily: NUNITO,
                fontWeight: 900,
                fontSize: 38,
                letterSpacing: 2,
                color: WARNA.kuningPensil,
                borderBottom: '4px dashed rgba(251,245,233,0.35)',
                paddingBottom: 14,
                width: '100%',
                textAlign: 'center',
              }}
            >
              {v.judul}
            </div>
          ) : null}

          {baris.map((raw, i) => {
            const sorot = raw.includes('**');
            const teks = raw.replace(/\*\*/g, '');
            const m = pop(0.18 + i * 0.25);
            return (
              <div
                key={i}
                style={{
                  fontFamily: FREDOKA,
                  fontSize: sorot ? 76 : 56,
                  lineHeight: 1.18,
                  textAlign: 'center',
                  color: sorot ? WARNA.kuningPensil : WARNA.kremKertas,
                  textShadow: '0 6px 14px rgba(0,0,0,0.35)',
                  transform: `translateY(${(1 - m) * 28}px) scale(${interpolate(m, [0, 1], [0.85, 1])})`,
                  opacity: m,
                }}
              >
                {teks}
              </div>
            );
          })}

          {v.catatan ? (
            <div
              style={{
                marginTop: 8,
                background: WARNA.kremKertas,
                color: WARNA.hijauPapan,
                fontFamily: NUNITO,
                fontWeight: 800,
                fontSize: 34,
                padding: '12px 28px',
                borderRadius: 18,
                opacity: pop(0.65),
              }}
            >
              {v.catatan}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  // Gaya 2: Kartu Perbandingan Atas vs Bawah (Kemarin vs Pagi Ini / Salah vs Benar)
  if (v.jenis === 'banding') {
    const m1 = pop(0.1);
    const m2 = pop(0.45);
    return (
      <AbsoluteFill
        style={{
          background: '#FBF3DF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0, transparent 52px, rgba(60,90,170,0.18) 52px, rgba(60,90,170,0.18) 54px)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 64px 520px',
          gap: 32,
        }}
      >
        <div style={{position: 'absolute', left: 72, top: 0, bottom: 0, width: 4, background: 'rgba(226,87,76,0.55)'}} />
        {v.judul ? (
          <div style={{fontFamily: FREDOKA, fontSize: 58, color: WARNA.hijauPapan, textAlign: 'center', opacity: pop(0.05)}}>
            <TeksSorot teks={v.judul} />
          </div>
        ) : null}

        <div
          style={{
            width: '100%',
            background: 'white',
            border: `5px solid ${TEPI}`,
            borderRadius: 28,
            overflow: 'hidden',
            boxShadow: '8px 10px 0 rgba(0,0,0,0.16)',
            transform: `translateY(${(1 - m1) * 40}px)`,
            opacity: m1,
          }}
        >
          <div style={{background: WARNA.teal, color: 'white', padding: '18px 28px', fontFamily: FREDOKA, fontSize: 44}}>
            {v.atasJudul || 'SEBELUMNYA ✓'}
          </div>
          <div style={{padding: '30px 32px', fontFamily: NUNITO, fontWeight: 800, fontSize: 44, color: TEPI, lineHeight: 1.3}}>
            <TeksSorot teks={v.atasIsi || ''} />
          </div>
        </div>

        <div style={{fontFamily: FREDOKA, fontSize: 54, color: WARNA.hijauPapan, opacity: m2}}>↓</div>

        <div
          style={{
            width: '100%',
            background: 'white',
            border: `5px solid ${TEPI}`,
            borderRadius: 28,
            overflow: 'hidden',
            boxShadow: '8px 10px 0 rgba(0,0,0,0.16)',
            transform: `translateY(${(1 - m2) * 40}px)`,
            opacity: m2,
          }}
        >
          <div style={{background: WARNA.merahKoreksi, color: 'white', padding: '18px 28px', fontFamily: FREDOKA, fontSize: 44}}>
            {v.bawahJudul || 'TERNYATA... ✕'}
          </div>
          <div style={{padding: '30px 32px', fontFamily: NUNITO, fontWeight: 800, fontSize: 44, color: TEPI, lineHeight: 1.3}}>
            <TeksSorot teks={v.bawahIsi || ''} />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Gaya 3: Kartu Kilat (Flashcard Flip) atau Poin Riset di atas Kertas Buku Tulis
  const baris = v.baris ?? [];
  return (
    <AbsoluteFill
      style={{
        background: '#FBF3DF',
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0, transparent 52px, rgba(60,90,170,0.18) 52px, rgba(60,90,170,0.18) 54px)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '220px 64px 520px',
        gap: 28,
      }}
    >
      <div style={{position: 'absolute', left: 72, top: 0, bottom: 0, width: 4, background: 'rgba(226,87,76,0.55)'}} />
      {v.judul ? (
        <div
          style={{
            background: WARNA.kuningPensil,
            border: `5px solid ${TEPI}`,
            borderRadius: 22,
            padding: '16px 34px',
            fontFamily: FREDOKA,
            fontSize: 48,
            color: TEPI,
            boxShadow: '7px 8px 0 rgba(0,0,0,0.16)',
            transform: `rotate(-1.5deg) scale(${pop(0.05)})`,
            textAlign: 'center',
          }}
        >
          {v.judul}
        </div>
      ) : null}

      <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: '100%'}}>
        {baris.map((item, i) => {
          const [depan, belakang] = item.split('|');
          const balik = belakang && t >= Math.min(durasi * 0.45, 1.8) + i * 0.3;
          const m = pop(0.15 + i * 0.25);
          return (
            <div
              key={i}
              style={{
                background: balik ? WARNA.kuningPensil : 'white',
                border: `5px solid ${TEPI}`,
                borderRadius: 26,
                padding: '28px 34px',
                boxShadow: '7px 8px 0 rgba(0,0,0,0.16)',
                fontFamily: FREDOKA,
                fontSize: 46,
                color: TEPI,
                textAlign: 'center',
                transform: `translateY(${(1 - m) * 34}px) scale(${m})`,
                opacity: m,
              }}
            >
              <TeksSorot teks={balik ? belakang : depan} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Kamera 3D (Terpusat & Proporsional — ZERO wajah kepotong!) ----------
export type Kam = {posisi: Vec3; tatap: Vec3; fov: number};
export const mulus = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const campurKam = (a: Kam, b: Kam, t: number): Kam => ({
  posisi: campur(a.posisi, b.posisi, t),
  tatap: campur(a.tatap, b.tatap, t),
  fov: a.fov + (b.fov - a.fov) * t,
});

const [GX, , GZ] = TITIK_GURU;
const TITIK_HADI: Vec3 = [0.36, 0, -3.18];

export const kameraFokus = (f: Fokus3D): {dari: Kam; ke: Kam} => {
  if (f.jenis === 'hadi') {
    const [hx, , hz] = TITIK_HADI;
    return {
      dari: {posisi: [hx - 0.04, 1.86, -1.15], tatap: [hx, 1.62, hz], fov: 56},
      ke: {posisi: [hx - 0.02, 1.84, -1.4], tatap: [hx, 1.64, hz], fov: 52},
    };
  }
  if (f.jenis === 'duet') {
    const tengahX = (GX + TITIK_HADI[0]) / 2;
    return {
      dari: {posisi: [tengahX, 1.88, -0.05], tatap: [tengahX, 1.54, -3.22], fov: 62},
      ke: {posisi: [tengahX, 1.85, -0.32], tatap: [tengahX, 1.56, -3.22], fov: 58},
    };
  }
  if (f.jenis === 'murid' && f.nama) {
    const [x, , z] = posisiMurid(f.nama);
    const lorong = x > 0 ? x - 0.85 : x + 0.85;
    const tatap: Vec3 = [x, 1.06, z + 0.05];
    const dari: Vec3 = [x + (lorong - x) * 1.15, 2.2, z - 1.95];
    const ke: Vec3 = [lorong, 1.98, z - 1.62];
    return {dari: {posisi: dari, tatap, fov: 46}, ke: {posisi: ke, tatap, fov: 43}};
  }
  if (f.jenis === 'kelas') {
    return {
      dari: {posisi: [0.55, 2.55, -4.3], tatap: [0, 0.9, 1.5], fov: 54},
      ke: {posisi: [-0.35, 2.4, -3.7], tatap: [0.1, 0.9, 1.6], fov: 50},
    };
  }
  if (f.jenis === 'belakang') {
    return {
      dari: {posisi: [1.5, 3.35, 6.4], tatap: [-0.3, 1.4, -3.2], fov: 46},
      ke: {posisi: [0.9, 3.15, 5.2], tatap: [-0.3, 1.45, -3.2], fov: 44},
    };
  }
  if (f.jenis === 'papan') {
    return {
      dari: {posisi: [0, 2.02, -0.3], tatap: [0, 1.92, -4.9], fov: 52},
      ke: {posisi: [0, 1.98, -0.75], tatap: [0, 1.92, -4.9], fov: 48},
    };
  }
  if (f.jenis === 'arifDekat') {
    // Kamera tepat di depan baris 1 (z = -1.25 s.d. -1.50; kursi baris 1 di z = -0.9 -> 100% bebas kepala murid!)
    return {
      dari: {posisi: [GX + 0.04, 1.84, -1.25], tatap: [GX, 1.66, GZ], fov: 54},
      ke: {posisi: [GX + 0.02, 1.82, -1.48], tatap: [GX, 1.68, GZ], fov: 50},
    };
  }
  // 'arif': Kamera di depan baris 1 (z = -1.15 s.d. -1.35) dengan fov 60 -> proporsional pinggang-ke-atas & 0% kepala murid!
  return {
    dari: {posisi: [GX + 0.08, 1.85, -1.15], tatap: [GX, 1.58, GZ], fov: 62},
    ke: {posisi: [GX + 0.04, 1.82, -1.35], tatap: [GX, 1.6, GZ], fov: 58},
  };
};

const Adegan: React.FC<{a: AdeganShorts; indeks: number; bicara: number}> = ({a, indeks, bicara}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const lama = Math.max(0.5, a.durasi);

  // Potongan tajam (hard cut) + zoom punch energik (di detik 0 langsung gerak biar scroll-stopper!)
  const adalahHook = Boolean(a.hookBanner ?? indeks === 0);
  const punch = adalahHook
    ? interpolate(frame, [0, 8], [1.065, 1], {extrapolateRight: 'clamp'})
    : interpolate(frame, [0, 6], [1.035, 1], {extrapolateRight: 'clamp'});
  const judulMasuk = spring({frame: frame - 1, fps, config: {damping: 11, stiffness: 230}});

  // Jika adegan punya visual 2D simulasi penuh, tampilkan langsung (tanpa kotak judul tempelan)
  if (a.tampilan2d) {
    return (
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <Adegan2DShort v={a.tampilan2d} durasi={lama} />
      </AbsoluteFill>
    );
  }

  const k1 = kameraFokus(a.fokus[0] ?? {jenis: 'arif'});
  const p = mulus(Math.min(1, t / lama));
  let kam = campurKam(k1.dari, k1.ke, p);
  if (a.fokus[1]) {
    const k2 = kameraFokus(a.fokus[1]);
    const pGeser = mulus(Math.min(1, Math.max(0, (t - lama * 0.45) / 1.1)));
    kam = campurKam(kam, campurKam(k2.dari, k2.ke, p), pGeser);
  }

  const bicaraGuru = a.pembicara === 'hadi' ? 0 : bicara;
  const bicaraHadi = a.pembicara === 'hadi' ? bicara : 0;

  return (
    <AbsoluteFill style={{transform: `scale(${punch})`}}>
      <ThreeCanvas width={width} height={height} camera={{position: kam.posisi, fov: kam.fov}}>
        <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={kam.fov} />
        <CahayaStandar />
        <ambientLight intensity={0.28} />
        <Kelas3B murid aturMurid={a.aturMurid} papanTulis={a.papanTulis} papanSempit />
        <group position={TITIK_GURU} rotation={[0, a.tampilHadi ? 0.24 : 0.12, 0]}>
          <PakArif ekspresi={a.ekspresiArif} bicara={bicaraGuru} />
        </group>
        {a.tampilHadi ? (
          <group position={TITIK_HADI} rotation={[0, -0.22, 0]}>
            <PakHadi ekspresi={a.ekspresiHadi ?? 'tenang'} bicara={bicaraHadi} />
          </group>
        ) : null}
      </ThreeCanvas>

      {a.judul ? (
        <div style={{position: 'absolute', top: adalahHook ? 1020 : 185, left: 48, right: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          {adalahHook && a.chip ? (
            <div
              style={{
                background: WARNA.kuningPensil,
                color: '#171717',
                fontFamily: NUNITO,
                fontWeight: 900,
                fontSize: 30,
                letterSpacing: 2,
                padding: '6px 24px',
                borderRadius: 14,
                border: '4px solid #171717',
                opacity: judulMasuk,
              }}
            >
              {a.chip}
            </div>
          ) : null}
          <div
            style={
              adalahHook
                ? {
                    background: WARNA.hijauPapan,
                    border: `7px solid ${WARNA.kuningPensil}`,
                    borderRadius: 28,
                    padding: '18px 34px',
                    maxWidth: 980,
                    fontFamily: FREDOKA,
                    fontSize: 48,
                    lineHeight: 1.18,
                    textAlign: 'center',
                    color: WARNA.kremKertas,
                    boxShadow: '0 14px 32px rgba(0,0,0,0.38)',
                    transform: `rotate(-1.2deg) scale(${interpolate(judulMasuk, [0, 1], [0.72, 1])})`,
                    opacity: judulMasuk,
                  }
                : {
                    background: 'rgba(251,245,233,0.97)',
                    border: `4px solid ${WARNA.hijauPapan}`,
                    borderRadius: 24,
                    padding: '14px 30px',
                    maxWidth: 960,
                    fontFamily: FREDOKA,
                    fontSize: 42,
                    lineHeight: 1.25,
                    textAlign: 'center',
                    color: WARNA.hijauPapan,
                    boxShadow: '0 10px 24px rgba(0,0,0,0.2)',
                    transform: `scale(${interpolate(judulMasuk, [0, 1], [0.78, 1])})`,
                    opacity: judulMasuk,
                  }
            }
          >
            <TeksSorot teks={a.judul} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Subtitle karaoke lega & super terbaca (alas gelap halus + spasi lebar — tidak pernah menempel!)
const Subtitle: React.FC<{p: PotonganSubtitle}> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12, stiffness: 240}, durationInFrames: 6});
  const totalDurasi = Math.max(0.1, p.akhir - p.mulai);
  const rasio = Math.max(0, Math.min(0.999, frame / fps / totalDurasi));
  const indeksAktif = Math.floor(rasio * p.kata.length);

  return (
    <div
      style={{
        position: 'absolute',
        left: 44,
        right: 44,
        top: 1355,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: 'rgba(18, 30, 27, 0.80)',
          border: '3px solid rgba(251, 245, 233, 0.22)',
          borderRadius: 28,
          padding: '16px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 24,
          rowGap: 8,
          maxWidth: 980,
          boxShadow: '0 12px 28px rgba(0,0,0,0.35)',
          transform: `scale(${interpolate(s, [0, 1], [0.88, 1])})`,
        }}
      >
        {p.kata.map((k, i) => {
          const aktif = i === indeksAktif;
          const kuning = aktif || k.sorot;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: FREDOKA,
                fontSize: 64,
                lineHeight: 1.18,
                color: kuning ? WARNA.kuningPensil : '#FFFFFF',
                WebkitTextStroke: '7px #121E1B',
                paintOrder: 'stroke fill',
                transform: aktif ? 'scale(1.08) translateY(-2px)' : 'scale(1)',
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

export const ShortsPaket: React.FC<ShortsPaketProps> = ({label, logo, audio, sfx, bgm = true, durasi, adegan, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = (d: number) => Math.round(d * fps);
  const tSekarang = frame / fps;

  const subAktif = subtitle.some((p) => tSekarang >= p.mulai && tSekarang <= p.akhir);
  const bicara = subAktif ? 0.25 + 0.55 * Math.abs(Math.sin(tSekarang * 16)) : 0;

  return (
    <AbsoluteFill style={{background: WARNA.hijauPapan, fontFamily: NUNITO}}>
      {/* Potongan tepat antar adegan (tanpa tumpang tindih!) */}
      {adegan.map((a, i) => {
        const dariFr = f(a.mulai);
        const sampaiFr = i < adegan.length - 1 ? f(adegan[i + 1].mulai) : f(durasi);
        const lamaFr = Math.max(1, sampaiFr - dariFr);
        return (
          <Sequence key={i} from={dariFr} durationInFrames={lamaFr}>
            <Adegan a={a} indeks={i} bicara={bicara} />
          </Sequence>
        );
      })}

      {subtitle.map((p, i) => (
        <Sequence key={`s${i}`} from={f(p.mulai)} durationInFrames={Math.max(1, f(p.akhir - p.mulai))}>
          <Subtitle p={p} />
        </Sequence>
      ))}

      {/* Pita merek atas */}
      <div style={{position: 'absolute', top: 54, left: 56, right: 56, display: 'flex', alignItems: 'center', gap: 16}}>
        {logo ? (
          <Img
            src={staticFile(logo)}
            style={{width: 78, height: 78, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${WARNA.kremKertas}`}}
          />
        ) : null}
        <div
          style={{
            background: 'rgba(31,78,69,0.92)',
            borderRadius: 20,
            padding: '8px 22px',
            fontFamily: FREDOKA,
            color: WARNA.kremKertas,
            boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
          }}
        >
          <div style={{fontSize: 30, lineHeight: 1.1}}>MEJA GURU</div>
          <div style={{fontFamily: NUNITO, fontWeight: 700, fontSize: 21, color: WARNA.kuningPensil}}>{label}</div>
        </div>
      </div>

      {audio ? <Audio src={staticFile(audio)} /> : null}

      {bgm ? (
        <Loop durationInFrames={f(16)}>
          <Audio
            src={staticFile('sfx/bgm-santai.wav')}
            volume={(fr) => {
              const totalFr = f(durasi);
              const fadeIn = interpolate(fr, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
              const fadeOut = interpolate(fr, [Math.max(0, totalFr - 25), totalFr], [1, 0], {extrapolateLeft: 'clamp'});
              return 0.14 * fadeIn * fadeOut;
            }}
          />
        </Loop>
      ) : null}

      {sfx
        ? adegan.map((a, i) => {
            const jenisSfx = a.sfxMasuk ?? (i === 0 ? 'pop' : i === adegan.length - 1 ? 'ding' : a.tampilan2d ? 'pop' : 'whoosh');
            if (!jenisSfx) return null;
            const PETA_SFX: Record<JenisSfxShort, {file: string; vol: number; dur: number}> = {
              ding: {file: 'sfx/ding.wav', vol: 0.22, dur: 1.2},
              pop: {file: 'sfx/pop.wav', vol: 0.24, dur: 0.8},
              whoosh: {file: 'sfx/whoosh-short.wav', vol: 0.14, dur: 1.0},
              gagal: {file: 'sfx/gagal.wav', vol: 0.25, dur: 1.3},
              derit: {file: 'sfx/derit.wav', vol: 0.22, dur: 1.8},
              gedebuk: {file: 'sfx/gedebuk.wav', vol: 0.28, dur: 1.1},
              kertas: {file: 'sfx/kertas.wav', vol: 0.22, dur: 1.0},
            };
            const cfg = PETA_SFX[jenisSfx] ?? PETA_SFX.whoosh;
            return (
              <Sequence key={`sfx${i}`} from={Math.max(0, f(a.mulai) - (i === 0 ? 0 : 1))} durationInFrames={f(cfg.dur)}>
                <Audio src={staticFile(cfg.file)} volume={cfg.vol} />
              </Sequence>
            );
          })
        : null}
    </AbsoluteFill>
  );
};
